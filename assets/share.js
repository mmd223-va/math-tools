/* Copy-answer and share-link buttons for every tool.
   A share link stores only the values of the tool's own fields in the address (?s=...).
   On load the values are validated, written with .value (never as HTML) and the tool is run once. */
(function () {
  'use strict';
  var CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
  var ID_OK = /^[A-Za-z][A-Za-z0-9_-]{0,40}$/;
  var MAX_LEN = 500, MAX_FIELDS = 40, MAX_URL = 3000;
  function isEn() { return document.documentElement.lang === 'en'; }
  function t(fa, en) { return isEn() ? en : fa; }
  function activePage() { return document.querySelector('main .page.active:not(#home)'); }
  var RES_SEL = '.result, [id$="Result"], [id$="-result"]';
  function actionButtons(pg) {
    return Array.prototype.filter.call(pg.querySelectorAll('button.action-button'), function (b) { return !b.closest(RES_SEL); });
  }

  var lastBtn = -1;
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button.action-button') : null, pg = activePage();
    if (b && pg && pg.contains(b)) lastBtn = actionButtons(pg).indexOf(b);
  }, true);

  function collect(pg) {
    var st = {};
    pg.querySelectorAll('input, textarea, select').forEach(function (el) {
      var id = el.id;
      if (!id || !ID_OK.test(id)) return;
      var ty = (el.type || '').toLowerCase();
      if (ty === 'button' || ty === 'submit' || ty === 'file' || ty === 'password' || ty === 'hidden') return;
      if (ty === 'checkbox' || ty === 'radio') { if (el.checked) st[id] = 1; return; }
      var v = el.value;
      if (v === '') return;
      st[id] = String(v).slice(0, MAX_LEN).replace(CTRL, '');
    });
    return st;
  }
  function buildUrl() {
    var pg = activePage(); if (!pg) return null;
    var payload = { v: collect(pg) };
    if (lastBtn >= 0) payload.b = lastBtn;
    var s = encodeURIComponent(JSON.stringify(payload));
    var url = location.origin + location.pathname + '?s=' + s;
    return url.length > MAX_URL ? null : url;
  }

  function parseShared() {
    var q;
    try { q = new URLSearchParams(location.search).get('s'); } catch (e) { return null; }
    if (!q || q.length > MAX_URL) return null;
    var o; try { o = JSON.parse(q); } catch (e) { return null; }
    if (!o || typeof o !== 'object' || !o.v || typeof o.v !== 'object' || Array.isArray(o.v)) return null;
    var clean = {}, n = 0;
    Object.keys(o.v).forEach(function (k) {
      if (n >= MAX_FIELDS || !ID_OK.test(k)) return;
      var v = o.v[k];
      if (typeof v === 'string') { clean[k] = v.slice(0, MAX_LEN).replace(CTRL, ''); n++; }
      else if (v === 1) { clean[k] = 1; n++; }
    });
    var b = (typeof o.b === 'number' && o.b >= 0 && o.b < 20) ? Math.floor(o.b) : -1;
    return { v: clean, b: b };
  }
  function fire(el, name) { try { el.dispatchEvent(new Event(name, { bubbles: true })); } catch (e) {} }
  function restore(pg, data) {
    var ids = Object.keys(data.v);
    function pass(selectsOnly) {
      ids.forEach(function (id) {
        var el = pg.querySelector('#' + id); if (!el) return;
        var v = data.v[id], tag = el.tagName;
        if (tag === 'SELECT') {
          if (!selectsOnly || typeof v !== 'string') return;
          var ok = Array.prototype.some.call(el.options, function (o) { return o.value === v; });
          if (ok) { el.value = v; fire(el, 'change'); }
        } else if (!selectsOnly) {
          if (el.type === 'checkbox' || el.type === 'radio') { el.checked = (v === 1); fire(el, 'change'); }
          else if (typeof v === 'string') { el.value = v; fire(el, 'input'); }
        }
      });
    }
    pass(true); pass(true); pass(false);
    var btns = actionButtons(pg), btn = btns[data.b] || btns[0];
    if (!btn) btn = pg.querySelector('.calc-equals');
    if (btn) btn.click();
  }

  /* ---- the buttons ---- */
  var bar = null, toastTimer = null;
  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('div');
    bar.className = 'share-bar'; bar.hidden = true;
    bar.innerHTML = '<button type="button" class="share-btn" data-act="copy"></button><button type="button" class="share-btn" data-act="link"></button><span class="share-toast" role="status" aria-live="polite"></span>';
    bar.addEventListener('click', onBar);
    return bar;
  }
  function labels() {
    var b = ensureBar();
    b.querySelector('[data-act="copy"]').textContent = '\u29C9 ' + t('کپی جواب', 'Copy answer');
    b.querySelector('[data-act="link"]').textContent = '\uD83D\uDD17 ' + t('لینک اشتراک', 'Share link');
  }
  function resultEls(pg) {
    return Array.prototype.filter.call(pg.querySelectorAll(RES_SEL), function (r) {
      return !r.hidden && r.textContent.replace(/\s+/g, '') !== '' && !r.closest('.share-bar');
    });
  }
  function toast(msg) {
    var el = ensureBar().querySelector('.share-toast'); el.textContent = msg;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.textContent = ''; }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove(); ok ? res() : rej();
    });
  }
  function plainText(r) {
    // text of a result without the labels of buttons inside it (e.g. a tool's own copy button)
    var c = r.cloneNode(true);
    c.querySelectorAll('button').forEach(function (b) { b.remove(); });
    c.hidden = false; c.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px;white-space:pre-line';
    document.body.appendChild(c);
    var txt = c.innerText; c.remove();
    return txt.replace(/[\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function answerText(pg) { return resultEls(pg).map(plainText).join('\n\n'); }
  function onBar(e) {
    var btn = e.target.closest ? e.target.closest('[data-act]') : null, pg = activePage();
    if (!btn || !pg) return;
    if (btn.getAttribute('data-act') === 'copy') {
      copyText(answerText(pg)).then(function () { toast(t('جواب کپی شد.', 'Answer copied.')); }, function () { toast(t('کپی نشد.', 'Could not copy.')); });
    } else {
      var url = buildUrl();
      if (!url) { toast(t('ورودی برای لینک خیلی بزرگ است.', 'The input is too large for a link.')); return; }
      var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (mobile && navigator.share) {
        navigator.share({ title: document.title, url: url }).catch(function () {});
      } else {
        copyText(url).then(function () { toast(t('لینک کپی شد.', 'Link copied.')); }, function () { toast(t('کپی نشد.', 'Could not copy.')); });
      }
    }
  }
  var pending = null;
  function update() {
    pending = null;
    var pg = activePage(); if (!pg) return;
    var rs = resultEls(pg), b = ensureBar();
    if (!rs.length) { b.hidden = true; return; }
    var last = rs[rs.length - 1];
    if (b.previousElementSibling !== last) last.parentNode.insertBefore(b, last.nextSibling);
    labels(); b.hidden = false;
    var nativeCopy = rs.some(function (r) { return !!r.querySelector('button'); });
    b.querySelector('[data-act="copy"]').hidden = nativeCopy;
  }
  function schedule() { if (!pending) pending = setTimeout(update, 60); }

  var main = document.querySelector('main');
  if (main) new MutationObserver(schedule).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'languageToggle') setTimeout(function () { labels(); schedule(); }, 100); });

  window.mathToolsShare = { url: buildUrl, text: function () { var pg = activePage(); return pg ? answerText(pg) : ''; } };

  var shared = parseShared();
  if (shared) setTimeout(function () { var pg = activePage(); if (pg) restore(pg, shared); }, 150);
})();
