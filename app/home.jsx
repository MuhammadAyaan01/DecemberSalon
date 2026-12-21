"use client";
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { copyByLocale } from './translations';
import { locations } from './business';
import { animateDesktopGallery, animateEditorialChapters, animateMobileGallery, scrollScrub } from './chapter-motion';
import { mountSilkShader } from './silk-shader';

const sectionLinks = [
  ['experiences', 'navExperiences'],
  ['services', 'navServices'],
  ['branches', 'navBranches'],
  ['people', 'navPeople'],
];
const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

function BrandLink({ copy, alternateLanguage }) {
  return (
    <a className="brand" href="#top" aria-label={copy.homeLabel}>
      <img className="brand-mark" src="/december-emblem.webp" alt="" width="224" height="224"/>
      <span className="brand-wordmark">
        <span className="brand-name">{copy.brand}</span>
        {alternateLanguage && <span className="brand-ar" lang={alternateLanguage}>{copy.brandOther}</span>}
      </span>
    </a>
  );
}

function SectionLinks({ copy, showArrows = false }) {
  return sectionLinks.map(([id, key]) => (
    <a key={id} href={'#' + id}>
      <span>{copy[key]}</span>
      {showArrows && <span className="arrow" aria-hidden="true"/>}
    </a>
  ));
}

function BranchResourceLink({ url, label }) {
  return (
    <a className="branch-resource-link" href={url} target="_blank" rel="noopener noreferrer">
      <span>{label}</span><span className="arrow" aria-hidden="true"/>
    </a>
  );
}

function GalleryImage({ name, sizes, alt, height }) {
  return (
    <picture className="world-zoom">
      <source type="image/webp" sizes={sizes} srcSet={[480, 768, 1206].map(width => `/${name}-${width}.webp ${width}w`).join(', ')}/>
      <img src={`/${name}.jpg`} alt={alt} width="1206" height={height} loading="lazy" decoding="async"/>
    </picture>
  );
}

function GuestQuote({ excerpt, caption, source, linkLabel }) {
  return (
    <figure className="guest-quote">
      <blockquote cite={source}><p><q>{excerpt}</q></p></blockquote>
      <figcaption>
        {caption}
        <BranchResourceLink url={source} label={linkLabel}/>
      </figcaption>
    </figure>
  );
}

const salonServices = [
  ['sHair', 'hairDetail'],
  ['sMakeup', 'makeupDetail'],
  ['sNails', 'nailsDetail'],
  ['sLashes', 'lashesDetail'],
  ['sSkin', 'skinDetail'],
];

const spaServices = [
  ['sHammam', 'hammamDetail'],
  ['sHead', 'headDetail'],
  ['sMassage', 'massageDetail'],
  ['sFacial', 'facialDetail'],
];

const giftServices = [
  ['sGift', 'giftDetail'],
  ['sPackages', 'packageDetail'],
  ['sMakeover', 'makeoverDetail'],
];

const bookingQuestions = [
  ['faqHairQuestion', 'faqHairAnswer'],
  ['faqSpaQuestion', 'faqSpaAnswer'],
  ['faqGiftQuestion', 'faqGiftAnswer'],
];

function ServiceList({ items, copy }) {
  return (
    <ul className="service-list">
      {items.map(([nameKey, detailKey]) => (
        <li className="service-item" key={nameKey}>
          <span className="service-name">{copy[nameKey]}</span>
          <span className="service-detail">{copy[detailKey]}</span>
          <span className="service-trace" aria-hidden="true"/>
        </li>
      ))}
    </ul>
  );
}

export default function Home({ locale }) {
  const rootRef = useRef(null);
  const smoothScrollRef = useRef(null);
  const copy = copyByLocale[locale];
  const isArabic = locale === 'ar';
  const alternateLanguage = isArabic ? 'en' : 'ar';
  const alternatePath = isArabic ? '/' : '/ar';
  const [introFirstLine, introSecondLine] = copy.introTitle.split('\n');

  function switchLanguage(event) {
    if (!location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!document.getElementById(location.hash.slice(1))) return;
    event.preventDefault();
    location.assign(alternatePath + location.hash);
  }

  useEffect(() => {
    const root = rootRef.current;
    const controller = new AbortController();
    const signal = controller.signal;
    const nav = root.querySelector('.nav');
    const menuBtn = root.querySelector('#menuBtn');
    const menu = root.querySelector('#mobileMenu');
    const menuClose = menu.querySelector('#menuClose');
    const dialog = root.querySelector('#bookingDialog');
    const dialogInner = dialog.querySelector('.dialog-inner');
    const serviceTabs = root.querySelector('.service-tabs');
    const tabs = [...serviceTabs.querySelectorAll('[data-tab]')];
    const servicePanels = root.querySelectorAll('.service-panel');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobileNav = matchMedia('(max-width: 760px)');
    let menuTimeline;
    let menuClosing = false;
    let bookingTimeline;
    let bookingClosing = false;
    let serviceTimeline;
    let refreshFrame;
    let linkedScrollFrame;

    function refreshAfterLayout() {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    root.querySelectorAll('.booking-guide details').forEach(question => {
      question.addEventListener('toggle', refreshAfterLayout, { signal });
      question.addEventListener('transitionend', event => {
        if (event.propertyName === 'block-size') refreshAfterLayout();
      }, { signal });
    });
    function updateNavSurface() {
      nav.classList.toggle('nav-scrolled', !mobileNav.matches && window.scrollY > 24);
    }
    updateNavSurface();
    window.addEventListener('scroll', updateNavSurface, { passive: true, signal });

    function finishMenu(afterClose) {
      menuTimeline?.revert();
      menuTimeline = undefined;
      menuClosing = false;
      menu.classList.remove('menu-active');
      menuBtn.setAttribute('aria-expanded', 'false');
      if (menu.open) menu.close();
      afterClose?.();
    }

    function closeMenu(afterClose) {
      if (!menu.open || menuClosing) return;
      menuClosing = true;
      menu.classList.remove('menu-active');
      if (reducedMotion.matches || !menuTimeline || menuTimeline.time() === 0) {
        finishMenu(afterClose);
        return;
      }
      menuTimeline.eventCallback('onReverseComplete', () => finishMenu(afterClose));
      menuTimeline.timeScale(1.58).reverse();
    }

    menuBtn.addEventListener('click', () => {
      if (menu.open) return;
      menu.showModal();
      menuClose.focus({ preventScroll: true });
      menuBtn.setAttribute('aria-expanded', 'true');
      if (!reducedMotion.matches) {
        menuTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
          .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .58, ease: 'power2.inOut' }, 0)
          .fromTo(menu.querySelectorAll('.mobile-menu-links a, .mobile-menu-actions'), { y: 34, opacity: .24 }, { y: 0, opacity: 1, stagger: .065, duration: .43 }, .17);
      }
      requestAnimationFrame(() => { if (menu.open && !menuClosing) menu.classList.add('menu-active'); });
    }, { signal });
    menuClose.addEventListener('click', () => closeMenu(), { signal });
    menu.addEventListener('cancel', event => {
      event.preventDefault();
      closeMenu();
    }, { signal });
    mobileNav.addEventListener('change', event => {
      if (!event.matches && menu.open) finishMenu();
      updateNavSurface();
    }, { signal });

    function revealLinkedSection(link, deferScroll = false) {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const skip = link.classList.contains('skip');
      const scrollToTarget = () => {
        const lenis = smoothScrollRef.current;
        if (lenis && !skip) {
          const distance = Math.abs(target.getBoundingClientRect().top);
          const duration = gsap.utils.clamp(.66, 1.12, .64 + distance / 4700);
          lenis.scrollTo(target, { duration, easing: gsap.parseEase('power2.inOut') });
        } else target.scrollIntoView({ behavior: skip || reducedMotion.matches ? 'instant' : 'smooth' });
      };
      cancelAnimationFrame(linkedScrollFrame);
      if (deferScroll) linkedScrollFrame = requestAnimationFrame(scrollToTarget);
      else scrollToTarget();
    }

    root.addEventListener('click', event => {
      if (!smoothScrollRef.current || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || !document.getElementById(link.hash.slice(1))) return;
      if (link.classList.contains('skip')) {
        smoothScrollRef.current.stop();
        smoothScrollRef.current.start();
      }
      event.preventDefault();
      revealLinkedSection(link);
    }, { signal });

    menu.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      closeMenu(() => revealLinkedSection(link));
    }, { signal }));
    function selectTab(name) {
      const panel = root.querySelector('#panel-' + name);
      if (!panel.hidden) return;
      serviceTimeline?.revert();
      tabs.forEach(btn => {
        const selected = btn.dataset.tab === name;
        btn.setAttribute('aria-selected', String(selected));
        btn.tabIndex = selected ? 0 : -1;
      });
      servicePanels.forEach(item => {
        item.hidden = item !== panel;
        item.classList.toggle('active', item === panel);
      });
      if (!reducedMotion.matches) {
        const settle = { x: 0, y: 0, opacity: 1, clearProps: 'transform,opacity' };
        const travel = mobileNav.matches ? 22 : 37;
        serviceTimeline = gsap.timeline({ defaults: { duration: .56, ease: 'power3.out' } })
          .fromTo(panel.querySelector('.service-overview'), { x: isArabic ? travel : -travel, opacity: .45 }, settle, .02)
          .fromTo(panel.querySelectorAll('.service-name, .service-detail'), { y: travel * .62, opacity: .36 }, {
            ...settle, stagger: index => Math.floor(index / 2) * .057,
          }, .055)
          .fromTo(panel.querySelectorAll('.service-trace'), { scaleX: 0, opacity: .82 }, {
            scaleX: 1, opacity: 0, duration: .66, stagger: .057, ease: 'sine.out', clearProps: 'transform,opacity',
          }, .075)
          .fromTo(panel.querySelector('.service-booking'), { y: 16, opacity: .68 }, settle, .23);
      }
      refreshAfterLayout();
    }
    tabs.forEach(btn => btn.addEventListener('click', () => selectTab(btn.dataset.tab), { signal }));
    root.querySelectorAll('[data-tab-link]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectTab(link.dataset.tabLink);
      // The tab changes the page height. Let ScrollTrigger measure it before scrolling.
      revealLinkedSection(link, true);
    }, { signal }));
    serviceTabs.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      let i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
      if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = tabs.length - 1;
      else { const forward = isArabic ? 'ArrowLeft' : 'ArrowRight'; i = (i + (e.key === forward ? 1 : -1) + tabs.length) % tabs.length; }
      e.preventDefault(); selectTab(tabs[i].dataset.tab); tabs[i].focus();
    }, { signal });
    function openBooking() {
      if (dialog.open) return;
      dialog.showModal();
      if (!reducedMotion.matches) {
        bookingTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
          .fromTo(dialog, { y: mobileNav.matches ? 64 : 43, scale: .94, opacity: .42, '--veil-opacity': 0 }, {
            y: 0, scale: 1, opacity: 1, '--veil-opacity': 1, duration: .57,
          }, 0)
          .fromTo(dialog.querySelectorAll('.dialog-option'), { y: 23, opacity: .26 }, {
            y: 0, opacity: 1, duration: .40, stagger: .08,
          }, .16);
      }
    }
    function finishBooking() {
      bookingTimeline?.revert();
      bookingTimeline = undefined;
      bookingClosing = false;
      if (dialog.open) dialog.close();
    }
    function closeBooking() {
      if (bookingClosing || !dialog.open) return;
      if (reducedMotion.matches || !bookingTimeline || !bookingTimeline.time()) {
        finishBooking();
        return;
      }
      bookingClosing = true;
      bookingTimeline.eventCallback('onReverseComplete', finishBooking);
      bookingTimeline.timeScale(1.65).reverse();
    }
    root.querySelectorAll('[data-open-booking]').forEach(btn => btn.addEventListener('click', () => {
      if (menu.open) closeMenu(openBooking);
      else openBooking();
    }, { signal }));
    root.querySelector('#closeDialog').addEventListener('click', closeBooking, { signal });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeBooking();
    }, { signal });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const rect = dialogInner.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) closeBooking();
    }, { signal });
    return () => {
      controller.abort();
      cancelAnimationFrame(refreshFrame);
      cancelAnimationFrame(linkedScrollFrame);
      finishMenu();
      finishBooking();
      serviceTimeline?.revert();
    };
  }, [isArabic]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const root = rootRef.current;
    const linkedSection = location.hash && document.getElementById(location.hash.slice(1));
    if (linkedSection && window.scrollY < 150) {
      // Land on direct links before ScrollTrigger measures the scroll position.
      linkedSection.scrollIntoView({ behavior: 'instant' });
    }
    const motion = gsap.matchMedia(root);
    const silkScroll = { progress: 0 };
    const playEntrance = !location.hash && window.scrollY < 150;
    let silkShader;
    motion.add('(width > 760px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ autoRaf: false, syncTouch: false, lerp: .11 });
      smoothScrollRef.current = lenis;
      const unsubscribe = lenis.on('scroll', ScrollTrigger.update);
      const tick = seconds => lenis.raf(seconds * 1000);
      gsap.ticker.add(tick);

      const dialogs = [...root.querySelectorAll('dialog')];
      function syncDialogLock() {
        if (dialogs.some(dialog => dialog.open)) lenis.stop();
        else lenis.start();
      }
      const observer = new MutationObserver(syncDialogLock);
      dialogs.forEach(dialog => observer.observe(dialog, { attributeFilter: ['open'] }));
      syncDialogLock();

      // Give browser navigation control immediately if it interrupts wheel easing.
      const input = new AbortController();
      function cancelGlide() {
        if (lenis.isStopped || lenis.isScrolling !== 'smooth') return;
        lenis.stop();
        lenis.start();
      }
      window.addEventListener('keydown', event => {
        if (!event.defaultPrevented && scrollKeys.has(event.key)) cancelGlide();
      }, { signal: input.signal });
      window.addEventListener('popstate', cancelGlide, { signal: input.signal });

      return () => {
        input.abort();
        observer.disconnect();
        gsap.ticker.remove(tick);
        unsubscribe();
        lenis.destroy();
        smoothScrollRef.current = null;
      };
    });
    motion.add({
      mobile: '(max-width: 760px) and (prefers-reduced-motion: no-preference)',
      desktop: '(width > 760px) and (prefers-reduced-motion: no-preference)',
    }, ({ conditions: { mobile } }) => {
      animateEditorialChapters(root, mobile);

      const services = root.querySelector('#services');
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: services, start: 'top 89%', end: 'top 39%', scrub: mobile ? scrollScrub.mobile : scrollScrub.desktop },
      })
        .fromTo(services.querySelector('.services-heading'), { y: mobile ? 25 : 43, opacity: .56 }, { y: 0, opacity: 1 }, 0)
        .fromTo(services.querySelector('.services-heading p'), { y: 13 }, { y: 0, duration: .45 }, .09)
        .fromTo(services.querySelector('.service-tabs'), { y: mobile ? 14 : 23, opacity: .74 }, { y: 0, opacity: 1 }, .16)
        .fromTo(services.querySelectorAll('.service-panel'), { y: 20, opacity: .76 }, {
          y: 0, opacity: 1, duration: .44,
        }, .22);

      const hero = root.querySelector('.hero');
      const intro = root.querySelector('#arrival-intro');
      if (mobile) {
        const drift = hero.querySelector('.hero-drift');
        gsap.timeline({
          scrollTrigger: { trigger: hero, start: 'top top', endTrigger: intro, end: 'bottom 32%', scrub: scrollScrub.mobile },
        })
          .to(drift, { scale: 1.15, yPercent: -4, duration: 1, ease: 'sine.out' }, 0)
          .to(drift, { skewX: isArabic ? -2 : 2, duration: .36, ease: 'sine.inOut' }, .04)
          .to(drift, { skewX: 0, duration: .54, ease: 'sine.inOut' }, .40)
          .to('.hero-thread', { opacity: .27, duration: .64, ease: 'sine.inOut' }, .08)
          .to('.hero-exit-shade', { opacity: .66, duration: .75, ease: 'sine.inOut' }, .25)
          .fromTo(intro.querySelector('.intro-grid'), { y: 26, opacity: .76 }, {
            y: 0, opacity: 1, duration: .54, ease: 'sine.out',
          }, .12);
        animateMobileGallery(root, isArabic);
      } else {
        gsap.to('.story-progress', {
          scaleX: 1, ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: true },
        });
        gsap.timeline({
          scrollTrigger: { trigger: hero, start: 'top top', endTrigger: intro, end: 'bottom 26%', scrub: scrollScrub.desktop },
        })
          .to('.hero-drift', { scale: 1.18, yPercent: -6, duration: 1, ease: 'sine.out' }, 0)
          .to(silkScroll, {
            progress: 1, duration: 1, ease: 'none',
            onUpdate: () => silkShader?.setProgress(silkScroll.progress),
          }, 0)
          .to('.hero-content', { y: -18, duration: .82, ease: 'sine.inOut' }, 0)
          .to('.hero-thread', { opacity: .27, duration: .65, ease: 'sine.inOut' }, .08)
          .to('.hero-exit-shade', { opacity: .76, duration: .72, ease: 'sine.inOut' }, .28)
          .fromTo(intro.querySelector('h2'), { y: 36, opacity: .76 }, {
            y: 0, opacity: 1, duration: .42, ease: 'sine.out',
          }, .16)
          .fromTo(intro.querySelector('.intro-copy'), { y: 20, opacity: .8 }, {
            y: 0, opacity: 1, duration: .43, ease: 'sine.out',
          }, .23);
        animateDesktopGallery(root, isArabic);
      }
    });
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      if (navigator.connection?.saveData) return;
      const poster = root.querySelector('.hero-poster');
      let cancelled = false;
      let load;
      poster.decode().then(() => {
        if (cancelled) return;
        load = requestAnimationFrame(() => {
          try {
            silkShader = mountSilkShader(
              root.querySelector('.hero-silk'), poster, root.querySelector('.hero'), root.querySelector('.hero-image'), playEntrance,
            );
            silkShader?.setProgress(silkScroll.progress);
          } catch {
            // The poster remains visible if WebGL initialization fails.
          }
        });
      }).catch(() => {
        // The silk-toned background remains visible if the poster cannot decode.
      });
      return () => {
        cancelled = true;
        cancelAnimationFrame(load);
        silkShader?.dispose();
        silkShader = undefined;
      };
    });
    return () => motion.revert();
  }, [isArabic]);
  return <div ref={rootRef}>
<a className="skip" href="#main">{copy.skip}</a>
  <header className="nav" aria-label={copy.navLabel}>
    <BrandLink copy={copy} alternateLanguage={alternateLanguage}/>
    <nav className="nav-links" aria-label={copy.sectionNavLabel}><SectionLinks copy={copy}/></nav>
    <div className="nav-end"><a className="lang nav-language" href={alternatePath} onClick={switchLanguage} hrefLang={alternateLanguage} lang={alternateLanguage} aria-label={copy.languageSwitchLabel}>{copy.languageSwitch}</a><button className="nav-book" type="button" data-open-booking>{copy.book}</button><button className="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-haspopup="dialog" aria-controls="mobileMenu" aria-label={copy.openMenuLabel}><span className="menu-icon" aria-hidden="true"/></button><span className="story-progress" aria-hidden="true"/></div>
  </header>
  <dialog className="mobile-menu" id="mobileMenu" aria-labelledby="menuTitle" data-lenis-prevent="">
    <div className="mobile-menu-layout">
      <header className="mobile-menu-header">
        <BrandLink copy={copy}/>
        <h2 className="sr-only" id="menuTitle">{copy.menuTitle}</h2>
        <button className="menu-btn mobile-menu-close" id="menuClose" type="button" aria-label={copy.closeMenuLabel}><span className="menu-icon" aria-hidden="true"/></button>
      </header>
      <nav className="mobile-menu-links" aria-label={copy.sectionNavLabel}><SectionLinks copy={copy} showArrows/></nav>
      <div className="mobile-menu-actions">
        <button className="button" type="button" data-open-booking><span>{copy.book}</span><span className="arrow" aria-hidden="true"/></button>
        <a className="lang menu-language" href={alternatePath} onClick={switchLanguage} hrefLang={alternateLanguage} lang={alternateLanguage} aria-label={copy.languageSwitchLabel}>{copy.languageSwitch}</a>
      </div>
    </div>
  </dialog>
  <main id="main">
    <div className="arrival">
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-image" aria-hidden="true">
        <div className="hero-drift"><div className="hero-image-inner"><img className="hero-poster" src="/december-silk-poster.webp" alt="" width="1672" height="941" fetchPriority="high" decoding="async"/><canvas className="hero-silk"/></div></div>
        <div className="hero-exit-shade"/>
      </div>
      <div className="hero-content">
        <div className="hero-topline">{copy.heroTop}</div>
        <h1 id="hero-title"><span>{copy.heroName}</span><span className="period">.</span></h1>
        <div className="hero-sub">
          <p className="hero-statement">{copy.heroStatement}</p>
          <div className="hero-actions">
            <a className="button" href="#experiences"><span>{copy.discover}</span><span className="arrow" aria-hidden="true"/></a>
            <button className="button outline" type="button" data-open-booking><span>{copy.bookVisit}</span><span className="arrow" aria-hidden="true"/></button>
          </div>
        </div>
      </div>
      <div className="hero-bottom">
        <svg className="hero-thread" viewBox="0 0 1000 2" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 1H1000" pathLength="1"/></svg>
        <span>{copy.heroFoot1}</span>
        <a className="hero-scroll" href="#arrival-intro"><span>{copy.heroFoot2}</span><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v11m-4-4 4 4 4-4"/></svg></a>
      </div>
    </section>
    <section className="intro" id="arrival-intro" aria-labelledby="arrival-title">
      <div className="wrap intro-grid">
        <h2 className="display" id="arrival-title">{introFirstLine}<br/>{introSecondLine}</h2>
        <div className="intro-copy"><p>{copy.introP1}</p></div>
      </div>
    </section>
    </div>
    <section className="worlds" id="experiences" aria-labelledby="world-heading">
      <div className="gallery-glow" aria-hidden="true"/>
      <div className="wrap">
        <header className="section-head worlds-heading">
          <h2 className="display" id="world-heading">{copy.worldTitle}</h2>
          <p>{copy.worldIntro}</p>
        </header>
        <div className="world-grid">
          <article className="world world-beauty">
            <a className="world-feature" href="#services" data-tab-link="beauty" aria-label={copy.beautyLink}>
              <div className="world-media">
                <GalleryImage name="nada-nails" alt={copy.beautyPhotoAlt} height={1206} sizes="(max-width: 410px) calc(100vw - 44px), (max-width: 760px) 89vw, (max-width: 1520px) 49vw, 740px"/>
                <span className="world-media-shade" aria-hidden="true"/>
                <span className="world-light" aria-hidden="true"/>
              </div>
              <span className="world-photo-caption">{copy.beautyPhotoCaption}</span>
              <div className="world-copy">
                <h3>{copy.beautyTitle}</h3>
                <p className="world-location">{copy.beautyBranches}</p>
                <p>{copy.beautyCopy}</p>
                <span className="world-link"><span>{copy.beautyLink}</span><span className="arrow" aria-hidden="true"/></span>
              </div>
            </a>
          </article>
          <article className="world world-wellness" id="spa-experience" aria-labelledby="spa-heading">
            <a className="world-feature" href="#services" data-tab-link="wellness" aria-label={copy.wellLink}>
              <div className="world-media">
                <GalleryImage name="nada-spa" alt={copy.spaPhotoAlt} height={677} sizes="(max-width: 410px) calc(100vw - 65px), (max-width: 760px) 83vw, (max-width: 1520px) 33vw, 500px"/>
                <span className="world-media-shade" aria-hidden="true"/>
                <span className="world-light" aria-hidden="true"/>
              </div>
              <span className="world-photo-caption">{copy.spaPhotoCaption}</span>
              <div className="world-copy">
                <h3 id="spa-heading">{copy.wellTitle}</h3>
                <p className="world-location">{copy.wellBranch}</p>
                <p>{copy.wellCopy}</p>
                <span className="world-link"><span>{copy.wellLink}</span><span className="arrow" aria-hidden="true"/></span>
              </div>
            </a>
          </article>
        </div>
      </div>
    </section>
    <section className="services" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <header className="section-head services-heading">
          <h2 className="display" id="services-title">{copy.serviceTitle}</h2>
          <p>{copy.serviceIntro}</p>
        </header>
        <div className="service-tabs" role="tablist" aria-label={copy.serviceTabsLabel}>
          <button className="service-tab" type="button" role="tab" id="tab-beauty" aria-controls="panel-beauty" aria-selected="true" data-tab="beauty">{copy.tabBeauty}</button>
          <button className="service-tab" type="button" role="tab" id="tab-wellness" aria-controls="panel-wellness" aria-selected="false" tabIndex={-1} data-tab="wellness">{copy.tabWellness}</button>
          <button className="service-tab" type="button" role="tab" id="tab-gifting" aria-controls="panel-gifting" aria-selected="false" tabIndex={-1} data-tab="gifting">{copy.tabGifting}</button>
        </div>

        <div className="service-panel active" id="panel-beauty" role="tabpanel" aria-labelledby="tab-beauty">
          <div className="service-overview">
            <h3>{copy.beautyPanelTitle}</h3>
            <p className="service-location">{copy.beautyBranches}</p>
            <p>{copy.beautyPanelCopy}</p>
          </div>
          <div className="service-selection">
            <ServiceList copy={copy} items={salonServices}/>
            <div className="service-booking">
              <button className="button" type="button" data-open-booking><span>{copy.beautyCta}</span><span className="arrow" aria-hidden="true"/></button>
              <p className="service-note">{copy.priceNote}</p>
            </div>
          </div>
        </div>

        <div className="service-panel" id="panel-wellness" role="tabpanel" aria-labelledby="tab-wellness" hidden>
          <div className="service-overview">
            <h3>{copy.wellPanelTitle}</h3>
            <p className="service-location">{copy.wellBranch}</p>
            <p>{copy.wellPanelCopy}</p>
          </div>
          <div className="service-selection">
            <ServiceList copy={copy} items={spaServices}/>
            <div className="service-booking">
              <a className="button" href={locations.nada.fresha} target="_blank" rel="noopener noreferrer"><span>{copy.bookNadaWell}</span><span className="arrow" aria-hidden="true"/></a>
              <p className="service-note">{copy.priceNote}</p>
            </div>
          </div>
        </div>

        <div className="service-panel" id="panel-gifting" role="tabpanel" aria-labelledby="tab-gifting" hidden>
          <div className="service-overview">
            <h3>{copy.giftPanelTitle}</h3>
            <p>{copy.giftPanelCopy}</p>
          </div>
          <div className="service-selection">
            <ServiceList copy={copy} items={giftServices}/>
            <div className="service-booking">
              <button className="button" type="button" data-open-booking><span>{copy.giftCta}</span><span className="arrow" aria-hidden="true"/></button>
              <p className="service-note">{copy.giftNote}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="branches" id="branches"><div className="wrap"><div className="section-head"><h2 className="display">{copy.branchTitle}</h2><p>{copy.branchIntro}</p></div><div className="branch-grid"><article className="branch" id="al-malqa"><div className="eyebrow">{copy.malqaEyebrow}</div><h3 className="branch-name">{copy.malqaTitle}</h3><p className="branch-summary">{copy.malqaCopy}</p><div className="branch-meta"><span>{copy.address}</span><span>{copy.malqaAddress}</span></div><div className="branch-meta"><span>{copy.hours}</span><span>{copy.hoursValue}</span></div><div className="branch-actions"><a className="button" href={locations.malqa.fresha} target="_blank" rel="noopener noreferrer"><span>{copy.bookMalqa}</span><span className="arrow" aria-hidden="true"/></a><a className="subtle-link" href={locations.malqa.map} target="_blank" rel="noopener noreferrer">{copy.directions}</a></div></article><article className="branch" id="al-nada"><div className="eyebrow">{copy.nadaEyebrow}</div><h3 className="branch-name">{copy.nadaTitle}</h3><p className="branch-summary">{copy.nadaCopy}</p><div className="branch-meta"><span>{copy.address}</span><span>{copy.nadaAddress}</span></div><div className="branch-meta"><span>{copy.hours}</span><span>{copy.hoursValue}</span></div><div className="branch-actions"><a className="button" href={locations.nada.fresha} target="_blank" rel="noopener noreferrer"><span>{copy.bookNada}</span><span className="arrow" aria-hidden="true"/></a><a className="subtle-link" href={locations.nada.map} target="_blank" rel="noopener noreferrer">{copy.directions}</a></div></article></div></div></section>
    <section className="craft" id="people">
      <div className="wrap craft-grid">
        <div>
          <h2 className="display">{copy.peopleTitle}</h2>
          <p>{copy.peopleCopy}</p>
          <div className="text-links">
            <BranchResourceLink url={locations.malqa.fresha} label={copy.exploreTeam}/>
            <BranchResourceLink url={locations.nada.fresha} label={copy.exploreNadaTeam}/>
          </div>
        </div>
        <div className="people">
          <div className="person"><strong>{copy.pHind}</strong><span>{copy.pHindRole}</span></div>
          <div className="person"><strong>{copy.pHeba}</strong><span>{copy.pHebaRole}</span></div>
          <div className="person"><strong>{copy.pKarima}</strong><span>{copy.pKarimaRole}</span></div>
          <div className="person"><strong>{copy.pBaiti}</strong><span>{copy.pBaitiRole}</span></div>
        </div>
      </div>
    </section>
    <section className="interlude">
      <span className="chapter-rule" aria-hidden="true"/>
      <div className="wrap">
        <h2 className="display">{copy.interTitle}</h2>
        <p className="review-source">{copy.interCopy}</p>
        <div className="guest-quotes">
          <GuestQuote excerpt={copy.malqaQuote} caption={copy.malqaQuoteCaption} source={locations.malqa.fresha} linkLabel={copy.malqaReviews}/>
          <GuestQuote excerpt={copy.nadaQuote} caption={copy.nadaQuoteCaption} source={locations.nada.fresha} linkLabel={copy.readReviews}/>
        </div>
      </div>
    </section>
    <section className="booking-guide" id="visit-guide" aria-labelledby="visit-guide-title">
      <div className="wrap booking-guide-grid">
        <h2 className="display" id="visit-guide-title">{copy.faqTitle}</h2>
        <div className="visit-questions">
          {bookingQuestions.map(([question, answer], index) => (
            <details key={question} name="visit-questions" open={index === 0}>
              <summary>{copy[question]}<span className="disclosure-icon" aria-hidden="true"/></summary>
              <p>{copy[answer]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
    <section className="closing"><div className="closing-silk" aria-hidden="true"/><div className="closing-glow" aria-hidden="true"/><div className="wrap"><h2>{copy.closingTitle}</h2><p>{copy.closingCopy}</p><button className="button" type="button" data-open-booking><span>{copy.bookVisit}</span><span className="arrow" aria-hidden="true"/></button></div></section>
  </main>
  <footer>
    <span className="chapter-rule" aria-hidden="true"/>
    <div className="wrap">
      <div className="footer-grid">
        <div className="footer-brand"><BrandLink copy={copy} alternateLanguage={alternateLanguage}/></div>
        <div><div className="footer-title">{copy.footerExplore}</div><div className="footer-links"><SectionLinks copy={copy}/></div></div>
        <div><div className="footer-title">{copy.footerConnect}</div><div className="footer-links"><a href="https://instagram.com/december.salon" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.tiktok.com/@december_salon1" target="_blank" rel="noopener noreferrer">TikTok</a><a href="mailto:december.salon@outlook.com">{copy.email}</a><a href="https://linktr.ee/december.salon" target="_blank" rel="noopener noreferrer">{copy.currentHub}</a></div></div>
      </div>
      <div className="footer-bottom"><span>{copy.footerBottom}</span><span>{copy.conceptNote}</span></div>
    </div>
  </footer>
  <dialog className="dialog" id="bookingDialog" aria-labelledby="dialogTitle" data-lenis-prevent=""><div className="dialog-inner"><div className="dialog-head"><h2 id="dialogTitle">{copy.dialogTitle}</h2><button className="close" type="button" id="closeDialog" aria-label={copy.closeBookingLabel}><span className="close-icon" aria-hidden="true"/></button></div><p>{copy.dialogCopy}</p><div className="dialog-options"><a className="dialog-option" href={locations.malqa.fresha} target="_blank" rel="noopener noreferrer"><strong>{copy.malqaTitle}</strong><span>{copy.dialogMalqa}</span><em>{copy.continueFresha}</em></a><a className="dialog-option" href={locations.nada.fresha} target="_blank" rel="noopener noreferrer"><strong>{copy.nadaTitle}</strong><span>{copy.dialogNada}</span><em>{copy.continueFresha}</em></a></div></div></dialog>
  </div>;
}
