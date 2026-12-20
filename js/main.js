/* АЛИАС ВИП – скриптове на сайта (без външни библиотеки) */
(function () {
  'use strict';

  var PAGE_SIZE = 12;

  /* ---------- Година във футъра ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Хедър при скрол ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобилно меню ---------- */
  var nav = document.getElementById('main-nav');
  var toggle = document.querySelector('.nav-toggle');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Затвори менюто' : 'Отвори менюто');
  }
  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('is-open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 920) setMenu(false);
  });

  /* ---------- Активен линк в менюто ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav ul a'));
  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var section = document.querySelector(a.getAttribute('href'));
      if (section) sectionObserver.observe(section);
    });
  }

  /* ---------- Плавна поява при скрол ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Галерия: филтри и „Покажи още“ ---------- */
  var gallery = document.getElementById('gallery');
  var items = Array.prototype.slice.call(gallery.querySelectorAll('.g-item'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var moreBtn = document.getElementById('show-more');
  var moreWrap = moreBtn.parentElement;
  var currentFilter = 'all';
  var shown = PAGE_SIZE;

  function matching() {
    return items.filter(function (item) {
      return currentFilter === 'all' || item.dataset.cat === currentFilter;
    });
  }

  function renderGallery() {
    var list = matching();
    items.forEach(function (item) { item.hidden = true; });
    list.forEach(function (item, i) { item.hidden = i >= shown; });
    moreWrap.hidden = list.length <= shown;
  }

  function setFilter(filter) {
    currentFilter = filter;
    shown = PAGE_SIZE;
    chips.forEach(function (chip) {
      var active = chip.dataset.filter === filter;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    renderGallery();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { setFilter(chip.dataset.filter); });
  });

  moreBtn.addEventListener('click', function () {
    var firstNew = matching()[shown];
    shown += PAGE_SIZE;
    renderGallery();
    if (firstNew) {
      var link = firstNew.querySelector('a');
      if (link) link.focus({ preventScroll: true });
    }
  });

  // Линковете „Вижте снимки“ от услугите филтрират галерията
  document.querySelectorAll('.service-link[data-filter]').forEach(function (link) {
    link.addEventListener('click', function () { setFilter(link.dataset.filter); });
  });

  renderGallery();

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('.lb-img');
  var lbCap = lb.querySelector('.lb-caption');
  var lbPrev = lb.querySelector('.lb-prev');
  var lbNext = lb.querySelector('.lb-next');
  var lbClose = lb.querySelector('.lb-close');
  var lbList = [];
  var lbIndex = 0;
  var lastFocus = null;

  function showSlide(i) {
    lbIndex = (i + lbList.length) % lbList.length;
    var item = lbList[lbIndex];
    var link = item.querySelector('a');
    var img = item.querySelector('img');
    var cap = item.querySelector('figcaption');
    lbImg.src = link.getAttribute('href');
    lbImg.width = Number(link.dataset.w) || 1600;
    lbImg.height = Number(link.dataset.h) || 1200;
    lbImg.alt = img.alt;
    lbCap.textContent = (cap ? cap.textContent : '') + '  ·  ' + (lbIndex + 1) + ' / ' + lbList.length;

    // предварително зареждане на съседните снимки
    [lbIndex + 1, lbIndex - 1].forEach(function (n) {
      var next = lbList[(n + lbList.length) % lbList.length];
      if (next) { var pre = new Image(); pre.src = next.querySelector('a').getAttribute('href'); }
    });
  }

  function openLightbox(item) {
    lbList = matching();
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    showSlide(lbList.indexOf(item));
    lbClose.focus();
  }

  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  gallery.addEventListener('click', function (e) {
    var link = e.target.closest('.g-item a');
    if (!link) return;
    e.preventDefault();
    openLightbox(link.closest('.g-item'));
  });

  lbPrev.addEventListener('click', function () { showSlide(lbIndex - 1); });
  lbNext.addEventListener('click', function () { showSlide(lbIndex + 1); });
  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-figure')) closeLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') showSlide(lbIndex - 1);
    else if (e.key === 'ArrowRight') showSlide(lbIndex + 1);
    else if (e.key === 'Tab') {
      // задържане на фокуса в прозореца
      var focusable = [lbClose, lbPrev, lbNext];
      var idx = focusable.indexOf(document.activeElement);
      e.preventDefault();
      var nextIdx = e.shiftKey ? (idx <= 0 ? focusable.length - 1 : idx - 1) : (idx + 1) % focusable.length;
      focusable[nextIdx].focus();
    }
  });

  // плъзгане с пръст на телефон
  var touchX = null;
  lb.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showSlide(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Форма за запитване (Viber / WhatsApp) ---------- */
  var PHONE_INTL = '359899005008';               // 0899 005 008 в международен формат
  var form = document.getElementById('contact-form');
  var formError = document.getElementById('form-error');
  var formStatus = document.getElementById('form-status');
  var channel = 'whatsapp';

  // кой бутон е натиснат (за браузъри без event.submitter)
  form.querySelectorAll('[data-channel]').forEach(function (btn) {
    btn.addEventListener('click', function () { channel = btn.dataset.channel; });
  });

  function buildMessage(f) {
    var lines = [
      'Здравейте! Запитване от сайта aliasvip.com',
      '',
      'Име: ' + f.elements.name.value.trim(),
      'Телефон: ' + f.elements.phone.value.trim(),
      'Интересувам се от: ' + f.elements.service.value
    ];
    var msg = f.elements.message.value.trim();
    if (msg) lines.push('', msg);
    return lines.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {});
    }
    // резервен вариант за стари браузъри
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) { /* няма какво да направим */ }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  function showStatus(html) {
    formStatus.innerHTML = html;
    formStatus.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.submitter && e.submitter.dataset.channel) channel = e.submitter.dataset.channel;

    var name = form.elements.name;
    var phone = form.elements.phone;
    var missing = [name, phone].filter(function (f) { return !f.value.trim(); });
    [name, phone].forEach(function (f) { f.setAttribute('aria-invalid', String(missing.indexOf(f) !== -1)); });
    if (missing.length) {
      formError.hidden = false;
      formStatus.hidden = true;
      missing[0].focus();
      return;
    }
    formError.hidden = true;

    var text = buildMessage(form);
    var call = '<a href="tel:+' + PHONE_INTL + '">0899 005 008</a>';

    if (channel === 'viber') {
      // Viber не поддържа официално попълнен текст за обикновен номер,
      // затова копираме съобщението, за да може да се постави в чата.
      copyText(text);
      window.location.href = 'viber://chat?number=%2B' + PHONE_INTL + '&draft=' + encodeURIComponent(text);
      showStatus('Отваряме Viber… Съобщението е <strong>копирано</strong> – ако не се появи в чата, задръжте в полето за писане и изберете „Постави“. ' +
        'Ако Viber не се отвори, обадете се на ' + call + '.');
    } else {
      window.open('https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      showStatus('Отваряме WhatsApp с готово съобщение – остава само да натиснете „Изпрати“. ' +
        'Ако WhatsApp не се отвори, обадете се на ' + call + '.');
    }
  });

  [form.elements.name, form.elements.phone].forEach(function (f) {
    f.addEventListener('input', function () {
      if (f.value.trim()) f.removeAttribute('aria-invalid');
    });
  });
})();
