/* 뉴월드카고크레인 랜딩페이지 스크립트 */
(function () {
  'use strict';

  /* 헤더 그림자 */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 스크롤 등장 효과 */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* 연도 */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* 현장 사진 크게 보기 */
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbCap = document.getElementById('lightboxCap');
  var btnClose = lb ? lb.querySelector('.lb-close') : null;
  var btnPrev = lb ? lb.querySelector('.lb-prev') : null;
  var btnNext = lb ? lb.querySelector('.lb-next') : null;
  var current = 0;
  var lastFocus = null;

  function slides() {
    return items.map(function (el) {
      var img = el.querySelector('img');
      var cap = el.querySelector('.g-cap');
      return {
        src: el.getAttribute('data-full') || (img ? img.getAttribute('src') : ''),
        alt: img ? img.getAttribute('alt') : '',
        caption: cap ? cap.textContent : ''
      };
    });
  }

  function show(index) {
    var list = slides();
    if (!list.length) return;
    current = (index + list.length) % list.length;
    var item = list[current];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCap.textContent = item.caption;
  }

  function open(index) {
    if (!lb) return;
    lastFocus = document.activeElement;
    show(index);
    lb.hidden = false;
    document.body.classList.add('lb-open');
    if (btnClose) btnClose.focus();
  }

  function close() {
    if (!lb) return;
    lb.hidden = true;
    document.body.classList.remove('lb-open');
    lbImg.removeAttribute('src');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  items.forEach(function (el, i) {
    el.addEventListener('click', function () { open(i); });
  });

  if (lb) {
    if (btnClose) btnClose.addEventListener('click', close);
    if (btnPrev) btnPrev.addEventListener('click', function () { show(current - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { show(current + 1); });

    lb.addEventListener('click', function (e) {
      // 배경(어두운 영역) 클릭 시 닫기
      if (e.target === lb) close();
    });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
    });

    /* 좌우 스와이프 */
    var touchX = null;
    lb.addEventListener('touchstart', function (e) {
      touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) show(dx > 0 ? current - 1 : current + 1);
      touchX = null;
    }, { passive: true });
  }

  /* 부드러운 앵커 이동 (고정 헤더 보정) */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = (header ? header.offsetHeight : 0) + 8;
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      history.replaceState(null, '', id);
    });
  });
})();
