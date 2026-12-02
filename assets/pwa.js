/* Offline support and "install app" button. */
(function () {
  'use strict';
  var okHost = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && okHost) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  if (document.body.getAttribute('data-tool') !== 'home') return;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var deferred = null, btn = null, note = null;
  function isEn() { return document.documentElement.lang === 'en'; }
  function label() { return '\uD83D\uDCF2 ' + (isEn() ? 'Install on your phone' : '\u0646\u0635\u0628 \u0631\u0648\u06CC \u06AF\u0648\u0634\u06CC'); }
  function make() {
    if (btn) return;
    var foot = document.querySelector('.home-footer'); if (!foot) return;
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'installApp'; btn.className = 'install-btn'; btn.textContent = label();
    note = document.createElement('span'); note.className = 'install-note'; note.setAttribute('role', 'status');
    foot.parentNode.insertBefore(btn, foot); foot.parentNode.insertBefore(note, foot);
    btn.addEventListener('click', function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
      } else {
        note.textContent = isEn() ? 'In Safari tap the Share button, then "Add to Home Screen".' : '\u062F\u0631 Safari \u062F\u06A9\u0645\u0647\u0654 \u0627\u0634\u062A\u0631\u0627\u06A9\u200C\u06AF\u0630\u0627\u0631\u06CC \u0631\u0627 \u0628\u0632\u0646 \u0648 \u00AB\u0627\u0641\u0632\u0648\u062F\u0646 \u0628\u0647 \u0635\u0641\u062D\u0647\u0654 \u0627\u0635\u0644\u06CC\u00BB (Add to Home Screen) \u0631\u0627 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646.';
      }
    });
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; make(); btn.hidden = false; });
  window.addEventListener('appinstalled', function () { if (btn) btn.hidden = true; });
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (ios) make();
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'languageToggle') setTimeout(function () { if (btn) btn.textContent = label(); if (note) note.textContent = ''; }, 100); });
})();
