/* ==========================================================================
   Малик Газетдинов — сайт-портфолио
   Скрипты: контакты, меню, анимации, форма заявки, модальные окна
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     НАСТРОЙКИ САЙТА — ЗАМЕНИТЕ НА СВОИ ДАННЫЕ
     ------------------------------------------------------------------------ */
  var SITE_CONFIG = {
    // Ссылка на ваш Telegram (открывается при клике «Telegram»)
    telegram: 'https://t.me/@Malik987123',
    // Номер WhatsApp: только цифры, без «+» и пробелов
    whatsapp: '79870472410',
    // Ваш email
    email: 'malik.gazetdinot@gmail.com',
    // Название сайта — попадает в текст заявки
    siteName: 'it-programm.github.io',
    // Необязательно: URL обработчика формы (Formspree, Getform или свой backend).
    // Пример: 'https://formspree.io/f/xxxxxxxx'
    // Если оставить пустым — заявка откроется в окне с кнопками мессенджеров.
    formEndpoint: ''
  };

  /* ----------------------------- Утилиты ---------------------------------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var digits = String(SITE_CONFIG.whatsapp || '').replace(/\D/g, '');

  /* ---------------------- Контакты из конфигурации ------------------------ */
  var contactMap = {
    telegram: SITE_CONFIG.telegram,
    whatsapp: digits ? 'https://wa.me/' + digits : '#',
    email: 'mailto:' + SITE_CONFIG.email
  };
  $all('[data-contact]').forEach(function (el) {
    var url = contactMap[el.getAttribute('data-contact')];
    if (url) el.setAttribute('href', url);
  });

  /* ------------------------------ Год в подвале --------------------------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------- Хедер при прокрутке -------------------------- */
  var header = $('#header');
  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ------------------------------ Мобильное меню -------------------------- */
  var burger = $('#burger');
  var nav = $('#nav');
  var navBackdrop = $('#nav-backdrop');

  function openMenu() {
    document.body.classList.add('menu-open');
    if (burger) {
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Закрыть меню');
    }
  }
  function closeMenu() {
    document.body.classList.remove('menu-open');
    if (burger) {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
    }
  }
  if (burger) {
    burger.addEventListener('click', function () {
      if (document.body.classList.contains('menu-open')) closeMenu(); else openMenu();
    });
  }
  if (navBackdrop) navBackdrop.addEventListener('click', closeMenu);
  if (nav) {
    $all('a', nav).forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1040) closeMenu();
  });

  /* ------------------ Появление блоков при прокрутке ---------------------- */
  var revealEls = $all('[data-reveal]');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function finishReveal(el) {
    el.removeAttribute('data-reveal');
    el.classList.remove('is-visible');
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        obs.unobserve(el);
        var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
        window.setTimeout(function () { finishReveal(el); }, 1000 + delay * 1000);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(finishReveal);
  }

  /* ------------------- Подсветка активного пункта меню -------------------- */
  var navLinks = $all('.nav > a:not(.btn)');
  var spySections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    spySections.forEach(function (s) { spy.observe(s); });

    var heroSec = $('#top');
    if (heroSec) {
      var spyHero = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) { link.classList.remove('is-active'); });
          }
        });
      }, { rootMargin: '0px 0px -65% 0px' });
      spyHero.observe(heroSec);
    }
  }

  /* --------------------------- Мобильная кнопка CTA ----------------------- */
  var mobileCta = $('#mobile-cta');
  var contactSection = $('#contact');

  function updateMobileCta() {
    if (!mobileCta || !heroSecEl()) return;
    var heroBottom = heroSecEl().getBoundingClientRect().bottom;
    var pastHero = heroBottom < 90;
    var inContact = false;
    if (contactSection) {
      var r = contactSection.getBoundingClientRect();
      inContact = r.top < window.innerHeight * 0.92 && r.bottom > 0;
    }
    var modalOpen = document.body.classList.contains('modal-open');
    mobileCta.classList.toggle('is-visible', pastHero && !inContact && !modalOpen);
  }
  function heroSecEl() { return document.getElementById('top'); }
  window.addEventListener('scroll', updateMobileCta, { passive: true });
  window.addEventListener('resize', updateMobileCta);
  updateMobileCta();

  /* -------------------------- FAQ: один открытый -------------------------- */
  var faqItems = $all('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* -------- Кнопки «Обсудить сайт / приложение»: выбор в форме ----------- */
  $all('[data-task]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-task');
      var radio = $all('input[name="task"]').filter(function (r) { return r.value === val; })[0];
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  /* ------------------------- Модальные окна ------------------------------- */
  var lastFocused = null;

  function modalKeydown(e) {
    var modal = $('.modal:not([hidden])');
    if (!modal) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(modal);
      return;
    }
    if (e.key !== 'Tab') return;
    var focusables = $all('a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])', modal)
      .filter(function (el) { return el.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openModal(modal) {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', modalKeydown);
    var closeBtn = $('.modal__close', modal);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    updateMobileCta();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    document.removeEventListener('keydown', modalKeydown);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
    updateMobileCta();
  }

  $all('.modal').forEach(function (modal) {
    $all('[data-close-modal]', modal).forEach(function (el) {
      el.addEventListener('click', function () { closeModal(modal); });
    });
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) closeMenu();
  });

  /* ---------------------- Политика конфиденциальности --------------------- */
  var privacyModal = $('#privacy-modal');
  $all('[data-open-privacy]').forEach(function (btn) {
    btn.addEventListener('click', function () { openModal(privacyModal); });
  });

  /* --------------------------- Форма заявки ------------------------------- */
  var form = $('#lead-form');
  var formStatus = $('#form-status');
  var leadModal = $('#lead-modal');
  var leadText = $('#lead-modal-text');
  var leadHint = $('#lead-modal-hint');
  var sendTelegram = $('#send-telegram');
  var sendWhatsapp = $('#send-whatsapp');
  var sendEmail = $('#send-email');
  var copyLead = $('#copy-lead');

  function fieldWrap(name) { return form ? $('[data-field="' + name + '"]', form) : null; }
  function setError(name, show) {
    var wrap = fieldWrap(name);
    if (wrap) wrap.classList.toggle('has-error', !!show);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) { return false; }
  }

  function buildMessage(data) {
    var lines = [
      'Здравствуйте, Малик!',
      '',
      'Меня зовут ' + data.name + '.',
      'Задача: ' + data.task + '.',
      'Контакт для ответа: ' + data.contact + '.'
    ];
    if (data.about) {
      lines.push('', 'О проекте: ' + data.about);
    }
    lines.push('', 'Заявка с сайта ' + SITE_CONFIG.siteName + '.');
    return lines.join('\n');
  }

  function openLeadModal(message, taskLabel) {
    if (!leadModal) return;
    leadText.textContent = message;
    if (sendWhatsapp) sendWhatsapp.setAttribute('href', 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message));
    if (sendEmail) sendEmail.setAttribute('href', 'mailto:' + SITE_CONFIG.email + '?subject=' + encodeURIComponent('Заявка с сайта: ' + (taskLabel || 'проект')) + '&body=' + encodeURIComponent(message));
    if (sendTelegram) sendTelegram.setAttribute('href', SITE_CONFIG.telegram);
    if (leadHint) leadHint.textContent = '';
    openModal(leadModal);
  }

  if (form) {
    ['input', 'change'].forEach(function (evt) {
      form.addEventListener(evt, function (e) {
        var wrap = e.target.closest ? e.target.closest('.field') : null;
        if (wrap) wrap.classList.remove('has-error');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameEl = $('#f-name');
      var contactEl = $('#f-contact');
      var aboutEl = $('#f-about');
      var taskEl = $('input[name="task"]:checked', form);

      var name = nameEl ? nameEl.value.trim() : '';
      var contact = contactEl ? contactEl.value.trim() : '';
      var about = aboutEl ? aboutEl.value.trim() : '';
      var task = taskEl ? taskEl.value : '';

      var ok = true;
      var firstInvalid = null;

      if (name.length < 2) { setError('name', true); ok = false; firstInvalid = firstInvalid || nameEl; } else { setError('name', false); }
      if (!task) { setError('task', true); ok = false; firstInvalid = firstInvalid || (taskEl || $('input[name="task"]', form)); } else { setError('task', false); }
      if (contact.length < 3) { setError('contact', true); ok = false; firstInvalid = firstInvalid || contactEl; } else { setError('contact', false); }

      if (formStatus) formStatus.textContent = '';
      if (!ok) {
        if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus({ preventScroll: false });
        return;
      }

      var data = { name: name, contact: contact, task: task, about: about };
      var message = buildMessage(data);

      if (SITE_CONFIG.formEndpoint) {
        submitToEndpoint(data, message);
      } else {
        openLeadModal(message, task);
      }
    });
  }

  function submitToEndpoint(data, message) {
    var btn = form ? $('button[type="submit"]', form) : null;
    var original = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Отправляю…'; }

    fetch(SITE_CONFIG.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        contact: data.contact,
        task: data.task,
        about: data.about,
        message: message,
        _subject: 'Новая заявка с сайта — ' + data.name
      })
    }).then(function (res) {
      if (!res.ok) throw new Error('Request failed');
      form.reset();
      if (formStatus) formStatus.textContent = 'Спасибо! Заявка отправлена — отвечу вам в ближайшее время, обычно в течение 24 часов.';
    }).catch(function () {
      openLeadModal(message, data.task);
    }).then(function () {
      if (btn) { btn.disabled = false; btn.innerHTML = original; }
    });
  }

  if (sendTelegram) {
    sendTelegram.addEventListener('click', function () {
      var text = leadText ? leadText.textContent : '';
      copyText(text).then(function (ok) {
        if (!leadHint) return;
        leadHint.textContent = ok
          ? 'Текст заявки скопирован. Вставьте его в открывшийся чат Telegram (Ctrl / ⌘ + V).'
          : 'Открываю Telegram… Если текст не вставился — вернитесь и нажмите «Скопировать текст».';
      });
    });
  }

  if (copyLead) {
    copyLead.addEventListener('click', function () {
      var text = leadText ? leadText.textContent : '';
      copyText(text).then(function (ok) {
        if (!leadHint) return;
        leadHint.textContent = ok
          ? 'Готово! Текст заявки скопирован — вставьте его в любой мессенджер.'
          : 'Не удалось скопировать автоматически. Выделите текст выше и скопируйте вручную.';
      });
    });
  }

})();
