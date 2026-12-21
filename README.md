# DecemberSalon

This is the Next.js 16, React 19 and GSAP version of December's bilingual flagship concept. The December silk visual opens a story about salon artistry at both branches and a fuller spa experience at Al Nada.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. For a production build, run `npm run build` and `npm run start`.

For client review, the static preview ZIP contains the compiled site. Extract it into a static host’s web root and share that host’s URL. To regenerate the preview, set `DECEMBER_STATIC_PREVIEW=1`, leave `DECEMBER_SITE_URL` unset, and run `npm run build`. The publish directory is `out`. The preview uses `noindex`, and the host can add access protection if required for private review.

## Search and language

English is served at `/` and Arabic at `/ar`. Each page has its own title, description, visible copy and direction in the initial HTML. The language controls link between the two pages and keep the section anchor when one is in use.

Set `DECEMBER_SITE_URL` to the approved HTTPS origin before the public production build. This enables self-canonical URLs, reciprocal language annotations, social previews, branch structured data and the XML sitemap. Builds without that setting emit `noindex` for the private concept. Verify both language URLs and the sitemap in Search Console after launch.

## Motion direction

- Lenis gives desktop wheel and trackpad scrolling a short glide on the GSAP ticker. Section links ease in and out, respect the fixed header, and move keyboard focus to their destination. The scroll-linked scenes share a short catch-up time at each breakpoint, and minor mobile toolbar changes avoid resetting the scenes. Touch and reduced-motion scrolling use browser defaults.
- A diagonal wave travels through the silk on entry. The shader follows the same browser clock as the artwork and text. The location line and wordmark settle first, then the tagline and the two actions arrive in sequence. The backdrop sways using transforms when the browser uses the image fallback.
- The silk backdrop extends behind the introduction. Desktop scroll advances the shader ripple. On touch screens, a light transform carries the silk under the arriving text while native swipe momentum drives the page.
- The browser prioritizes the 74 KB silk poster on first load. The CSS entrance plays while it loads, and the shader reuses the decoded poster as its texture. The canvas is capped at about 1.25 million pixels on desktop and 290,000 pixels on mobile. Desktop responds to pointer position and scroll progress. Mobile fades back to the still image after the wave, and drawing pauses whenever the artwork leaves view.
- The introduction gives way to a warm wash across the gallery. The beauty and spa photographs slide in from opposite sides and mirror the direction in Arabic. On phones, each reveal follows its own position in the single-column layout. Each image links to its service category. The reviews, branches, specialists and footer use short reveals, and the silk returns beneath the closing booking section.
- The gallery loads responsive WebP sizes with JPEG fallbacks.
- The desktop header draws a fine progress line. The service tab underline moves with the selection in both writing directions. The visit questions use native disclosure controls and animate in supporting browsers.
- The menu, service tabs and booking dialog respond to keyboard and touch. The two dialogs animate open and closed and return focus on dismissal. Browsers with cross-document view transitions dissolve briefly between the language pages.
- Reduced motion skips the entrance and displays the static silk artwork. [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) · [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)

The page leads from the introduction into the beauty and spa experiences, then into the service menu and branch choice. The team and guest reviews sit together before the practical visit guide and final booking invitation.

## Hero video direction

Keep the silk entrance for the concept. If December provides approved footage, a short doorway-to-reception shot can introduce the real branch. Cut a mobile crop and retain the silk poster and a visible play control. Label the location if the images show one branch, especially where the Al Nada spa appears.

## Content and launch boundary

The experience is a concept. Service availability, specialists, prices and policies remain on December's Fresha listings. The accompanying client brief covers evidence and sign-off. `DESIGN-AUDIT.md` records the latest design and browser review. The silk is generated concept artwork. The gallery uses public branch photography for review, and the testimonials use excerpts from public Fresha customer reviews. Confirm reuse with December before public launch.

- Al Malqa hairstyling excerpt. [Al Malqa on Fresha](https://www.fresha.com/a/december-salon-malqa-branch-riyadh-december-salon-slwn-dysmbr-anas-ibn-malik-rd-al-malqa-riyadh-13522-saudi-arabia-oln4dk0n)
- Al Nada nail-work and spa photos, plus the head-spa and massage excerpt. [Al Nada on Fresha](https://www.fresha.com/a/december-salon-spa-al-nada-branch-riyadh-december-salon-uthman-ibn-affan-rd-an-nada-riyadh-13317-saudi-arabia-wcg5m0vr)

The header, mobile menu and footer use December’s red script emblem from its public profile. The bilingual type lockup is a website treatment for the concept. Confirm the approved master and lockup for production. [December’s Linktree](https://linktr.ee/december.salon)
