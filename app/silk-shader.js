const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * .5 + .5;
    gl_Position = vec4(aPosition, 0., 1.);
  }
`;

const fragmentSource = `
  precision mediump float;
  uniform sampler2D uSilk;
  uniform vec2 uCover;
  uniform float uCropX;
  uniform vec2 uPointer;
  uniform float uEntrance;
  uniform float uScroll;
  varying vec2 vUv;

  void main() {
    vec2 uv = (vUv - .5) * uCover + .5;
    uv.x += uCropX;
    // Time carries the first ripple. Scroll advances that same crest through the intro.
    float entranceStrength = smoothstep(0., .20, uEntrance) * (1. - smoothstep(.33, 1., uEntrance));
    float scrollStrength = .84 * smoothstep(0., .16, uScroll) * (1. - smoothstep(.79, 1., uScroll));
    float waveStrength = mix(entranceStrength, 1., scrollStrength);
    float travel = smoothstep(0., 1., uEntrance) + .86 * uScroll;
    float phase = dot(vUv, vec2(10., 13.)) - travel * 12.;
    float crest = sin(phase);
    float ripple = crest + .26 * sin(phase * .54 + travel * 4.);
    vec2 edges = min(vUv, 1. - vUv);
    float edgeFade = smoothstep(0., .13, min(edges.x, edges.y));
    uv += vec2(.55, .87) * ripple * waveStrength * edgeFade * .083;

    float diagonal = uv.x * .89 - uv.y * .68;
    float fold = sin(diagonal * 14.);
    vec2 bend = vec2(.64, .43) * fold;
    uv += bend * .027 * length(uPointer);
    uv -= uPointer * (.011 + .008 * fold);
    vec3 silk = texture2D(uSilk, uv).rgb;
    float gleam = exp(-18. * abs(diagonal - .22 - uPointer.x * .13));
    vec3 light = silk * gleam * .13 * length(uPointer);
    float sheen = pow(.5 + .5 * crest, 3.) * waveStrength * edgeFade;
    gl_FragColor = vec4(silk * (1. + .28 * sheen) + light + vec3(.060, .032, .016) * sheen, 1.);
  }
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function mountSilkShader(canvas, hero, artwork, playEntrance) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!vertex || !fragment || !program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  const vertices = gl.createBuffer();
  const texture = gl.createTexture();
  if (!vertices || !texture) {
    gl.deleteBuffer(vertices);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(gl.getUniformLocation(program, 'uSilk'), 0);
  const cover = gl.getUniformLocation(program, 'uCover');
  const cropX = gl.getUniformLocation(program, 'uCropX');
  const pointer = gl.getUniformLocation(program, 'uPointer');
  const entrance = gl.getUniformLocation(program, 'uEntrance');
  const scroll = gl.getUniformLocation(program, 'uScroll');

  const image = new Image();
  const compact = matchMedia('(max-width: 760px)');
  // The CSS sway and wordmark start on the same document timeline, even before the texture loads.
  const arrival = playEntrance
    ? canvas.parentElement.getAnimations?.().find(animation => animation.animationName === 'hero-silk-arrival')
    : undefined;
  const listeners = new AbortController();
  const options = { signal: listeners.signal, passive: true };
  let frame = 0;
  let lastTime = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let progress = 0;
  let ready = false;
  let released = false;
  let visible = true;
  let needsResize = true;

  function render(time) {
    frame = 0;
    const delta = lastTime ? Math.min(time - lastTime, 48) : 16;
    lastTime = time;
    const ease = 1 - Math.exp(-delta / 155);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    if (needsResize) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const pixelLimit = compact.matches ? 290000 : 1250000;
      const resolution = Math.min(1.1, Math.sqrt(pixelLimit / (width * height)));
      canvas.width = Math.max(1, Math.round(width * resolution));
      canvas.height = Math.max(1, Math.round(height * resolution));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const aspect = width / height;
      const imageAspect = image.naturalWidth / image.naturalHeight;
      const coverX = Math.min(1, aspect / imageAspect);
      gl.uniform2f(cover, coverX, Math.min(1, imageAspect / aspect));
      gl.uniform1f(cropX, compact.matches ? (1 - coverX) * .10 : 0);
      needsResize = false;
    }
    const entranceProgress = arrival?.effect?.getComputedTiming().progress ?? 1;
    const waveActive = entranceProgress < 1;
    gl.uniform2f(pointer, x, y);
    gl.uniform1f(entrance, entranceProgress);
    gl.uniform1f(scroll, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (compact.matches && !waveActive) delete canvas.dataset.shaderReady;
    else if (!canvas.dataset.shaderReady) canvas.dataset.shaderReady = 'true';
    if (waveActive || Math.abs(x - targetX) + Math.abs(y - targetY) > .0015) schedule();
    else lastTime = 0;
  }

  function schedule() {
    if (ready && visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }

  function release() {
    if (released) return;
    released = true;
    ready = false;
    pause();
    observers.forEach(observer => observer.disconnect());
    listeners.abort();
    delete canvas.dataset.shaderReady;
    gl.deleteTexture(texture);
    gl.deleteBuffer(vertices);
    gl.deleteProgram(program);
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else pause();
  });
  const resize = new ResizeObserver(() => {
    needsResize = true;
    schedule();
  });
  const observers = [intersection, resize];
  intersection.observe(artwork);
  resize.observe(canvas);

  hero.addEventListener('pointermove', event => {
    if (compact.matches || event.pointerType === 'touch') return;
    const { left, top, width, height } = hero.getBoundingClientRect();
    targetX = (event.clientX - left) / width - .5;
    targetY = .5 - (event.clientY - top) / height;
    schedule();
  }, options);
  hero.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    schedule();
  }, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else schedule();
  }, options);
  canvas.addEventListener('webglcontextlost', release, options);

  image.decoding = 'async';
  image.addEventListener('load', () => {
    try {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      if (gl.getError() !== gl.NO_ERROR) {
        release();
        return;
      }
      ready = true;
      schedule();
    } catch {
      release();
    }
  }, { signal: listeners.signal, once: true });
  image.addEventListener('error', release, { signal: listeners.signal, once: true });
  image.src = '/december-silk.jpg';
  return {
    setProgress(value) {
      progress = value;
      schedule();
    },
    dispose: release,
  };
}
