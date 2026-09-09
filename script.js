/**
 * @aw-webflow/podcast_page_js
 *
 * Atomic Conversations card slider.
 * Swiper coverflow on desktop, plain single-card slider below the mobile
 * breakpoint, with a single detail block (meta / title / link) kept in sync
 * with the active slide.
 *
 * ES5 only — this file is served straight to the browser via jsDelivr.
 */
console.log('[podcast_page_js] script loaded');

(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Tuning
   * ------------------------------------------------------------------ */

  var MOBILE_QUERY = '(max-width: 767px)';

  // Webflow can only bind a bare CMS field into a custom attribute, so slides
  // carry data-slug and the CTA path is assembled here. Override per-slider by
  // putting data-base="/some-path/" on the [data-pod="root"] element.
  var PAGE_BASE = '/podcast/';

  // Shared by both breakpoints.
  var BASE = {
    loop: true,
    centeredSlides: true,
    grabCursor: true,
    speed: 550,
    watchSlidesProgress: true,
    slideToClickedSlide: false
  };

  // Desktop / tablet — the fanned coverflow stack.
  // slidesPerView is a number so Swiper sizes the slides itself; any width set
  // on .swiper-slide in Webflow is overridden.
  var DESKTOP = {
    effect: 'coverflow',
    slidesPerView: 5,
    loopAdditionalSlides: 2,
    coverflowEffect: {
      rotate: 34,        // deg of rotateY per step away from centre
      stretch: -45,      // negative pulls neighbours in, creating the overlap
      depth: 160,        // px pushed back on the Z axis per step
      scale: 0.94,       // shrink per step
      modifier: 1,       // global multiplier for all of the above
      slideShadows: false
    }
  };

  // Below MOBILE_QUERY — effect off, one card at a time.
  var MOBILE = {
    effect: 'slide',
    slidesPerView: 1,
    spaceBetween: 16
  };

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */

  function find(root, name) {
    return root.querySelector('[data-pod="' + name + '"]');
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function setText(el, value) {
    if (el) {
      el.textContent = value || '';
    }
  }

  function assign(target, source) {
    for (var key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        target[key] = source[key];
      }
    }
    return target;
  }

  function optionsFor(isMobile) {
    return assign(assign({}, BASE), isMobile ? MOBILE : DESKTOP);
  }

  // '/podcast/' + 'my-episode' — tolerant of a missing or doubled slash, and of
  // a slug field that already holds a full path or an absolute URL.
  function pageUrl(base, slug) {
    if (!slug) {
      return '';
    }

    if (slug.indexOf('http') === 0 || slug.charAt(0) === '/') {
      return slug;
    }

    if (base.charAt(base.length - 1) !== '/') {
      base += '/';
    }

    return base + slug;
  }

  // Swiper 11 loops by shuffling the real slides, so it needs more of them than
  // fit on screen at once — with 5 CMS items and slidesPerView 5 it logs a loop
  // warning, starts on the last card and leaves gaps at the edges. Repeating the
  // set in the DOM gives the loop something to work with; the duplicates carry
  // the same data-* attributes, so the detail block stays correct.
  function padForLoop(wrapper, total) {
    var minimum = DESKTOP.slidesPerView * 2 + 1;
    if (total >= minimum) {
      return;
    }

    // Round up to a whole number of sets, otherwise one revolution ends on a
    // partial repeat and the counter shows the same episode twice at the seam.
    var needed = Math.ceil(minimum / total) * total;

    var originals = wrapper.querySelectorAll('.swiper-slide');
    var count = total;

    while (count < needed) {
      for (var i = 0; i < originals.length && count < needed; i++) {
        wrapper.appendChild(originals[i].cloneNode(true));
        count++;
      }
    }
  }

  /* ------------------------------------------------------------------ *
   * One slider
   * ------------------------------------------------------------------ */

  function setup(root) {
    var container = find(root, 'slider');
    if (!container) {
      console.warn('[podcast_page_js] no [data-pod="slider"] inside root', root);
      return;
    }

    var wrapper = container.querySelector('.swiper-wrapper');
    if (!wrapper) {
      console.warn('[podcast_page_js] no .swiper-wrapper inside the slider');
      return;
    }

    // Counted before init so Swiper's loop handling can't skew the total.
    var total = wrapper.querySelectorAll('.swiper-slide').length;
    if (!total) {
      return;
    }

    var els = {
      prev: find(root, 'prev'),
      next: find(root, 'next'),
      current: find(root, 'current'),
      total: find(root, 'total'),
      meta: find(root, 'meta'),
      guest: find(root, 'guest'),
      role: find(root, 'role'),
      title: find(root, 'title'),
      link: find(root, 'link')
    };

    var base = root.getAttribute('data-base') || PAGE_BASE;

    setText(els.total, pad(total));
    padForLoop(wrapper, total);

    var mq = window.matchMedia(MOBILE_QUERY);
    var swiper = null;

    // Pull the CMS values off the active slide into the shared detail block.
    function sync() {
      if (!swiper) {
        return;
      }

      var slide = swiper.slides[swiper.activeIndex];
      if (!slide) {
        return;
      }

      var guest = slide.getAttribute('data-guest') || '';
      var role = slide.getAttribute('data-role') || '';

      // Either split across two elements (with your own separator between
      // them), or joined into a single [data-pod="meta"] element.
      setText(els.guest, guest);
      setText(els.role, role);
      setText(els.meta, guest && role ? guest + ' · ' + role : guest || role);

      setText(els.title, slide.getAttribute('data-title'));
      // realIndex runs over the padded set, so fold it back onto the real count.
      setText(els.current, pad((swiper.realIndex % total) + 1));

      // Prefer the episode's own template page; data-url (the YouTube link) is
      // only the fallback for slides that don't carry a slug yet.
      var page = pageUrl(base, slide.getAttribute('data-slug'));
      var url = page || slide.getAttribute('data-url');

      if (els.link && url) {
        els.link.setAttribute('href', url);

        // An internal page should open in the same tab; the YouTube fallback
        // keeps whatever target Webflow put on the link.
        if (page) {
          els.link.removeAttribute('target');
          els.link.removeAttribute('rel');
        }
      }
    }

    function build(startIndex) {
      var options = optionsFor(mq.matches);

      options.initialSlide = startIndex || 0;
      options.on = { slideChange: sync };

      if (els.prev && els.next) {
        options.navigation = { prevEl: els.prev, nextEl: els.next };
      }

      swiper = new Swiper(container, options);
      sync();
      root.classList.add('is-ready');
    }

    // `effect` is not a responsive param, so crossing the breakpoint means a
    // full teardown. Hold the current slide so the rebuild is invisible.
    function rebuild() {
      var index = swiper ? swiper.realIndex : 0;

      if (swiper) {
        swiper.destroy(true, true);
        swiper = null;
      }

      build(index);
    }

    build(0);

    if (mq.addEventListener) {
      mq.addEventListener('change', rebuild);
    } else if (mq.addListener) {
      mq.addListener(rebuild);
    }
  }

  /* ------------------------------------------------------------------ *
   * Boot
   * ------------------------------------------------------------------ */

  function start() {
    if (typeof Swiper === 'undefined') {
      console.warn('[podcast_page_js] Swiper is not loaded — add the Swiper CDN <script> above this one.');
      return;
    }

    var roots = document.querySelectorAll('[data-pod="root"]');

    for (var i = 0; i < roots.length; i++) {
      setup(roots[i]);
    }

    console.log('[podcast_page_js] initialised ' + roots.length + ' slider(s)');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
