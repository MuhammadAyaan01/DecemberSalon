import gsap from 'gsap';

export const scrollScrub = { mobile: .14, desktop: .22 };

function revealWorld(timeline, story, side, start, mobile) {
  const frame = story.querySelector('.world-media');
  const coverage = mobile ? 26 : 28;
  const mask = side < 0 ? `inset(0% ${coverage}% 0% 0%)` : `inset(0% 0% 0% ${coverage}%)`;

  return timeline
    .fromTo(frame, { xPercent: side * (mobile ? 4.5 : 11), clipPath: mask }, {
      xPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: mobile ? .50 : .44, ease: 'sine.inOut',
    }, start)
    .fromTo(frame.querySelector('.world-zoom'), { scale: mobile ? 1.13 : 1.22, xPercent: side * (mobile ? 3 : 6) }, {
      scale: 1.045, xPercent: 0, duration: .56, ease: 'sine.out',
    }, start)
    .fromTo(frame.querySelector('.world-media-shade'), { opacity: mobile ? .30 : .44 }, {
      opacity: 0, duration: .46, ease: 'sine.out',
    }, start)
    .fromTo(frame.querySelector('.world-light'), { xPercent: side * 110, opacity: mobile ? .34 : .65 }, {
      xPercent: -side * 110, opacity: 0, duration: .48, ease: 'sine.inOut',
    }, start + .08)
    .fromTo(story.querySelector('.world-copy'), { y: mobile ? 13 : 21, opacity: .74 }, {
      y: 0, opacity: 1, duration: .33, ease: 'sine.out',
    }, start + .23);
}

export function animateMobileGallery(root, isArabic) {
  const gallery = root.querySelector('#experiences');
  const heading = gallery.querySelector('.worlds-heading');
  const wash = gallery.querySelector('.gallery-glow');
  const direction = isArabic ? -1 : 1;

  gsap.timeline({
    scrollTrigger: { trigger: gallery, start: 'top 94%', endTrigger: heading, end: 'bottom 49%', scrub: scrollScrub.mobile },
  })
    .fromTo(wash, { xPercent: -direction * 10, y: 20, opacity: .2 }, {
      xPercent: direction * 9, y: -8, opacity: .52, duration: .65, ease: 'sine.inOut',
    }, 0)
    .to(wash, { opacity: 0, duration: .35, ease: 'sine.out' }, .65)
    .fromTo(heading.querySelector('h2'), { y: 26, opacity: .59 }, {
      y: 0, opacity: 1, duration: .53, ease: 'sine.out',
    }, .12)
    .fromTo(heading.querySelector('p'), { y: 18, opacity: .67 }, {
      y: 0, opacity: 1, duration: .49, ease: 'sine.out',
    }, .24);

  gallery.querySelectorAll('.world').forEach((story, index) => {
    const reveal = gsap.timeline({
      scrollTrigger: { trigger: story, start: 'top 99%', end: 'top 47%', scrub: .18 },
    });
    revealWorld(reveal, story, index === 0 ? -direction : direction, 0, true);
  });
}

export function animateDesktopGallery(root, isArabic) {
  const gallery = root.querySelector('#experiences');
  const heading = gallery.querySelector('.worlds-heading');
  const wash = gallery.querySelector('.gallery-glow');
  const stories = [...gallery.querySelectorAll('.world')];
  const direction = isArabic ? -1 : 1;
  const reveal = gsap.timeline({
    scrollTrigger: {
      trigger: gallery,
      start: 'top 90%',
      endTrigger: stories[1],
      end: 'top 35%',
      scrub: scrollScrub.desktop,
    },
  });

  reveal
    .fromTo(wash, { xPercent: -direction * 18, y: 46, opacity: .25 }, {
      xPercent: direction * 16, y: -10, opacity: .6, duration: .58, ease: 'sine.inOut',
    }, 0)
    .to(wash, { opacity: 0, duration: .42, ease: 'sine.out' }, .58)
    .fromTo(heading.querySelector('h2'), { y: 42, opacity: .58 }, {
      y: 0, opacity: 1, duration: .37, ease: 'sine.out',
    }, .03)
    .fromTo(heading.querySelector('p'), { y: 28, opacity: .62 }, {
      y: 0, opacity: 1, duration: .36, ease: 'sine.out',
    }, .11);

  stories.forEach((story, index) => {
    revealWorld(reveal, story, index === 0 ? -direction : direction, index === 0 ? .24 : .39, false);
  });
}

function chapterTimeline(section, options = {}) {
  return gsap.timeline({
    defaults: { ease: 'power3.out', duration: .86 },
    scrollTrigger: { trigger: section, start: 'top 83%', once: true, ...options },
  });
}

export function animateEditorialChapters(root, mobile) {
  const distance = mobile ? 28 : 48;
  const rise = { y: distance, opacity: .54 };
  const settle = { y: 0, opacity: 1, clearProps: 'transform,opacity' };
  const headline = { ...rise, clipPath: 'inset(-14% -8% 34% -8%)' };
  const openHeadline = { ...settle, clipPath: 'inset(-14% -8% -14% -8%)', clearProps: 'transform,opacity,clipPath' };
  const reviews = root.querySelector('.interlude');
  const locations = root.querySelector('.branches');
  const team = root.querySelector('.craft');
  const guide = root.querySelector('.booking-guide');
  const closing = root.querySelector('.closing');
  const footer = root.querySelector('footer');

  chapterTimeline(locations)
    .fromTo(locations.querySelectorAll('.section-head > *'), rise, {
      ...settle, stagger: .10,
    }, 0);
  locations.querySelectorAll('.branch').forEach((branch, index) => {
    const beat = mobile ? 0 : index * .14;
    chapterTimeline(branch, { start: 'top 89%' })
      .fromTo(branch.querySelector('.branch-name'), headline, openHeadline, beat)
      .fromTo(branch.querySelectorAll('.branch-summary, .branch-meta, .branch-actions'), { y: 20, opacity: .64 }, {
        ...settle, duration: .65, stagger: .09,
      }, beat + .14);
  });

  const teamReveal = chapterTimeline(team)
    .fromTo(team.querySelectorAll('h2, .craft-grid > div:first-child p, .text-links'), rise, {
      ...settle, stagger: .10,
    }, 0);
  const rosterReveal = mobile ? chapterTimeline(team.querySelector('.people'), { start: 'top 88%' }) : teamReveal;
  rosterReveal
    .fromTo(team.querySelectorAll('.person'), { y: distance, opacity: .45 }, {
      ...settle, duration: .76, stagger: .13,
    }, mobile ? 0 : .24);

  chapterTimeline(reviews)
    .fromTo(reviews.querySelector('.chapter-rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.14, ease: 'power2.inOut' }, 0)
    .fromTo(reviews.querySelector('h2'), headline, openHeadline, .11)
    .fromTo(reviews.querySelectorAll('.review-source, .guest-quote'), { y: 19, opacity: .67 }, {
      ...settle, stagger: .12,
    }, .27);

  const guideReveal = chapterTimeline(guide)
    .fromTo(guide.querySelector('h2'), rise, settle);
  const questionReveal = mobile ? chapterTimeline(guide.querySelector('.visit-questions'), { start: 'top 88%' }) : guideReveal;
  questionReveal.fromTo(guide.querySelectorAll('details'), { y: 16, opacity: .72 }, {
    ...settle, duration: .61, stagger: .09,
  }, mobile ? 0 : .16);

  const closingDirection = root.closest('[dir="rtl"]') ? -1 : 1;
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: closing, start: 'top bottom', end: 'bottom top', scrub: mobile ? scrollScrub.mobile : scrollScrub.desktop },
  })
    .fromTo(closing.querySelector('.closing-silk'), {
      scale: mobile ? 1.21 : 1.37, xPercent: closingDirection * -5, yPercent: 9,
    }, {
      scale: 1.12, xPercent: closingDirection * 4, yPercent: -5,
    }, 0)
    .fromTo(closing.querySelector('.closing-glow'), {
      opacity: .24, xPercent: closingDirection * 17, scale: .82,
    }, {
      opacity: 1, xPercent: closingDirection * -14, scale: 1.22,
    }, 0);
  chapterTimeline(closing)
    .fromTo(closing.querySelector('h2'), { ...headline, y: distance + 10 }, openHeadline, 0)
    .fromTo(closing.querySelectorAll('p, .button'), { y: 22, opacity: .65 }, {
      ...settle, duration: .64, stagger: .12,
    }, .24);

  chapterTimeline(footer, { start: 'top 92%' })
    .fromTo(footer.querySelector('.footer-brand'), rise, settle, 0)
    .fromTo(footer.querySelectorAll('.footer-grid > div:not(.footer-brand)'), { y: 14, opacity: .72 }, {
      ...settle, duration: .61, stagger: .08,
    }, .19)
    .fromTo(footer.querySelector('.chapter-rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.14, ease: 'power2.inOut' }, 0);
}
