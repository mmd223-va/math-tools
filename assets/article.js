/* Theme sync for article pages: reads the same preference the tools save. */
(function () {
  'use strict';
  var KEY = 'mathToolsPrefsV1', prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function apply() {
    document.body.classList.toggle('dark', !!prefs.dark);
    var b = document.getElementById('arTheme'); if (b) b.textContent = prefs.dark ? '\u2600\uFE0F \u062D\u0627\u0644\u062A \u0631\u0648\u0634\u0646' : '\uD83C\uDF19 \u062D\u0627\u0644\u062A \u062A\u06CC\u0631\u0647';
  }
  apply();
  var btn = document.getElementById('arTheme');
  if (btn) btn.addEventListener('click', function () {
    prefs.dark = !prefs.dark; apply();
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  });
})();
