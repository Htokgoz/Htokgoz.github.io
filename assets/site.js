(function () {
  var menu = document.querySelector('.mobile-menu');
  var nav = document.querySelector('.nav');

  function closeMenu(returnFocus) {
    if (!menu || !nav || !nav.classList.contains('open')) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    if (returnFocus) menu.focus();
  }

  if (menu && nav) {
    menu.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    var navLinks = nav.querySelectorAll('.nav-links a');
    for (var n = 0; n < navLinks.length; n++) {
      navLinks[n].addEventListener('click', function () {
        closeMenu(false);
      });
    }

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target)) {
        closeMenu(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu(true);
      }
    });
  }

  // WAI-ARIA Tabs with Left/Right/Home/End keyboard support
  var tablist = document.querySelector('[role="tablist"]');
  var tabs = tablist ? Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]')) : [];

  function activateTab(tab, focusTab) {
    var id = tab.getAttribute('aria-controls') || tab.getAttribute('data-tab');
    for (var j = 0; j < tabs.length; j++) {
      var active = tabs[j] === tab;
      tabs[j].setAttribute('aria-selected', active ? 'true' : 'false');
      tabs[j].setAttribute('tabindex', active ? '0' : '-1');
    }
    var panels = document.querySelectorAll('.gallery-panel');
    for (var k = 0; k < panels.length; k++) {
      var match = panels[k].id === id;
      panels[k].classList.toggle('active', match);
      panels[k].hidden = !match;
    }
    if (focusTab) tab.focus();
  }

  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      activateTab(this, false);
    });
    tabs[i].addEventListener('keydown', function (e) {
      var idx = tabs.indexOf(this);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateTab(tabs[(idx + 1) % tabs.length], true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab(tabs[0], true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab(tabs[tabs.length - 1], true);
      }
    });
  }

  // Accessible Screenshot Lightbox (<dialog>)
  var lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    var lbBody = lightbox.querySelector('.lightbox-body');
    var lbTitle = lightbox.querySelector('.lightbox-title');
    var lbClose = lightbox.querySelector('.lightbox-close');
    var shotButtons = document.querySelectorAll('.shot-btn');

    for (var b = 0; b < shotButtons.length; b++) {
      shotButtons[b].addEventListener('click', function () {
        var img = this.querySelector('img');
        if (!img || !lbBody) return;
        var full = lbBody.querySelector('.lightbox-img');
        if (!full) {
          full = document.createElement('img');
          full.className = 'lightbox-img';
          lbBody.appendChild(full);
        }
        full.src = img.currentSrc || img.src;
        full.alt = img.alt;
        if (lbTitle) lbTitle.textContent = img.alt;
        lightbox.showModal();
      });
    }

    if (lbClose) {
      lbClose.addEventListener('click', function () {
        lightbox.close();
      });
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  // Bilingual Legal / Support Pages
  var languagePanels = document.querySelectorAll('[data-language]');
  if (languagePanels.length) {
    var params = new URLSearchParams(window.location.search);
    var requested = params.get('lang');
    var language =
      requested === 'en'
        ? 'en'
        : requested === 'tr'
          ? 'tr'
          : (navigator.language || 'tr').toLowerCase().indexOf('tr') === 0
            ? 'tr'
            : 'en';

    for (var p = 0; p < languagePanels.length; p++) {
      languagePanels[p].hidden = languagePanels[p].getAttribute('data-language') !== language;
    }

    document.documentElement.lang = language;

    if (menu) {
      menu.setAttribute('aria-label', language === 'en' ? 'Open menu' : 'Menüyü aç');
    }

    var skipLink = document.querySelector('.skip');
    if (skipLink) {
      skipLink.textContent = language === 'en' ? 'Skip to content' : 'İçeriğe atla';
    }

    var labels = {
      'privacy.html': { en: 'Privacy', tr: 'Gizlilik' },
      'terms.html': { en: 'Terms', tr: 'Koşullar' },
      'refund.html': { en: 'Refund Policy', tr: 'İade' },
      'support.html': { en: 'Support', tr: 'Destek' },
      'data-deletion.html': { en: 'Data Deletion', tr: 'Veri Silme' }
    };

    var allLinks = document.querySelectorAll('a[href]');
    for (var h = 0; h < allLinks.length; h++) {
      var link = allLinks[h];
      if (link.hasAttribute('data-language-switch')) continue;
      var rawHref = link.getAttribute('href') || '';
      if (rawHref.indexOf('http') === 0 || rawHref.indexOf('mailto:') === 0 || rawHref.indexOf('#') === 0) {
        continue;
      }
      var destination = rawHref.split('?')[0];
      if (destination === 'tr/' || destination === 'en/') {
        link.setAttribute('href', language + '/');
        if (!link.classList.contains('brand')) {
          link.textContent = language === 'en' ? 'Home' : 'Ana Sayfa';
        }
      } else if (destination === 'tr/activate/' || destination === 'en/activate/') {
        link.setAttribute('href', language + '/activate/');
        link.textContent = language === 'en' ? 'Activate' : 'Aktivasyon';
      } else if (labels[destination]) {
        if (link.closest('.site-header')) {
          link.textContent = labels[destination][language];
        }
        link.setAttribute('href', destination + '?lang=' + language);
      }
    }

    var heading = document.querySelector('[data-language="' + language + '"] h1');
    if (heading) {
      document.title = 'CozyTV+ — ' + heading.textContent;
    }

    var switches = document.querySelectorAll('[data-language-switch]');
    for (var s = 0; s < switches.length; s++) {
      var swLang = switches[s].getAttribute('data-language-switch');
      switches[s].href = window.location.pathname + '?lang=' + swLang;
      if (swLang === language) {
        switches[s].classList.add('active');
        switches[s].setAttribute('aria-current', 'page');
      } else {
        switches[s].classList.remove('active');
        switches[s].removeAttribute('aria-current');
      }
    }
  }
})();
