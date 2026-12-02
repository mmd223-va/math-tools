/* Extra tools: quadratic equation solver and number-base converter.
   They reuse the markup and classes of the site's existing "extra" tools. */
(function () {
  'use strict';
  function isEn() { return document.documentElement.lang === 'en'; }
  function t(fa, en) { return isEn() ? en : fa; }
  function fmt(n) {
    var out;
    if (!isFinite(n)) out = String(n);
    else if (Number.isInteger(n)) out = String(n);
    else out = String(parseFloat(n.toFixed(6)));
    return out.replace('-', '\u2212');
  }
  function sgn(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function latinDigits(s) {
    return s.replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
            .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
  }
  function record(tool, detail, result) {
    try {
      var k = 'mathToolsHistoryV1', h = JSON.parse(localStorage.getItem(k) || '[]');
      h.unshift({ tool: tool, detail: detail, result: result, time: new Date().toLocaleString('fa-IR') });
      localStorage.setItem(k, JSON.stringify(h.slice(0, 50)));
    } catch (e) {}
  }

  function runQuadratic() {
    var sa = val('exA'), sb = val('exB'), sc = val('exC');
    if (!sa || !sb || !sc) return { text: t('هر سه مقدار را وارد کن.', 'Enter all three values.') };
    var a = Number(sa), b = Number(sb), c = Number(sc);
    if (![a, b, c].every(isFinite)) return { text: t('مقدارهای معتبر وارد کن.', 'Enter valid numbers.') };
    if (a === 0) return { text: t('ضریب x² نباید صفر باشد؛ با a = 0 معادله درجه اول است.', 'The x² coefficient cannot be zero; with a = 0 the equation is linear.') };
    var d = b * b - 4 * a * c;
    if (Math.abs(d) < 1e-12) d = 0;
    var sep = t('، ', ', ');
    var steps = ['Δ = b² − 4ac = ' + sgn(b) + '² − 4 × ' + sgn(a) + ' × ' + sgn(c) + ' = ' + fmt(d)];
    var answer;
    if (d > 0) {
      var r = Math.sqrt(d), x1 = (-b + r) / (2 * a), x2 = (-b - r) / (2 * a);
      steps.push(t('Δ > 0، پس دو ریشهٔ حقیقی متمایز داریم.', 'Δ > 0, so there are two distinct real roots.'));
      steps.push('x = (−b ± √Δ) ÷ 2a = (' + fmt(-b) + ' ± ' + fmt(r) + ') ÷ ' + fmt(2 * a));
      answer = 'x₁ = ' + fmt(x1) + sep + 'x₂ = ' + fmt(x2);
    } else if (d === 0) {
      var x0 = -b / (2 * a);
      steps.push(t('Δ = 0، پس یک ریشهٔ مضاعف داریم.', 'Δ = 0, so there is one repeated root.'));
      steps.push('x = −b ÷ 2a = ' + fmt(-b) + ' ÷ ' + fmt(2 * a) + ' = ' + fmt(x0));
      answer = 'x = ' + fmt(x0);
    } else {
      var re = -b / (2 * a), im = Math.sqrt(-d) / (2 * Math.abs(a));
      steps.push(t('Δ < 0، پس ریشهٔ حقیقی نداریم.', 'Δ < 0, so there are no real roots.'));
      steps.push(t('در اعداد مختلط: x = ', 'In complex numbers: x = ') + fmt(re) + ' ± ' + fmt(im) + 'i');
      answer = t('ریشهٔ حقیقی ندارد', 'No real roots');
    }
    var detail = fmt(a) + 'x² + ' + fmt(b) + 'x + ' + fmt(c) + ' = 0';
    return {
      text: t('جواب: ', 'Answer: ') + answer + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n'),
      detail: detail, result: answer, graph: { mode: 'quad', a: a, b: b, c: c }
    };
  }

  function conv(v, radix) { return (v < 0n ? '-' : '') + (v < 0n ? -v : v).toString(radix).toUpperCase(); }

  function runBase() {
    var raw = latinDigits(val('exA')).replace(/\s+/g, '');
    var base = Number(val('exB') || 10);
    if (!raw) return { text: t('یک عدد وارد کن.', 'Enter a number.') };
    var neg = raw.charAt(0) === '-';
    var up = (neg ? raw.slice(1) : raw).toUpperCase();
    if (!up) return { text: t('یک عدد وارد کن.', 'Enter a number.') };
    var digits = '0123456789ABCDEF', v = 0n, B = BigInt(base), ds = [];
    for (var i = 0; i < up.length; i++) {
      var d = digits.indexOf(up.charAt(i));
      if (d < 0 || d >= base) {
        return { text: t('این عدد در مبنای ' + base + ' معتبر نیست.', 'This is not a valid base-' + base + ' number.') };
      }
      ds.push(d);
      v = v * B + BigInt(d);
    }
    if (neg) v = -v;
    var out = [
      t('مبنای ۲ (دودویی): ', 'Base 2 (binary): ') + conv(v, 2),
      t('مبنای ۸ (هشت‌هشتی): ', 'Base 8 (octal): ') + conv(v, 8),
      t('مبنای ۱۰ (دهدهی): ', 'Base 10 (decimal): ') + conv(v, 10),
      t('مبنای ۱۶ (شانزدهی): ', 'Base 16 (hexadecimal): ') + conv(v, 16)
    ];
    var steps = [];
    var abs = v < 0n ? -v : v;
    if (base !== 10 && ds.length <= 20) {
      var terms = ds.map(function (dv, idx) { return dv + '×' + base + '^' + (ds.length - 1 - idx); });
      steps.push(terms.join(' + ') + ' = ' + abs.toString(10));
    }
    if (base === 10 && abs > 0n && abs <= 1000000n) {
      var n = abs, bits = [];
      while (n > 0n && bits.length < 40) {
        var q = n / 2n, r = n % 2n;
        steps.push(n + ' ÷ 2 = ' + q + ' ' + t('باقی‌مانده', 'remainder') + ' ' + r);
        bits.unshift(String(r));
        n = q;
      }
      steps.push(t('باقی‌مانده‌ها را از پایین به بالا بخوان: ', 'Read the remainders from bottom to top: ') + bits.join(''));
    }
    var text = out.join('\n');
    if (steps.length) text += '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n');
    return { text: text, detail: raw + ' (' + t('مبنای ', 'base ') + base + ')', result: conv(v, 10) };
  }


  /* ====================== more tools ====================== */
  var PAIRS = [];                      // [persian, english] for static strings of the pages below
  window.__extraMap = window.__extraMap || {};   // exact Persian -> English, read first by the site-wide translator
  function S(fa, en_) { PAIRS.push([fa, en_]); window.__extraMap[fa] = en_; return fa; }
  function T(fa) { return isEn() && window.__extraMap[fa] ? window.__extraMap[fa] : fa; }
  function num(id) { var s = val(id); if (s === '' || s === '-' || s === '.' || s === '-.') return NaN; return Number(s); }
  function isInt(x) { return Number.isInteger(x); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a; }
  function numField(id, label, ph) {
    return '<label>' + label + '</label><input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" data-digits="number" placeholder="' + ph + '">';
  }
  function need(ids, msg) { for (var i = 0; i < ids.length; i++) if (isNaN(num(ids[i]))) return { text: msg }; return null; }
  var MISSING = function () { return t('همهٔ مقدارها را به‌صورت عدد وارد کن.', 'Enter every value as a number.'); };

  /* ----- line through two points ----- */
  function term(c, v, first) {
    if (c === 0) return '';
    var mag = (Math.abs(c) === 1 && v) ? '' : fmt(Math.abs(c));
    if (first) return (c < 0 ? '\u2212' : '') + mag + v;
    return ' ' + (c < 0 ? '\u2212' : '+') + ' ' + mag + v;
  }
  function generalForm(A, B, C) {
    if ([A, B, C].every(isInt)) {
      var g = gcd(A, gcd(B, C)) || 1; A /= g; B /= g; C /= g;
      if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
    }
    var out = '', first = true, parts = [[A, 'x'], [B, 'y'], [C, '']];
    parts.forEach(function (p) { var s = term(p[0], p[1], first); if (s) { out += s; first = false; } });
    return (out || '0') + ' = 0';
  }
  function runLine() {
    var bad = need(['lx1', 'ly1', 'lx2', 'ly2'], MISSING()); if (bad) return bad;
    var x1 = num('lx1'), y1 = num('ly1'), x2 = num('lx2'), y2 = num('ly2');
    if (x1 === x2 && y1 === y2) return { text: t('دو نقطه باید متفاوت باشند.', 'The two points must be different.') };
    var dx = x2 - x1, dy = y2 - y1, lines = [], eq, slopeTxt, interY, interX;
    var A = dy, B = x1 - x2, C = x2 * y1 - x1 * y2;
    if (dx === 0) {
      eq = 'x = ' + fmt(x1); slopeTxt = t('تعریف نشده (خط قائم)', 'undefined (vertical line)');
      interY = x1 === 0 ? t('خط روی محور y است', 'the line is the y-axis') : t('ندارد', 'none');
      interX = fmt(x1);
    } else {
      var m = dy / dx, b = y1 - m * x1;
      var mm = m === 1 ? 'x' : m === -1 ? '\u2212x' : fmt(m) + 'x';
      eq = m === 0 ? 'y = ' + fmt(b) : 'y = ' + mm + (b === 0 ? '' : (b > 0 ? ' + ' + fmt(b) : ' \u2212 ' + fmt(-b)));
      slopeTxt = fmt(m);
      interY = fmt(b);
      interX = m === 0 ? (b === 0 ? t('خط روی محور x است', 'the line is the x-axis') : t('ندارد', 'none')) : fmt(-b / m);
      lines.push('m = (y₂ − y₁) ÷ (x₂ − x₁) = (' + fmt(y2) + ' − ' + sgn(y1) + ') ÷ (' + fmt(x2) + ' − ' + sgn(x1) + ') = ' + fmt(m));
      lines.push('b = y₁ − m × x₁ = ' + fmt(y1) + ' − ' + sgn(m) + ' × ' + sgn(x1) + ' = ' + fmt(b));
    }
    var dist = Math.sqrt(dx * dx + dy * dy);
    var head = t('معادلهٔ خط: ', 'Line equation: ') + eq;
    var body = [
      t('شیب: ', 'Slope: ') + slopeTxt,
      t('فرم کلی: ', 'General form: ') + (dx === 0 ? generalForm(1, 0, -x1) : generalForm(A, B, C)),
      t('عرض از مبدأ (برخورد با محور y): ', 'y-intercept: ') + interY,
      t('طول از مبدأ (برخورد با محور x): ', 'x-intercept: ') + interX,
      t('نقطهٔ وسط: ', 'Midpoint: ') + '(' + fmt((x1 + x2) / 2) + ', ' + fmt((y1 + y2) / 2) + ')',
      t('فاصلهٔ دو نقطه: ', 'Distance between the points: ') + fmt(dist)
    ];
    var text = head + '\n' + body.join('\n');
    if (lines.length) text += '\n' + t('مراحل حل:', 'Steps:') + '\n' + lines.join('\n');
    return { text: text, detail: '(' + fmt(x1) + ', ' + fmt(y1) + ') ' + t('و', 'and') + ' (' + fmt(x2) + ', ' + fmt(y2) + ')', result: eq,
             graph: dx === 0 ? null : { mode: 'line', a: dy / dx, b: y1 - dy / dx * x1 } };
  }

  /* ----- simplify a fraction ----- */
  function runSimplify() {
    var bad = need(['sn', 'sd'], MISSING()); if (bad) return bad;
    var n = num('sn'), d = num('sd');
    if (!isInt(n) || !isInt(d)) return { text: t('صورت و مخرج باید عدد صحیح باشند.', 'Numerator and denominator must be whole numbers.') };
    if (d === 0) return { text: t('مخرج نمی‌تواند صفر باشد.', 'The denominator cannot be zero.') };
    var sign = (n < 0) !== (d < 0) ? -1 : 1, an = Math.abs(n), ad = Math.abs(d), g = gcd(an, ad) || 1;
    var sn = an / g, sd = ad / g, shown = (sign < 0 && sn !== 0 ? '\u2212' : '') + sn + (sd === 1 ? '' : '/' + sd);
    var lines = [t('ب.م.م(', 'GCD(') + an + t('، ', ', ') + ad + ') = ' + g,
                 an + ' ÷ ' + g + ' = ' + sn + ' ، ' + ad + ' ÷ ' + g + ' = ' + sd];
    var value = sign * sn / sd, out = [t('کسر ساده‌شده: ', 'Simplified fraction: ') + shown];
    if (g === 1) out.push(t('این کسر از قبل ساده است.', 'This fraction is already in lowest terms.'));
    if (sd !== 1 && sn > sd) {
      var whole = Math.floor(sn / sd), rest = sn % sd;
      out.push(t('عدد مخلوط: ', 'Mixed number: ') + (sign < 0 ? '\u2212' : '') + whole + ' ' + (rest ? rest + '/' + sd : ''));
    }
    out.push(t('مقدار اعشاری: ', 'Decimal: ') + fmt(value));
    out.push(t('درصد: ', 'Percent: ') + fmt(value * 100) + '%');
    return { text: out.join('\n') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + lines.join('\n'),
             detail: n + '/' + d, result: shown };
  }

  /* ----- combinatorics ----- */
  function fact(n) { var r = 1n; for (var i = 2n; i <= n; i++) r *= i; return r; }
  function big(x) {
    var s = x.toString();
    if (s.length <= 40) return s;
    return s.charAt(0) + '.' + s.slice(1, 6) + '×10^' + (s.length - 1) + ' (' + s.length + ' ' + t('رقم', 'digits') + ')';
  }
  function runComb() {
    var nRaw = val('cn'), rRaw = val('cr');
    var n = nRaw === '' ? NaN : Number(nRaw);
    if (isNaN(n) || !isInt(n) || n < 0) return { text: t('n را به‌صورت عدد صحیح نامنفی وارد کن.', 'Enter n as a non-negative whole number.') };
    if (n > 1000) return { text: t('n نباید از ۱۰۰۰ بیشتر باشد.', 'n must not exceed 1000.') };
    var N = BigInt(n), out = [n + '! = ' + big(fact(N))], steps = [];
    if (n <= 20) steps.push(n + '! = ' + (n === 0 ? '1' : Array.from({ length: n }, function (_, i) { return i + 1; }).join(' × ')) + ' = ' + fact(N));
    var result = n + '! = ' + big(fact(N));
    if (rRaw !== '') {
      var r = Number(rRaw);
      if (isNaN(r) || !isInt(r) || r < 0) return { text: t('r را به‌صورت عدد صحیح نامنفی وارد کن.', 'Enter r as a non-negative whole number.') };
      if (r > n) return { text: t('r نباید از n بزرگ‌تر باشد.', 'r must not be greater than n.') };
      var R = BigInt(r), P = fact(N) / fact(N - R), C = P / fact(R);
      out.push('P(' + n + ', ' + r + ') = ' + big(P));
      out.push('C(' + n + ', ' + r + ') = ' + big(C));
      if (n <= 20) {
        steps.push('P(' + n + ', ' + r + ') = ' + n + '! ÷ ' + (n - r) + '! = ' + fact(N) + ' ÷ ' + fact(N - R) + ' = ' + P);
        steps.push('C(' + n + ', ' + r + ') = ' + n + '! ÷ (' + r + '! × ' + (n - r) + '!) = ' + fact(N) + ' ÷ (' + fact(R) + ' × ' + fact(N - R) + ') = ' + C);
      }
      result = 'C(' + n + ', ' + r + ') = ' + big(C);
    }
    var text = out.join('\n');
    if (steps.length) text += '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n');
    return { text: text, detail: 'n = ' + n + (rRaw !== '' ? ', r = ' + rRaw : ''), result: result };
  }

  /* ----- rule of three ----- */
  function runRatio() {
    var bad = need(['ra', 'rb', 'rc'], MISSING()); if (bad) return bad;
    var a = num('ra'), b = num('rb'), c = num('rc'), inverse = val('rk') === 'inverse';
    var x, formula;
    if (inverse) {
      if (c === 0) return { text: t('در تناسب معکوس مقدار c نباید صفر باشد.', 'In inverse proportion c must not be zero.') };
      x = (a * b) / c; formula = 'x = (a × b) ÷ c = (' + fmt(a) + ' × ' + fmt(b) + ') ÷ ' + fmt(c);
    } else {
      if (a === 0) return { text: t('در تناسب مستقیم مقدار a نباید صفر باشد.', 'In direct proportion a must not be zero.') };
      x = (b * c) / a; formula = 'x = (b × c) ÷ a = (' + fmt(b) + ' × ' + fmt(c) + ') ÷ ' + fmt(a);
    }
    return { text: t('جواب: x = ', 'Answer: x = ') + fmt(x) + '\n' + t('مراحل حل:', 'Steps:') + '\n' + formula + ' = ' + fmt(x),
             detail: (inverse ? t('معکوس', 'inverse') : t('مستقیم', 'direct')) + ': ' + fmt(a) + ', ' + fmt(b) + ', ' + fmt(c), result: 'x = ' + fmt(x) };
  }

  /* ----- two equations, two unknowns (Cramer) ----- */
  function exact(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1; n /= g; d /= g;
    var shown = d === 1 ? String(n) : n + '/' + d;
    return d === 1 ? fmt(n) : shown.replace('-', '\u2212') + ' (' + fmt(n / d) + ')';
  }
  function runSystem() {
    var ids = ['a1', 'b1', 'c1', 'a2', 'b2', 'c2'].map(function (k) { return 'sy' + k; });
    var bad = need(ids, MISSING()); if (bad) return bad;
    var v = ids.map(num), a1 = v[0], b1 = v[1], c1 = v[2], a2 = v[3], b2 = v[4], c2 = v[5];
    var D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
    var detail = fmt(a1) + 'x + ' + fmt(b1) + 'y = ' + fmt(c1) + ' ; ' + fmt(a2) + 'x + ' + fmt(b2) + 'y = ' + fmt(c2);
    var steps = 'D = a₁b₂ − a₂b₁ = ' + fmt(D) + '\nDₓ = c₁b₂ − c₂b₁ = ' + fmt(Dx) + '\nDᵧ = a₁c₂ − a₂c₁ = ' + fmt(Dy);
    var hdr = t('مراحل حل:', 'Steps:') + '\n';
    var rowBad = function (a, b, c) { return a === 0 && b === 0 && c !== 0; };
    if (rowBad(a1, b1, c1) || rowBad(a2, b2, c2)) {
      var m0 = t('دستگاه جواب ندارد.', 'The system has no solution.');
      return { text: m0, detail: detail, result: m0 };
    }
    if (D !== 0) {
      var ints = v.every(isInt);
      var xs = ints ? exact(Dx, D) : fmt(Dx / D), ys = ints ? exact(Dy, D) : fmt(Dy / D);
      var ans = 'x = ' + xs + t('، ', ', ') + 'y = ' + ys;
      return { text: t('جواب: ', 'Answer: ') + ans + '\n' + hdr + steps + '\nx = Dₓ ÷ D ، y = Dᵧ ÷ D', detail: detail, result: ans };
    }
    var inf = (Dx === 0 && Dy === 0);
    var msg = inf ? t('دستگاه بی‌شمار جواب دارد (دو معادله یک خط‌اند).', 'The system has infinitely many solutions (both equations describe the same line).')
                  : t('دستگاه جواب ندارد (دو خط موازی‌اند).', 'The system has no solution (the lines are parallel).');
    return { text: msg + '\n' + hdr + steps, detail: detail, result: msg };
  }

  /* ----- area and perimeter ----- */
  var SHAPES = {
    square:        { fa: S('مربع', 'Square'), f: [['a', S('طول ضلع', 'Side length')]] },
    rectangle:     { fa: S('مستطیل', 'Rectangle'), f: [['a', S('طول', 'Length')], ['b', S('عرض', 'Width')]] },
    circle:        { fa: S('دایره', 'Circle'), f: [['r', S('شعاع', 'Radius')]] },
    triangle:      { fa: S('مثلث (قاعده و ارتفاع)', 'Triangle (base and height)'), f: [['b', S('قاعده', 'Base')], ['h', S('ارتفاع', 'Height')]] },
    triangle3:     { fa: S('مثلث (سه ضلع)', 'Triangle (three sides)'), f: [['a', S('ضلع اول', 'First side')], ['b', S('ضلع دوم', 'Second side')], ['c', S('ضلع سوم', 'Third side')]] },
    parallelogram: { fa: S('متوازی‌الاضلاع', 'Parallelogram'), f: [['a', S('قاعده', 'Base')], ['b', S('ضلع کناری', 'Side')], ['h', S('ارتفاع', 'Height')]] },
    rhombus:       { fa: S('لوزی', 'Rhombus'), f: [['d1', S('قطر اول', 'First diagonal')], ['d2', S('قطر دوم', 'Second diagonal')]] },
    trapezoid:     { fa: S('ذوزنقه', 'Trapezoid'), f: [['a', S('قاعدهٔ بزرگ', 'Long base')], ['b', S('قاعدهٔ کوچک', 'Short base')], ['h', S('ارتفاع', 'Height')], ['c', S('ساق اول', 'First leg')], ['d', S('ساق دوم', 'Second leg')]] }
  };
  function shapeFields(kind) {
    var sh = SHAPES[kind], html = '';
    sh.f.forEach(function (p) { html += numField('g_' + p[0], p[1], t('مثلاً 5', 'e.g. 5')); });
    return html;
  }
  S('مثلاً 5', 'e.g. 5');
  function runGeometry() {
    var kind = val('exShape') || 'square', sh = SHAPES[kind], g = {};
    for (var i = 0; i < sh.f.length; i++) {
      var k = sh.f[i][0], x = num('g_' + k);
      if (isNaN(x) || x <= 0) return { text: t('همهٔ اندازه‌ها را به‌صورت عدد مثبت وارد کن.', 'Enter every measurement as a positive number.') };
      g[k] = x;
    }
    var area, per, form = '', pf = '', note = '';
    switch (kind) {
      case 'square': area = g.a * g.a; per = 4 * g.a; form = 'a² = ' + fmt(g.a) + '²'; pf = '4a = 4 × ' + fmt(g.a); break;
      case 'rectangle': area = g.a * g.b; per = 2 * (g.a + g.b); form = 'a × b = ' + fmt(g.a) + ' × ' + fmt(g.b); pf = '2(a + b) = 2 × (' + fmt(g.a) + ' + ' + fmt(g.b) + ')'; break;
      case 'circle': area = Math.PI * g.r * g.r; per = 2 * Math.PI * g.r; form = 'π × r² = π × ' + fmt(g.r) + '²'; pf = '2 × π × r = 2 × π × ' + fmt(g.r); break;
      case 'triangle': area = g.b * g.h / 2; form = '(b × h) ÷ 2 = (' + fmt(g.b) + ' × ' + fmt(g.h) + ') ÷ 2'; note = t('برای محاسبهٔ محیط، «مثلث (سه ضلع)» را انتخاب کن.', 'For the perimeter choose "Triangle (three sides)".'); break;
      case 'triangle3':
        if (g.a + g.b <= g.c || g.a + g.c <= g.b || g.b + g.c <= g.a) return { text: t('با این سه ضلع مثلث ساخته نمی‌شود (مجموع هر دو ضلع باید از ضلع سوم بزرگ‌تر باشد).', 'These three sides cannot form a triangle (any two sides must add up to more than the third).') };
        var s = (g.a + g.b + g.c) / 2; area = Math.sqrt(s * (s - g.a) * (s - g.b) * (s - g.c)); per = g.a + g.b + g.c;
        form = '√(s(s − a)(s − b)(s − c)) ، s = (a + b + c) ÷ 2 = ' + fmt(s); pf = 'a + b + c'; break;
      case 'parallelogram': area = g.a * g.h; per = 2 * (g.a + g.b); form = 'a × h = ' + fmt(g.a) + ' × ' + fmt(g.h); pf = '2(a + b) = 2 × (' + fmt(g.a) + ' + ' + fmt(g.b) + ')'; break;
      case 'rhombus':
        var side = Math.sqrt(Math.pow(g.d1 / 2, 2) + Math.pow(g.d2 / 2, 2)); area = g.d1 * g.d2 / 2; per = 4 * side;
        form = '(d₁ × d₂) ÷ 2 = (' + fmt(g.d1) + ' × ' + fmt(g.d2) + ') ÷ 2'; pf = t('۴ × ضلع = ۴ × ', '4 × side = 4 × ') + fmt(side) + t(' (ضلع = √((d₁÷2)² + (d₂÷2)²))', ' (side = √((d₁÷2)² + (d₂÷2)²))'); break;
      case 'trapezoid': area = (g.a + g.b) * g.h / 2; per = g.a + g.b + g.c + g.d; form = '((a + b) × h) ÷ 2 = ((' + fmt(g.a) + ' + ' + fmt(g.b) + ') × ' + fmt(g.h) + ') ÷ 2'; pf = 'a + b + c + d'; break;
    }
    var lines = [t('مساحت: ', 'Area: ') + fmt(area)];
    if (per !== undefined) lines.push(t('محیط: ', 'Perimeter: ') + fmt(per));
    var steps = [t('مساحت:', 'Area:'), form];
    if (pf) steps.push(t('محیط:', 'Perimeter:'), pf);
    if (note) steps.push(note);
    return { text: lines.join('\n') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n'),
             detail: (isEn() ? sh.fa : sh.fa), result: t('مساحت ', 'Area ') + fmt(area) };
  }
  function mountGeometry(page) {
    var holder = page.querySelector('#exShapeFields'), sel = page.querySelector('#exShape');
    function render() {
      holder.innerHTML = shapeFields(sel.value);
      translateStatic(holder);
      holder.querySelectorAll('input').forEach(function (i) { i.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); page.querySelector('#extraRun').click(); } }); });
    }
    sel.addEventListener('change', function () { render(); page.querySelector('#extraResult').hidden = true; });
    render();
  }


  /* ====================== batch 1: GPA, unit converter, statistics ====================== */
  function cleanNum(x) { return x.replace(/٫/g, '.').replace(/٬/g, ''); }
  function areaField(id, label, ph) {
    return '<label>' + label + '</label><textarea id="' + id + '" rows="7" data-digits="text" spellcheck="false" placeholder="' + ph + '"></textarea>';
  }
  function areaText(id) { var el = document.getElementById(id); return el ? latinDigits(cleanNum(el.value)) : ''; }

  /* ----- GPA: weighted average ----- */
  function runGpa() {
    var scale = Number(val('gp_scale') || 20);
    var lines = areaText('gp_text').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) return { text: t('نمره‌ها را وارد کن؛ هر خط یک درس.', 'Enter the grades, one course per line.') };
    var sumW = 0, sumGW = 0, terms = [];
    for (var i = 0; i < lines.length; i++) {
      var parts = lines[i].split(/[\s,،;×*]+/).filter(Boolean), g = Number(parts[0]), w = parts.length > 1 ? Number(parts[1]) : 1, n = i + 1;
      if (parts.length > 2 || isNaN(g) || isNaN(w)) return { text: t('خط ' + n + ' درست نیست؛ هر خط باید «نمره» یا «نمره و واحد» باشد.', 'Line ' + n + ' is not valid; each line must be "grade" or "grade and credits".') };
      if (g < 0 || g > scale) return { text: t('نمرهٔ خط ' + n + ' باید بین ۰ و ' + scale + ' باشد.', 'The grade on line ' + n + ' must be between 0 and ' + scale + '.') };
      if (w <= 0) return { text: t('واحد (ضریب) خط ' + n + ' باید بزرگ‌تر از صفر باشد.', 'The credits (weight) on line ' + n + ' must be greater than zero.') };
      sumW += w; sumGW += g * w; terms.push(fmt(g) + '×' + fmt(w));
    }
    var gpa = sumGW / sumW, shown = gpa.toFixed(2);
    var calc = (terms.length <= 12 ? terms.join(' + ') : t('همهٔ ', 'all ') + terms.length + t(' درس', ' courses')) + ' = ' + fmt(sumGW);
    var text = t('معدل: ', 'GPA: ') + shown + (scale === 20 ? '' : ' / ' + scale) + '\n' +
      t('تعداد درس‌ها: ', 'Courses: ') + lines.length + '\n' +
      t('مجموع واحدها (ضریب‌ها): ', 'Total credits (weights): ') + fmt(sumW) + '\n' +
      t('مراحل حل:', 'Steps:') + '\n' + calc + '\n' + t('معدل = مجموع (نمره × واحد) ÷ مجموع واحدها = ', 'GPA = sum(grade × credits) ÷ total credits = ') + fmt(sumGW) + ' ÷ ' + fmt(sumW) + ' = ' + shown;
    return { text: text, detail: lines.length + t(' درس', ' courses'), result: t('معدل ', 'GPA ') + shown };
  }

  /* ----- unit converter ----- */
  function U(id, fa, en_, f) { S(fa, en_); return { id: id, fa: fa, en: en_, f: f }; }
  var UNITS = {
    length: { fa: S('طول', 'Length'), u: [U('mm', 'میلی‌متر', 'Millimeter', 0.001), U('cm', 'سانتی‌متر', 'Centimeter', 0.01), U('m', 'متر', 'Meter', 1), U('km', 'کیلومتر', 'Kilometer', 1000), U('in', 'اینچ', 'Inch', 0.0254), U('ft', 'فوت', 'Foot', 0.3048), U('yd', 'یارد', 'Yard', 0.9144), U('mi', 'مایل', 'Mile', 1609.344)] },
    mass: { fa: S('وزن', 'Weight'), u: [U('mg', 'میلی‌گرم', 'Milligram', 0.000001), U('g', 'گرم', 'Gram', 0.001), U('kg', 'کیلوگرم', 'Kilogram', 1), U('t', 'تن', 'Tonne', 1000), U('lb', 'پوند', 'Pound', 0.45359237), U('oz', 'اونس', 'Ounce', 0.028349523125), U('mes', 'مثقال', 'Mesghal', 0.0046875), U('seer', 'سیر', 'Seer', 0.075)] },
    temp: { fa: S('دما', 'Temperature'), u: [U('c', 'سلسیوس', 'Celsius', 0), U('f', 'فارنهایت', 'Fahrenheit', 0), U('k', 'کلوین', 'Kelvin', 0)] },
    area: { fa: S('مساحت', 'Area'), u: [U('cm2', 'سانتی‌متر مربع', 'Square centimeter', 0.0001), U('m2', 'متر مربع', 'Square meter', 1), U('ha', 'هکتار', 'Hectare', 10000), U('km2', 'کیلومتر مربع', 'Square kilometer', 1000000), U('in2', 'اینچ مربع', 'Square inch', 0.00064516), U('ft2', 'فوت مربع', 'Square foot', 0.09290304), U('ac', 'اکر', 'Acre', 4046.8564224)] },
    volume: { fa: S('حجم', 'Volume'), u: [U('ml', 'میلی‌لیتر', 'Milliliter', 0.001), U('l', 'لیتر', 'Liter', 1), U('m3', 'متر مکعب', 'Cubic meter', 1000), U('gal', 'گالن (آمریکا)', 'Gallon (US)', 3.785411784)] },
    speed: { fa: S('سرعت', 'Speed'), u: [U('ms', 'متر بر ثانیه', 'Meter per second', 1), U('kmh', 'کیلومتر بر ساعت', 'Kilometer per hour', 1 / 3.6), U('mph', 'مایل بر ساعت', 'Mile per hour', 0.44704), U('kn', 'گره', 'Knot', 1852 / 3600)] },
    time: { fa: S('زمان', 'Time'), u: [U('s', 'ثانیه', 'Second', 1), U('min', 'دقیقه', 'Minute', 60), U('h', 'ساعت', 'Hour', 3600), U('d', 'روز', 'Day', 86400), U('wk', 'هفته', 'Week', 604800)] }
  };
  function uname(u) { return isEn() ? u.en : u.fa; }
  function fmtU(n) {
    if (n === 0) return '0';
    var a = Math.abs(n);
    if (a >= 1e9 || a < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e').replace('-', '\u2212');
    return String(parseFloat(n.toPrecision(10))).replace('-', '\u2212');
  }
  function convertUnit(cat, from, to, x) {
    if (cat === 'temp') {
      var c = from === 'c' ? x : from === 'f' ? (x - 32) * 5 / 9 : x - 273.15;
      return to === 'c' ? c : to === 'f' ? c * 9 / 5 + 32 : c + 273.15;
    }
    var list = UNITS[cat].u, a = list.filter(function (u) { return u.id === from; })[0], b = list.filter(function (u) { return u.id === to; })[0];
    return x * a.f / b.f;
  }
  function runUnits() {
    var cat = val('uc') || 'length', list = UNITS[cat].u, x = num('uv');
    if (isNaN(x)) return { text: t('مقدار را به‌صورت عدد وارد کن.', 'Enter the value as a number.') };
    var from = val('uf'), to = val('ut');
    if (cat === 'temp') {
      var cel = convertUnit('temp', from, 'c', x);
      if (cel < -273.15) return { text: t('این دما از صفر مطلق کمتر است.', 'This temperature is below absolute zero.') };
    }
    var fu = list.filter(function (u) { return u.id === from; })[0], tu = list.filter(function (u) { return u.id === to; })[0], y = convertUnit(cat, from, to, x);
    var main = fmtU(x) + ' ' + uname(fu) + ' = ' + fmtU(y) + ' ' + uname(tu);
    var all = list.map(function (u) { return fmtU(convertUnit(cat, from, u.id, x)) + ' ' + uname(u); });
    return { text: main + '\n' + t('همهٔ واحدها:', 'All units:') + '\n' + all.join('\n'), detail: fmtU(x) + ' ' + uname(fu), result: main };
  }
  function mountUnits(page) {
    var cat = page.querySelector('#uc'), f = page.querySelector('#uf'), to = page.querySelector('#ut');
    function fill() {
      var list = UNITS[cat.value].u, opts = list.map(function (u) { return '<option value="' + u.id + '">' + u.fa + '</option>'; }).join('');
      f.innerHTML = opts; to.innerHTML = opts;
      f.value = list[0].id; to.value = list[1].id;
      translateStatic(f); translateStatic(to);
    }
    cat.addEventListener('change', function () { fill(); page.querySelector('#extraResult').hidden = true; });
    fill();
  }

  /* ----- statistics ----- */
  function runStats() {
    var parts = areaText('st_text').split(/[\s,،;]+/).filter(Boolean);
    if (!parts.length) return { text: t('عددها را وارد کن.', 'Enter the numbers.') };
    var xs = parts.map(Number);
    if (xs.some(isNaN)) return { text: t('همهٔ مقدارها باید عدد باشند.', 'Every value must be a number.') };
    if (xs.length > 5000) return { text: t('حداکثر ۵۰۰۰ عدد پذیرفته می‌شود.', 'At most 5000 numbers are accepted.') };
    var n = xs.length, sum = xs.reduce(function (a, b) { return a + b; }, 0), mean = sum / n;
    var sorted = xs.slice().sort(function (a, b) { return a - b; });
    var median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    var freq = {}, maxF = 0;
    xs.forEach(function (x) { freq[x] = (freq[x] || 0) + 1; if (freq[x] > maxF) maxF = freq[x]; });
    var modes = maxF > 1 ? Object.keys(freq).filter(function (k) { return freq[k] === maxF; }).map(Number).sort(function (a, b) { return a - b; }) : [];
    var ss = xs.reduce(function (a, x) { return a + (x - mean) * (x - mean); }, 0);
    var popVar = ss / n, lines = [
      t('تعداد: ', 'Count: ') + n,
      t('مجموع: ', 'Sum: ') + fmt(sum),
      t('میانگین: ', 'Mean: ') + fmt(mean),
      t('میانه: ', 'Median: ') + fmt(median),
      t('مد: ', 'Mode: ') + (modes.length ? modes.map(fmt).join(t('، ', ', ')) : t('ندارد', 'none')),
      t('کمترین: ', 'Minimum: ') + fmt(sorted[0]) + t('   بیشترین: ', '   Maximum: ') + fmt(sorted[n - 1]),
      t('دامنهٔ تغییرات: ', 'Range: ') + fmt(sorted[n - 1] - sorted[0]),
      t('واریانس جامعه: ', 'Population variance: ') + fmt(popVar) + t('   انحراف معیار جامعه: ', '   population standard deviation: ') + fmt(Math.sqrt(popVar))
    ];
    var steps = [t('میانگین = مجموع ÷ تعداد = ', 'Mean = sum ÷ count = ') + fmt(sum) + ' ÷ ' + n + ' = ' + fmt(mean),
                 'Σ(x − ' + t('میانگین', 'mean') + ')² = ' + fmt(ss),
                 t('واریانس جامعه = ', 'Population variance = ') + fmt(ss) + ' ÷ ' + n + ' = ' + fmt(popVar)];
    if (n > 1) {
      var sv = ss / (n - 1);
      lines.push(t('واریانس نمونه: ', 'Sample variance: ') + fmt(sv) + t('   انحراف معیار نمونه: ', '   sample standard deviation: ') + fmt(Math.sqrt(sv)));
      steps.push(t('واریانس نمونه = ', 'Sample variance = ') + fmt(ss) + ' ÷ ' + (n - 1) + ' = ' + fmt(sv));
    }
    return { text: lines.join('\n') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n') + '\n' + t('انحراف معیار = جذر واریانس', 'Standard deviation = square root of the variance'),
             detail: n + t(' عدد', ' numbers'), result: t('میانگین ', 'Mean ') + fmt(mean) };
  }

  /* translate the static strings of the pages above while the English UI is on */
  function translateStatic(root) {
    if (!isEn()) return;
    var map = {}; PAIRS.forEach(function (p) { map[p[0]] = p[1]; });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, nodes = [];
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (node) { var k = node.nodeValue.trim(); if (map[k]) node.nodeValue = node.nodeValue.replace(k, map[k]); });
    root.querySelectorAll('[placeholder]').forEach(function (e) { var k = e.getAttribute('placeholder'); if (map[k]) e.setAttribute('placeholder', map[k]); });
  }
  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'languageToggle') setTimeout(function () { var p = document.getElementById('extraToolPage'); if (p) translateStatic(p); }, 60);
  });


  /* ====================== batch 2: volume, trigonometry, matrix, sequences, number words, grapher ====================== */

  /* ----- safe expression parser (no eval): + - * / ^, x, pi, e, sin cos tan asin acos atan sqrt abs ln log exp floor ceil ----- */
  var FN1 = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt,
              abs: Math.abs, ln: Math.log, log: function (v) { return Math.log(v) / Math.LN10; }, exp: Math.exp, floor: Math.floor, ceil: Math.ceil };
  var NAMES = ['asin', 'acos', 'atan', 'sqrt', 'floor', 'ceil', 'sin', 'cos', 'tan', 'abs', 'log', 'exp', 'ln', 'pi', 'x', 'e'];
  function parseExpr(src) {
    var s = latinDigits(String(src)).replace(/[\u066B]/g, '.').replace(/\u00D7/g, '*').replace(/\u00F7/g, '/').replace(/[\u2212\u2013]/g, '-')
      .replace(/\u03C0/g, 'pi').replace(/\u221A/g, 'sqrt').replace(/\s+/g, '').toLowerCase();
    if (!s) throw new Error('empty');
    if (s.length > 200 || !/^[0-9a-z+\-*\/^().]*$/.test(s)) throw new Error('chars');
    var toks = [], i = 0, m;
    while (i < s.length) {
      var rest = s.slice(i), c = s.charAt(i);
      if ((m = /^(\d+\.?\d*|\.\d+)/.exec(rest))) { toks.push({ n: parseFloat(m[1]) }); i += m[1].length; }
      else if (/[a-z]/.test(c)) {
        var nm = null;
        for (var k = 0; k < NAMES.length; k++) if (rest.indexOf(NAMES[k]) === 0) { nm = NAMES[k]; break; }
        if (!nm) throw new Error('name');
        toks.push({ id: nm }); i += nm.length;
      }
      else if ('+-*/^'.indexOf(c) >= 0) { toks.push({ op: c }); i++; }
      else if (c === '(' || c === ')') { toks.push({ p: c }); i++; }
      else throw new Error('char');
    }
    var pos = 0;
    function peek() { return toks[pos]; }
    function startsOperand(p) { return p.n !== undefined || p.id !== undefined || p.p === '('; }
    function bin(o, l, r) {
      return function (x) {
        var a = l(x), b = r(x);
        return o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : o === '/' ? a / b : Math.pow(a, b);
      };
    }
    function parseSum() {
      var l = parseTerm(), p;
      while ((p = peek()) && (p.op === '+' || p.op === '-')) { pos++; l = bin(p.op, l, parseTerm()); }
      return l;
    }
    function parseTerm() {
      var l = parseUnary(), p;
      for (;;) {
        p = peek();
        if (p && (p.op === '*' || p.op === '/')) { pos++; l = bin(p.op, l, parseUnary()); }
        else if (p && startsOperand(p)) { l = bin('*', l, parsePower()); }
        else break;
      }
      return l;
    }
    function parseUnary() {
      var p = peek();
      if (p && p.op === '-') { pos++; var u = parseUnary(); return function (x) { return -u(x); }; }
      if (p && p.op === '+') { pos++; return parseUnary(); }
      return parsePower();
    }
    function parsePower() {
      var base = parsePrimary(), p = peek();
      if (p && p.op === '^') { pos++; return bin('^', base, parseUnary()); }
      return base;
    }
    function parsePrimary() {
      var p = toks[pos++];
      if (!p) throw new Error('end');
      if (p.n !== undefined) { var nv = p.n; return function () { return nv; }; }
      if (p.p === '(') {
        var inner = parseSum(), q = toks[pos++];
        if (!q || q.p !== ')') throw new Error('paren');
        return inner;
      }
      if (p.id === 'x') return function (x) { return x; };
      if (p.id === 'pi') return function () { return Math.PI; };
      if (p.id === 'e') return function () { return Math.E; };
      if (FN1[p.id]) {
        var o = toks[pos++];
        if (!o || o.p !== '(') throw new Error('fn');
        var arg = parseSum(), cl = toks[pos++];
        if (!cl || cl.p !== ')') throw new Error('paren');
        var f = FN1[p.id];
        return function (x) { return f(arg(x)); };
      }
      throw new Error('token');
    }
    var fn = parseSum();
    if (pos < toks.length) throw new Error('extra');
    return fn;
  }
  function cleanZero(x) { return Math.abs(x) < 1e-12 ? 0 : x; }

  /* ----- volume of solids ----- */
  var VSHAPES = {
    sphere:   { fa: S('کره', 'Sphere'), f: [['r', S('شعاع', 'Radius')]] },
    cylinder: { fa: S('استوانه', 'Cylinder'), f: [['r', S('شعاع قاعده', 'Base radius')], ['h', S('ارتفاع', 'Height')]] },
    cone:     { fa: S('مخروط', 'Cone'), f: [['r', S('شعاع قاعده', 'Base radius')], ['h', S('ارتفاع', 'Height')]] },
    cube:     { fa: S('مکعب', 'Cube'), f: [['a', S('طول ضلع', 'Side length')]] },
    cuboid:   { fa: S('مکعب مستطیل', 'Cuboid'), f: [['a', S('طول', 'Length')], ['b', S('عرض', 'Width')], ['h', S('ارتفاع', 'Height')]] },
    prism:    { fa: S('منشور (مساحت قاعده و ارتفاع)', 'Prism (base area and height)'), f: [['A', S('مساحت قاعده', 'Base area')], ['h', S('ارتفاع', 'Height')]] },
    pyramid:  { fa: S('هرم (مساحت قاعده و ارتفاع)', 'Pyramid (base area and height)'), f: [['A', S('مساحت قاعده', 'Base area')], ['h', S('ارتفاع', 'Height')]] }
  };
  function vFields(kind) {
    var html = '';
    VSHAPES[kind].f.forEach(function (p) { html += numField('v_' + p[0], p[1], t('مثلاً 5', 'e.g. 5')); });
    return html;
  }
  function runVolume() {
    var kind = val('vShape') || 'sphere', sh = VSHAPES[kind], g = {};
    for (var i = 0; i < sh.f.length; i++) {
      var k = sh.f[i][0], x = num('v_' + k);
      if (isNaN(x) || x <= 0) return { text: t('همهٔ اندازه‌ها را به‌صورت عدد مثبت وارد کن.', 'Enter every measurement as a positive number.') };
      g[k] = x;
    }
    var P = Math.PI, vol, sur = null, steps = [], lat = null;
    switch (kind) {
      case 'sphere':
        vol = 4 / 3 * P * Math.pow(g.r, 3); sur = 4 * P * g.r * g.r;
        steps.push('V = (4/3) × π × r³ = (4/3) × π × ' + fmt(g.r) + '³ = ' + fmt(vol));
        steps.push(t('مساحت سطح = ', 'Surface area = ') + '4 × π × r² = 4 × π × ' + fmt(g.r) + '² = ' + fmt(sur));
        break;
      case 'cylinder':
        vol = P * g.r * g.r * g.h; lat = 2 * P * g.r * g.h; sur = 2 * P * g.r * (g.r + g.h);
        steps.push('V = π × r² × h = π × ' + fmt(g.r) + '² × ' + fmt(g.h) + ' = ' + fmt(vol));
        steps.push(t('مساحت جانبی = ', 'Lateral area = ') + '2 × π × r × h = ' + fmt(lat));
        steps.push(t('مساحت کل = ', 'Total area = ') + '2 × π × r × (r + h) = ' + fmt(sur));
        break;
      case 'cone':
        var sl = Math.sqrt(g.r * g.r + g.h * g.h);
        vol = P * g.r * g.r * g.h / 3; lat = P * g.r * sl; sur = P * g.r * (g.r + sl);
        steps.push('V = (1/3) × π × r² × h = (1/3) × π × ' + fmt(g.r) + '² × ' + fmt(g.h) + ' = ' + fmt(vol));
        steps.push(t('مولد (خط‌میل) = ', 'Slant height = ') + '√(r² + h²) = ' + fmt(sl));
        steps.push(t('مساحت جانبی = ', 'Lateral area = ') + 'π × r × l = ' + fmt(lat));
        steps.push(t('مساحت کل = ', 'Total area = ') + 'π × r × (r + l) = ' + fmt(sur));
        break;
      case 'cube':
        vol = Math.pow(g.a, 3); sur = 6 * g.a * g.a;
        steps.push('V = a³ = ' + fmt(g.a) + '³ = ' + fmt(vol));
        steps.push(t('مساحت کل = ', 'Total area = ') + '6 × a² = ' + fmt(sur));
        break;
      case 'cuboid':
        vol = g.a * g.b * g.h; sur = 2 * (g.a * g.b + g.b * g.h + g.a * g.h);
        steps.push('V = a × b × h = ' + fmt(g.a) + ' × ' + fmt(g.b) + ' × ' + fmt(g.h) + ' = ' + fmt(vol));
        steps.push(t('مساحت کل = ', 'Total area = ') + '2 × (ab + bh + ah) = ' + fmt(sur));
        break;
      case 'prism':
        vol = g.A * g.h;
        steps.push('V = ' + t('مساحت قاعده × ارتفاع', 'base area × height') + ' = ' + fmt(g.A) + ' × ' + fmt(g.h) + ' = ' + fmt(vol));
        break;
      case 'pyramid':
        vol = g.A * g.h / 3;
        steps.push('V = (1/3) × ' + t('مساحت قاعده × ارتفاع', 'base area × height') + ' = (1/3) × ' + fmt(g.A) + ' × ' + fmt(g.h) + ' = ' + fmt(vol));
        break;
    }
    var head = t('حجم ', 'Volume of ') + T(sh.fa) + ': ' + fmt(vol);
    var text = head + (sur !== null ? '\n' + t('مساحت کل سطح: ', 'Total surface area: ') + fmt(sur) : '') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n');
    return { text: text, detail: sh.fa + ' (' + sh.f.map(function (p) { return p[0] + ' = ' + fmt(g[p[0]]); }).join(', ') + ')', result: t('حجم ', 'Volume ') + fmt(vol) };
  }
  function mountVolume(page) {
    var holder = page.querySelector('#vFields'), sel = page.querySelector('#vShape');
    function render() {
      holder.innerHTML = vFields(sel.value);
      translateStatic(holder);
      holder.querySelectorAll('input').forEach(function (i) { i.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); page.querySelector('#extraRun').click(); } }); });
    }
    sel.addEventListener('change', function () { render(); page.querySelector('#extraResult').hidden = true; });
    render();
  }

  /* ----- trigonometry ----- */
  var TRIG_REF = { // exact values for reference angles 0, 30, 45, 60, 90 (degrees): sin, cos, tan, cot, sec, csc
    0:  ['0', '1', '0', null, '1', null],
    30: ['1/2', '\u221A3/2', '\u221A3/3', '\u221A3', '2\u221A3/3', '2'],
    45: ['\u221A2/2', '\u221A2/2', '1', '1', '\u221A2', '\u221A2'],
    60: ['\u221A3/2', '1/2', '\u221A3', '\u221A3/3', '2', '2\u221A3/3'],
    90: ['1', '0', null, '0', null, '1']
  };
  function gcdInt(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a; }
  function radLabel(deg) {
    if (deg === 0) return '0';
    var g = gcdInt(Math.round(deg), 180), n = Math.round(deg) / g, d = 180 / g;
    var sign = n < 0 ? '\u2212' : '', an = Math.abs(n);
    return sign + (an === 1 ? '' : an) + '\u03C0' + (d === 1 ? '' : '/' + d);
  }
  function runTrig() {
    var unit = val('tg_unit') || 'deg', raw = val('tg_x');
    if (!raw) return { text: t('زاویه را وارد کن.', 'Enter an angle.') };
    var v;
    try { v = parseExpr(raw)(0); } catch (e) { v = NaN; }
    if (!isFinite(v)) return { text: t('زاویه را به‌صورت عدد وارد کن (در رادیان می‌توانی pi هم بنویسی، مثلاً pi/6).', 'Enter the angle as a number (in radians you can write pi, e.g. pi/6).') };
    if (Math.abs(v) > 1e6) return { text: t('عدد خیلی بزرگ است.', 'The number is too large.') };
    var deg = unit === 'deg' ? v : v * 180 / Math.PI, rad = unit === 'deg' ? v * Math.PI / 180 : v;
    var lines = [], names = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc'];
    var intDeg = Math.abs(deg - Math.round(deg)) < 1e-9;
    var head = (unit === 'deg') ? fmt(deg) + '\u00B0 = ' + (intDeg ? radLabel(deg) + ' rad \u2248 ' : '') + fmt(rad) + ' rad'
                                : fmt(rad) + ' rad = ' + fmt(deg) + '\u00B0' + (intDeg ? ' = ' + radLabel(deg) : '');
    var s = Math.sin(rad), c = Math.cos(rad);
    var vals = [s, c, c === 0 ? NaN : s / c, s === 0 ? NaN : c / s, c === 0 ? NaN : 1 / c, s === 0 ? NaN : 1 / s];
    var dn = ((deg % 360) + 360) % 360;
    var rd = Math.round(dn), exact = null, quad = '', refAng = null;
    if (intDeg && TRIG_REF[rd <= 90 ? rd : (rd <= 180 ? 180 - rd : (rd <= 270 ? rd - 180 : 360 - rd))] !== undefined) {
      var q = rd === 0 ? 1 : rd <= 90 ? 1 : rd <= 180 ? 2 : rd <= 270 ? 3 : 4;
      refAng = q === 1 ? rd : q === 2 ? 180 - rd : q === 3 ? rd - 180 : 360 - rd;
      var ref = TRIG_REF[refAng], sSign = (q <= 2) ? 1 : -1, cSign = (q === 1 || q === 4) ? 1 : -1;
      var sg = [sSign, cSign, sSign * cSign, sSign * cSign, cSign, sSign];
      exact = ref.map(function (e, idx) { if (e === null) return null; if (e === '0') return '0'; return (sg[idx] < 0 ? '\u2212' : '') + e; });
      quad = q;
    }
    for (var i = 0; i < 6; i++) {
      var num_ = cleanZero(vals[i]), shown;
      if (exact) {
        if (exact[i] === null) shown = t('تعریف‌نشده', 'undefined');
        else shown = exact[i] + (exact[i].match(/[\u221A\/]/) ? ' \u2248 ' + fmt(parseFloat(num_.toFixed(6))) : '');
      } else {
        shown = (isFinite(vals[i]) && Math.abs(vals[i]) < 1e12) ? fmt(parseFloat(num_.toFixed(6))) : t('تعریف‌نشده', 'undefined');
      }
      lines.push(names[i] + '(' + fmt(deg) + '\u00B0) = ' + shown);
    }
    var steps = [t('تبدیل: رادیان = درجه \u00D7 \u03C0 \u00F7 180 و درجه = رادیان \u00D7 180 \u00F7 \u03C0', 'Conversion: radians = degrees \u00D7 \u03C0 \u00F7 180 and degrees = radians \u00D7 180 \u00F7 \u03C0')];
    if (exact) steps.push(t('زاویه در ناحیهٔ ' + quad + ' است و زاویهٔ مرجع آن ' + refAng + '\u00B0 است.', 'The angle lies in quadrant ' + quad + ' and its reference angle is ' + refAng + '\u00B0.'));
    var text = head + '\n' + lines.join('\n') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n');
    return { text: text, detail: fmt(deg) + '\u00B0', result: 'sin = ' + fmt(parseFloat(cleanZero(s).toFixed(6))) + ', cos = ' + fmt(parseFloat(cleanZero(c).toFixed(6))) };
  }

  /* ----- matrices (exact fractions) ----- */
  function bgcd(a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { var r = a % b; a = b; b = r; } return a; }
  function Fr(n, d) {
    if (d === undefined) d = 1n;
    if (d === 0n) throw new Error('div0');
    if (d < 0n) { n = -n; d = -d; }
    var g = bgcd(n, d); if (g > 1n) { n /= g; d /= g; }
    return { n: n, d: d };
  }
  function fadd(a, b) { return Fr(a.n * b.d + b.n * a.d, a.d * b.d); }
  function fsub(a, b) { return Fr(a.n * b.d - b.n * a.d, a.d * b.d); }
  function fmul(a, b) { return Fr(a.n * b.n, a.d * b.d); }
  function fdiv(a, b) { return Fr(a.n * b.d, a.d * b.n); }
  function fzero(a) { return a.n === 0n; }
  function fstr(a) { return (a.d === 1n ? a.n.toString() : a.n + '/' + a.d).replace('-', '\u2212'); }
  function parseFrac(tok) {
    var m = /^([+-]?)(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(tok);
    if (!m) return null;
    function dec(s) { var p = s.split('.'); return Fr(BigInt(p[0] + (p[1] || '')), BigInt('1' + new Array((p[1] || '').length + 1).join('0'))); }
    var v = dec(m[2]);
    if (m[3] !== undefined) { var dv = dec(m[3]); if (fzero(dv)) return null; v = fdiv(v, dv); }
    return m[1] === '-' ? Fr(-v.n, v.d) : v;
  }
  function parseMatrix(id, label) {
    var lines = areaText(id).split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) throw new Error(t('ماتریس ' + label + ' را وارد کن.', 'Enter matrix ' + label + '.'));
    if (lines.length > 6) throw new Error(t('حداکثر ۶ سطر پشتیبانی می‌شود.', 'At most 6 rows are supported.'));
    var rows = lines.map(function (l, i) {
      var toks = l.split(/[\s,;\u060C]+/).filter(Boolean);
      return toks.map(function (tk) {
        var f = parseFrac(tk);
        if (!f) throw new Error(t('در ماتریس ' + label + '، «' + tk + '» عدد معتبر نیست.', 'In matrix ' + label + ', "' + tk + '" is not a valid number.'));
        return f;
      });
    });
    var w = rows[0].length;
    if (w > 6) throw new Error(t('حداکثر ۶ ستون پشتیبانی می‌شود.', 'At most 6 columns are supported.'));
    rows.forEach(function (r) { if (r.length !== w) throw new Error(t('همهٔ سطرهای ماتریس ' + label + ' باید به یک اندازه باشند.', 'All rows of matrix ' + label + ' must have the same length.')); });
    return rows;
  }
  function mText(m) { return m.map(function (r) { return r.map(fstr).join('\u00A0\u00A0\u00A0'); }).join('\n'); }
  function det(m) {
    var n = m.length;
    if (n === 1) return m[0][0];
    if (n === 2) return fsub(fmul(m[0][0], m[1][1]), fmul(m[0][1], m[1][0]));
    var s = Fr(0n);
    for (var j = 0; j < n; j++) {
      var minor = m.slice(1).map(function (r) { return r.filter(function (_, c) { return c !== j; }); });
      var term_ = fmul(m[0][j], det(minor));
      s = (j % 2 === 0) ? fadd(s, term_) : fsub(s, term_);
    }
    return s;
  }
  function inverse(m) {
    var n = m.length, a = m.map(function (r, i) { return r.slice().concat(r.map(function (_, j) { return Fr(i === j ? 1n : 0n); })); });
    for (var c = 0; c < n; c++) {
      var p = -1;
      for (var r = c; r < n; r++) if (!fzero(a[r][c])) { p = r; break; }
      if (p < 0) return null;
      var tmp = a[c]; a[c] = a[p]; a[p] = tmp;
      var pv = a[c][c];
      a[c] = a[c].map(function (x) { return fdiv(x, pv); });
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === c || fzero(a[r2][c])) continue;
        var f = a[r2][c];
        a[r2] = a[r2].map(function (x, k) { return fsub(x, fmul(f, a[c][k])); });
      }
    }
    return a.map(function (r) { return r.slice(n); });
  }
  function runMatrix() {
    var op = val('mx_op') || 'add', A, B = null;
    try {
      A = parseMatrix('mx_a', 'A');
      if (op === 'add' || op === 'sub' || op === 'mul') B = parseMatrix('mx_b', 'B');
    } catch (e) { return { text: e.message }; }
    var ra = A.length, ca = A[0].length, out, title, steps = [];
    try {
      if (op === 'add' || op === 'sub') {
        if (B.length !== ra || B[0].length !== ca) return { text: t('برای جمع و تفریق، دو ماتریس باید هم‌اندازه باشند.', 'For addition and subtraction the matrices must have the same size.') };
        out = A.map(function (r, i) { return r.map(function (x, j) { return op === 'add' ? fadd(x, B[i][j]) : fsub(x, B[i][j]); }); });
        title = op === 'add' ? 'A + B' : 'A \u2212 B';
        steps.push(t('عنصرهای هم‌جای دو ماتریس را ' + (op === 'add' ? 'جمع' : 'تفریق') + ' می‌کنیم.', 'We ' + (op === 'add' ? 'add' : 'subtract') + ' the entries in the same positions.'));
        steps.push('c\u2081\u2081 = ' + fstr(A[0][0]) + (op === 'add' ? ' + ' : ' \u2212 ') + fstr(B[0][0]) + ' = ' + fstr(out[0][0]));
      } else if (op === 'mul') {
        if (ca !== B.length) return { text: t('برای ضرب، تعداد ستون‌های A باید با تعداد سطرهای B برابر باشد.', 'For multiplication the number of columns of A must equal the number of rows of B.') };
        out = A.map(function (r, i) { return B[0].map(function (_, j) { var s = Fr(0n); for (var k = 0; k < ca; k++) s = fadd(s, fmul(A[i][k], B[k][j])); return s; }); });
        title = 'A \u00D7 B';
        steps.push(t('عنصر سطر i و ستون j برابر جمع حاصل‌ضرب‌های سطر i از A در ستون j از B است.', 'Entry (i, j) is the sum of products of row i of A with column j of B.'));
        var parts = []; for (var k = 0; k < ca; k++) parts.push(fstr(A[0][k]) + '\u00D7' + fstr(B[k][0]));
        steps.push('c\u2081\u2081 = ' + parts.join(' + ') + ' = ' + fstr(out[0][0]));
      } else if (op === 'trans') {
        out = A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); });
        title = 'A\u1D40';
        steps.push(t('سطرها و ستون‌ها جابه‌جا می‌شوند.', 'Rows and columns are swapped.'));
      } else {
        if (ra !== ca) return { text: t('دترمینان و وارون فقط برای ماتریس مربعی تعریف می‌شود.', 'The determinant and inverse are defined only for square matrices.') };
        var d = det(A);
        if (ra === 2) steps.push('det = ad \u2212 bc = ' + fstr(A[0][0]) + '\u00D7' + fstr(A[1][1]) + ' \u2212 ' + fstr(A[0][1]) + '\u00D7' + fstr(A[1][0]) + ' = ' + fstr(d));
        else if (ra === 3) {
          steps.push(t('بسط روی سطر اول:', 'Expansion along the first row:'));
          for (var j = 0; j < 3; j++) {
            var mi = A.slice(1).map(function (r) { return r.filter(function (_, c) { return c !== j; }); });
            steps.push((j % 2 ? '\u2212 ' : '+ ') + fstr(A[0][j]) + ' \u00D7 (' + fstr(det(mi)) + ')');
          }
          steps.push('det = ' + fstr(d));
        } else steps.push(t('با بسط لاپلاس محاسبه شد.', 'Computed by Laplace expansion.'));
        if (op === 'det') return { text: t('دترمینان A = ', 'det(A) = ') + fstr(d) + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n'), detail: 'det(A)', result: fstr(d) };
        if (fzero(d)) return { text: t('دترمینان صفر است، پس ماتریس وارون ندارد.', 'The determinant is zero, so the matrix has no inverse.') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n') };
        out = inverse(A); title = 'A\u207B\u00B9';
        steps.push(t('وارون با روش گاوس\u2013جردن به‌دست آمد.', 'The inverse was found with Gauss\u2013Jordan elimination.'));
      }
    } catch (e) { return { text: t('محاسبه ممکن نشد.', 'The calculation could not be done.') }; }
    return { text: title + ' =\n' + mText(out) + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n'), detail: title, result: out.map(function (r) { return r.map(fstr).join(' '); }).join(' ; ') };
  }
  function mountMatrix(page) {
    var sel = page.querySelector('#mx_op'), bw = page.querySelector('#mx_bwrap');
    function upd() { bw.hidden = !(sel.value === 'add' || sel.value === 'sub' || sel.value === 'mul'); }
    sel.addEventListener('change', function () { upd(); page.querySelector('#extraResult').hidden = true; });
    upd();
  }

  /* ----- arithmetic and geometric sequences ----- */
  function bigStr(x) {
    if (typeof x === 'bigint') {
      var s = x.toString(), sg = '';
      if (s.charAt(0) === '-') { sg = '\u2212'; s = s.slice(1); }
      if (s.length > 30) return sg + s.charAt(0) + '.' + s.slice(1, 7) + '\u00D710^' + (s.length - 1);
      return sg + s;
    }
    return fmt(x);
  }
  function runSeq() {
    var kind = val('sq_kind') || 'arith', a1 = num('sq_a'), r = num('sq_r'), n = num('sq_n');
    if (isNaN(a1) || isNaN(r) || isNaN(n)) return { text: MISSING() };
    if (!isInt(n) || n < 1 || n > 1000) return { text: t('n باید عدد صحیح بین ۱ و ۱۰۰۰ باشد.', 'n must be a whole number between 1 and 1000.') };
    var allInt = isInt(a1) && isInt(r) && Math.abs(a1) < 1e15 && Math.abs(r) < 1e6;
    var A = allInt ? BigInt(a1) : a1, R = allInt ? BigInt(r) : r, N = allInt ? BigInt(n) : n, one = allInt ? 1n : 1, zero = allInt ? 0n : 0, two = allInt ? 2n : 2;
    var an, sn, lines = [], steps = [], name = kind === 'arith' ? 'd' : 'r';
    var list = [], cur = A;
    for (var i = 0; i < Math.min(n, 10); i++) { list.push(bigStr(cur)); cur = kind === 'arith' ? cur + R : cur * R; }
    if (kind === 'arith') {
      an = A + (N - one) * R; sn = N * (two * A + (N - one) * R);
      if (allInt) sn = sn / 2n; else sn = sn / 2;
      steps.push('a\u2099 = a\u2081 + (n \u2212 1) \u00D7 d = ' + bigStr(A) + ' + (' + n + ' \u2212 1) \u00D7 ' + (r < 0 ? '(' + bigStr(R) + ')' : bigStr(R)) + ' = ' + bigStr(an));
      steps.push('S\u2099 = n \u00D7 (a\u2081 + a\u2099) \u00F7 2 = ' + n + ' \u00D7 (' + bigStr(A) + ' + ' + (an < 0 ? '(' + bigStr(an) + ')' : bigStr(an)) + ') \u00F7 2 = ' + bigStr(sn));
    } else {
      if (allInt) { var pw = R ** (N - 1n); an = A * pw; } else an = a1 * Math.pow(r, n - 1);
      if (r === 1) sn = allInt ? N * A : n * a1;
      else if (allInt) sn = A * (R ** N - 1n) / (R - 1n); else sn = a1 * (Math.pow(r, n) - 1) / (r - 1);
      steps.push('a\u2099 = a\u2081 \u00D7 r\u207F\u207B\u00B9 = ' + bigStr(A) + ' \u00D7 ' + (r < 0 ? '(' + bigStr(R) + ')' : bigStr(R)) + '^' + (n - 1) + ' = ' + bigStr(an));
      steps.push(r === 1 ? 'S\u2099 = n \u00D7 a\u2081 = ' + bigStr(sn) : 'S\u2099 = a\u2081 \u00D7 (r\u207F \u2212 1) \u00F7 (r \u2212 1) = ' + bigStr(sn));
      if (Math.abs(r) < 1) steps.push(t('چون |r| < 1، مجموع بی‌نهایت جمله برابر a\u2081 \u00F7 (1 \u2212 r) = ', 'Since |r| < 1, the sum of infinitely many terms is a\u2081 \u00F7 (1 \u2212 r) = ') + fmt(a1 / (1 - r)));
    }
    if (typeof an === 'number' && !isFinite(an)) return { text: t('عدد خیلی بزرگ می‌شود؛ مقدارهای کوچک‌تری انتخاب کن.', 'The number gets too large; choose smaller values.') };
    var head = t('جملهٔ n ام: ', 'Term n: ') + bigStr(an) + '\n' + t('مجموع n جملهٔ اول: ', 'Sum of the first n terms: ') + bigStr(sn);
    var text = head + '\n' + t('چند جملهٔ اول: ', 'First terms: ') + list.join(t('، ', ', ')) + (n > 10 ? ' ...' : '') + '\n' + t('مراحل حل:', 'Steps:') + '\n' + steps.join('\n');
    return { text: text, detail: (kind === 'arith' ? t('حسابی', 'arithmetic') : t('هندسی', 'geometric')) + ': a\u2081 = ' + bigStr(A) + ', ' + name + ' = ' + bigStr(R) + ', n = ' + n, result: 'a\u2099 = ' + bigStr(an) + ', S\u2099 = ' + bigStr(sn) };
  }

  /* ----- number to words (Persian / English) and Roman numerals ----- */
  var FA_ONES = ['', '\u06CC\u06A9', '\u062F\u0648', '\u0633\u0647', '\u0686\u0647\u0627\u0631', '\u067E\u0646\u062C', '\u0634\u0634', '\u0647\u0641\u062A', '\u0647\u0634\u062A', '\u0646\u0647', '\u062F\u0647', '\u06CC\u0627\u0632\u062F\u0647', '\u062F\u0648\u0627\u0632\u062F\u0647', '\u0633\u06CC\u0632\u062F\u0647', '\u0686\u0647\u0627\u0631\u062F\u0647', '\u067E\u0627\u0646\u0632\u062F\u0647', '\u0634\u0627\u0646\u0632\u062F\u0647', '\u0647\u062C\u062F\u0647', '\u0647\u062C\u062F\u0647', '\u0646\u0648\u0632\u062F\u0647'];
  FA_ONES[17] = '\u0647\u0641\u062F\u0647'; FA_ONES[18] = '\u0647\u062C\u062F\u0647';
  var FA_TENS = ['', '', '\u0628\u06CC\u0633\u062A', '\u0633\u06CC', '\u0686\u0647\u0644', '\u067E\u0646\u062C\u0627\u0647', '\u0634\u0635\u062A', '\u0647\u0641\u062A\u0627\u062F', '\u0647\u0634\u062A\u0627\u062F', '\u0646\u0648\u062F'];
  var FA_HUND = ['', '\u0635\u062F', '\u062F\u0648\u06CC\u0633\u062A', '\u0633\u06CC\u0635\u062F', '\u0686\u0647\u0627\u0631\u0635\u062F', '\u067E\u0627\u0646\u0635\u062F', '\u0634\u0634\u0635\u062F', '\u0647\u0641\u062A\u0635\u062F', '\u0647\u0634\u062A\u0635\u062F', '\u0646\u0647\u0635\u062F'];
  var FA_SCALE = ['', '\u0647\u0632\u0627\u0631', '\u0645\u06CC\u0644\u06CC\u0648\u0646', '\u0645\u06CC\u0644\u06CC\u0627\u0631\u062F', '\u062A\u0631\u06CC\u0644\u06CC\u0648\u0646', '\u06A9\u0648\u0627\u062F\u0631\u06CC\u0644\u06CC\u0648\u0646'];
  var AND_FA = ' \u0648 ';
  function fa3(n) {
    var p = [], h = Math.floor(n / 100), r = n % 100;
    if (h) p.push(FA_HUND[h]);
    if (r) { if (r < 20) p.push(FA_ONES[r]); else { p.push(FA_TENS[Math.floor(r / 10)]); if (r % 10) p.push(FA_ONES[r % 10]); } }
    return p.join(AND_FA);
  }
  function groups3(bi) { var g = []; while (bi > 0n) { g.push(Number(bi % 1000n)); bi /= 1000n; } return g; }
  function faWords(bi) {
    if (bi === 0n) return '\u0635\u0641\u0631';
    var g = groups3(bi), parts = [];
    for (var i = g.length - 1; i >= 0; i--) if (g[i]) parts.push(fa3(g[i]) + (i ? ' ' + FA_SCALE[i] : ''));
    return parts.join(AND_FA);
  }
  var EN_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var EN_SCALE = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion'];
  function en3(n) {
    var p = [], h = Math.floor(n / 100), r = n % 100;
    if (h) p.push(EN_ONES[h] + ' hundred');
    if (r) p.push(r < 20 ? EN_ONES[r] : EN_TENS[Math.floor(r / 10)] + (r % 10 ? '-' + EN_ONES[r % 10] : ''));
    return p.join(' ');
  }
  function enWords(bi) {
    if (bi === 0n) return 'zero';
    var g = groups3(bi), parts = [];
    for (var i = g.length - 1; i >= 0; i--) if (g[i]) parts.push(en3(g[i]) + (i ? ' ' + EN_SCALE[i] : ''));
    return parts.join(' ');
  }
  var ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function toRoman(n) { var s = ''; ROMAN.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } }); return s; }
  function fromRoman(s) {
    var v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, total = 0;
    for (var i = 0; i < s.length; i++) { var a = v[s[i]], b = v[s[i + 1]]; total += (b && a < b) ? -a : a; }
    return total;
  }
  function groupDigits(bi) { return bi.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function runWords() {
    var raw = latinDigits(cleanNum(val('nw_x'))).replace(/[\s,\u060C]+/g, ''), unit = val('nw_unit') || 'none';
    if (!raw) return { text: t('یک عدد یا عدد رومی وارد کن.', 'Enter a number or a Roman numeral.') };
    var bi, fromRom = false;
    if (/^[ivxlcdm]+$/i.test(raw)) {
      var up = raw.toUpperCase(), nv = fromRoman(up);
      if (nv < 1 || nv > 3999 || toRoman(nv) !== up) return { text: t('این عدد رومی معتبر نیست (شکل استاندارد تا ۳۹۹۹).', 'This is not a valid Roman numeral (standard form up to 3999).') };
      bi = BigInt(nv); fromRom = up;
    } else {
      if (!/^-?\d+$/.test(raw)) return { text: t('فقط عدد صحیح وارد کن (بدون اعشار).', 'Enter a whole number only (no decimals).') };
      if (raw.replace('-', '').length > 18) return { text: t('عدد بیش از ۱۸ رقم پشتیبانی نمی‌شود.', 'Numbers above 18 digits are not supported.') };
      bi = BigInt(raw);
    }
    var neg = bi < 0n, abs = neg ? -bi : bi;
    var faU = unit === 'toman' ? ' \u062A\u0648\u0645\u0627\u0646' : unit === 'rial' ? ' \u0631\u06CC\u0627\u0644' : '';
    var enU = unit === 'toman' ? ' tomans' : unit === 'rial' ? ' rials' : '';
    var lines = [];
    if (fromRom) lines.push(t('عدد رومی ', 'Roman numeral ') + fromRom + ' = ' + abs.toString());
    lines.push(t('به حروف: ', 'In Persian: ') + (neg ? '\u0645\u0646\u0641\u06CC ' : '') + faWords(abs) + faU);
    lines.push(t('به انگلیسی: ', 'In English: ') + (neg ? 'minus ' : '') + enWords(abs) + enU);
    lines.push(t('با جداکنندهٔ هزارگان: ', 'With thousands separators: ') + (neg ? '\u2212' : '') + groupDigits(abs));
    if (!neg && abs >= 1n && abs <= 3999n) lines.push(t('عدد رومی: ', 'Roman numeral: ') + toRoman(Number(abs)));
    else if (!fromRom) lines.push(t('عدد رومی: فقط برای ۱ تا ۳۹۹۹ تعریف می‌شود.', 'Roman numeral: defined only for 1 to 3999.'));
    return { text: lines.join('\n'), detail: raw, result: (neg ? '\u0645\u0646\u0641\u06CC ' : '') + faWords(abs) + faU };
  }

  /* ----- function grapher (canvas, no library) ----- */
  function graphState() {
    var mode = val('gr_mode') || 'line';
    var a = num('gr_a'), b = num('gr_b'), c = num('gr_c');
    return { mode: mode, a: isNaN(a) ? 0 : a, b: isNaN(b) ? 0 : b, c: isNaN(c) ? 0 : c, expr: val('gr_f') };
  }
  function graphFn(st) {
    if (st.mode === 'line') return function (x) { return st.a * x + st.b; };
    if (st.mode === 'quad') return function (x) { return st.a * x * x + st.b * x + st.c; };
    return parseExpr(st.expr);
  }
  function runGraph() {
    var st = graphState(), lines = [], steps = [];
    if (st.mode === 'line') {
      lines.push('y = ' + fmt(st.a) + 'x ' + (st.b < 0 ? '\u2212 ' + fmt(-st.b) : '+ ' + fmt(st.b)));
      lines.push(t('شیب: ', 'Slope: ') + fmt(st.a));
      lines.push(t('عرض از مبدأ: ', 'y-intercept: ') + fmt(st.b));
      lines.push(t('طول از مبدأ: ', 'x-intercept: ') + (st.a === 0 ? (st.b === 0 ? t('خط روی محور x است', 'the line is the x-axis') : t('ندارد', 'none')) : fmt(-st.b / st.a)));
    } else if (st.mode === 'quad') {
      if (st.a === 0) return { text: t('ضریب a نباید صفر باشد؛ با a = 0 نمودار یک خط است.', 'The coefficient a cannot be zero; with a = 0 the graph is a line.') };
      var d = st.b * st.b - 4 * st.a * st.c, vx = -st.b / (2 * st.a), vy = st.a * vx * vx + st.b * vx + st.c;
      lines.push('y = ' + fmt(st.a) + 'x\u00B2 ' + (st.b < 0 ? '\u2212 ' + fmt(-st.b) : '+ ' + fmt(st.b)) + 'x ' + (st.c < 0 ? '\u2212 ' + fmt(-st.c) : '+ ' + fmt(st.c)));
      lines.push(t('رأس سهمی: ', 'Vertex: ') + '(' + fmt(vx) + ', ' + fmt(vy) + ')');
      lines.push(t('جهت: ', 'Opens: ') + (st.a > 0 ? t('رو به بالا', 'upwards') : t('رو به پایین', 'downwards')));
      lines.push(t('برخورد با محور y: ', 'y-intercept: ') + fmt(st.c));
      if (d > 0) lines.push(t('ریشه‌ها: ', 'Roots: ') + 'x\u2081 = ' + fmt((-st.b + Math.sqrt(d)) / (2 * st.a)) + ', x\u2082 = ' + fmt((-st.b - Math.sqrt(d)) / (2 * st.a)));
      else if (d === 0) lines.push(t('ریشهٔ مضاعف: ', 'Repeated root: ') + 'x = ' + fmt(vx));
      else lines.push(t('ریشهٔ حقیقی ندارد (سهمی محور x را قطع نمی‌کند).', 'No real roots (the parabola does not cross the x-axis).'));
    } else {
      var f;
      try { f = parseExpr(st.expr); } catch (e) { return { text: t('عبارت را درست وارد کن؛ مثلاً x^2 - 3x + 1 یا sin(x).', 'Enter a valid expression, e.g. x^2 - 3x + 1 or sin(x).') }; }
      lines.push('f(x) = ' + st.expr.replace(/\s+/g, ' '));
      [-2, -1, 0, 1, 2].forEach(function (x) { var y = f(x); lines.push('f(' + fmt(x) + ') = ' + (isFinite(y) ? fmt(parseFloat(y.toFixed(6))) : t('تعریف‌نشده', 'undefined'))); });
    }
    steps.push(t('نمودار را با لمس یا ماوس جابه‌جا و با دو انگشت یا چرخ ماوس بزرگ و کوچک کن.', 'Drag the graph with touch or mouse and zoom with two fingers or the mouse wheel.'));
    return { text: lines.join('\n') + '\n' + steps.join('\n'), detail: lines[0], result: lines[0] };
  }
  function mountGrapher(page) {
    var canvas = page.querySelector('#gr_canvas'), ctx = canvas.getContext('2d');
    var view = { cx: 0, cy: 0, k: 32 }, fnCache = null, fnKey = '';
    function getFn() {
      var st = graphState(), key = st.mode + '|' + st.a + '|' + st.b + '|' + st.c + '|' + st.expr;
      if (key !== fnKey) { fnKey = key; try { fnCache = graphFn(st); } catch (e) { fnCache = null; } }
      return { f: fnCache, st: st };
    }
    function css(name, fb) { var v = getComputedStyle(document.body).getPropertyValue(name).trim(); return v || fb; }
    function niceStep(px) {
      var raw = 56 / px, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
      return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
    }
    function draw() {
      var dpr = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.direction = 'ltr';
      var bg = css('--surface', '#fff'), line = css('--line', '#dfe5f3'), txt = css('--text', '#14203a'), mut = css('--muted', '#475572'), pr = css('--primary', '#4f46e5');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      function sx(x) { return W / 2 + (x - view.cx) * view.k; }
      function sy(y) { return H / 2 - (y - view.cy) * view.k; }
      var step = niceStep(view.k), x0 = view.cx - W / 2 / view.k, x1 = view.cx + W / 2 / view.k, y0 = view.cy - H / 2 / view.k, y1 = view.cy + H / 2 / view.k;
      ctx.lineWidth = 1; ctx.strokeStyle = line; ctx.fillStyle = mut; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
      var i, v;
      for (i = Math.ceil(x0 / step); i * step <= x1; i++) { v = i * step; ctx.beginPath(); ctx.moveTo(Math.round(sx(v)) + .5, 0); ctx.lineTo(Math.round(sx(v)) + .5, H); ctx.stroke(); }
      for (i = Math.ceil(y0 / step); i * step <= y1; i++) { v = i * step; ctx.beginPath(); ctx.moveTo(0, Math.round(sy(v)) + .5); ctx.lineTo(W, Math.round(sy(v)) + .5); ctx.stroke(); }
      var ax = Math.min(Math.max(sx(0), 0), W), ay = Math.min(Math.max(sy(0), 0), H);
      ctx.strokeStyle = txt; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, ay); ctx.lineTo(W, ay); ctx.moveTo(ax, 0); ctx.lineTo(ax, H); ctx.stroke();
      ctx.fillStyle = mut;
      var lab = function (n) { return String(parseFloat(n.toPrecision(6))); };
      for (i = Math.ceil(x0 / step); i * step <= x1; i++) { v = i * step; if (Math.abs(v) < step / 2) continue; ctx.textAlign = 'center'; ctx.fillText(lab(v), sx(v), Math.min(ay + 14, H - 3)); }
      ctx.textAlign = ax > W - 34 ? 'right' : 'left';
      for (i = Math.ceil(y0 / step); i * step <= y1; i++) { v = i * step; if (Math.abs(v) < step / 2) continue; ctx.fillText(lab(v), ax > W - 34 ? ax - 5 : ax + 5, sy(v) + 4); }
      var g = getFn();
      if (g.f) {
        ctx.strokeStyle = pr; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.beginPath();
        var started = false, prevY = null;
        for (var px = 0; px <= W; px += 1) {
          var x = view.cx + (px - W / 2) / view.k, y = g.f(x);
          if (!isFinite(y) || Math.abs(y) > 1e7) { started = false; prevY = null; continue; }
          var py = sy(y);
          if (started && prevY !== null && Math.abs(py - prevY) > H * 3) started = false;
          if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
          prevY = py;
        }
        ctx.stroke();
        var dots = [];
        if (g.st.mode === 'line') { dots.push([0, g.st.b]); if (g.st.a !== 0) dots.push([-g.st.b / g.st.a, 0]); }
        else if (g.st.mode === 'quad' && g.st.a !== 0) {
          var dd = g.st.b * g.st.b - 4 * g.st.a * g.st.c, vx = -g.st.b / (2 * g.st.a);
          dots.push([vx, g.f(vx)], [0, g.st.c]);
          if (dd >= 0) { dots.push([(-g.st.b + Math.sqrt(dd)) / (2 * g.st.a), 0]); if (dd > 0) dots.push([(-g.st.b - Math.sqrt(dd)) / (2 * g.st.a), 0]); }
        }
        ctx.fillStyle = css('--primary-2', '#0ea5e9');
        dots.forEach(function (d) { ctx.beginPath(); ctx.arc(sx(d[0]), sy(d[1]), 4.5, 0, 6.2832); ctx.fill(); });
      }
    }
    function zoomAt(px, py, factor) {
      var W = canvas.clientWidth, H = canvas.clientHeight, nk = Math.min(4000, Math.max(2, view.k * factor)), f = nk / view.k;
      var mx = view.cx + (px - W / 2) / view.k, my = view.cy - (py - H / 2) / view.k;
      view.k = nk; view.cx = mx - (px - W / 2) / nk; view.cy = my + (py - H / 2) / nk;
      draw();
    }
    var pts = {}, lastDist = null;
    function count() { return Object.keys(pts).length; }
    canvas.addEventListener('pointerdown', function (e) { try { canvas.setPointerCapture(e.pointerId); } catch (x) {} pts[e.pointerId] = { x: e.offsetX, y: e.offsetY }; lastDist = null; });
    canvas.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      var old = pts[e.pointerId], cur = { x: e.offsetX, y: e.offsetY };
      if (count() === 1) { view.cx -= (cur.x - old.x) / view.k; view.cy += (cur.y - old.y) / view.k; pts[e.pointerId] = cur; draw(); }
      else if (count() === 2) {
        pts[e.pointerId] = cur;
        var ids = Object.keys(pts), p1 = pts[ids[0]], p2 = pts[ids[1]], dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (lastDist) zoomAt((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, dist / lastDist);
        lastDist = dist;
      }
    });
    function up(e) { delete pts[e.pointerId]; lastDist = null; }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', up);
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.pow(1.0015, -e.deltaY)); }, { passive: false });
    function reset() { view.cx = 0; view.cy = 0; view.k = 32; draw(); }
    page.querySelector('#gr_zin').onclick = function () { zoomAt(canvas.clientWidth / 2, canvas.clientHeight / 2, 1.4); };
    page.querySelector('#gr_zout').onclick = function () { zoomAt(canvas.clientWidth / 2, canvas.clientHeight / 2, 1 / 1.4); };
    page.querySelector('#gr_reset').onclick = reset;
    var modeSel = page.querySelector('#gr_mode');
    function layout() {
      var m = modeSel.value;
      page.querySelector('#gr_cwrap').hidden = (m !== 'quad');
      page.querySelector('#gr_abwrap').hidden = (m === 'custom');
      page.querySelector('#gr_fwrap').hidden = (m !== 'custom');
      page.querySelector('#gr_alabel').textContent = m === 'quad' ? 'a (x\u00B2)' : t('a (شیب)', 'a (slope)');
      page.querySelector('#gr_blabel').textContent = m === 'quad' ? 'b (x)' : t('b (عرض از مبدأ)', 'b (y-intercept)');
      draw();
    }
    modeSel.addEventListener('change', function () { layout(); page.querySelector('#extraResult').hidden = true; });
    ['a', 'b', 'c'].forEach(function (k) {
      var n = page.querySelector('#gr_' + k), s = page.querySelector('#gr_s' + k);
      s.addEventListener('input', function () { n.value = s.value; draw(); });
      n.addEventListener('input', function () { var v = Number(latinDigits(n.value)); if (isFinite(v)) s.value = Math.max(-10, Math.min(10, v)); draw(); });
    });
    page.querySelector('#gr_f').addEventListener('input', draw);
    // values coming from the "show graph" button of other tools
    try {
      var q = new URLSearchParams(location.search), md = q.get('mode');
      if (md === 'line' || md === 'quad') {
        modeSel.value = md;
        ['a', 'b', 'c'].forEach(function (k) {
          var raw = q.get(k), v = raw === null ? NaN : Number(raw);
          if (isFinite(v) && Math.abs(v) < 1e9) { page.querySelector('#gr_' + k).value = v; page.querySelector('#gr_s' + k).value = Math.max(-10, Math.min(10, v)); }
        });
      }
    } catch (e) {}
    window.addEventListener('resize', draw);
    document.addEventListener('click', function (e) { if (e.target && (e.target.id === 'themeButton' || e.target.id === 'languageToggle')) setTimeout(function () { layout(); }, 80); });
    layout();
    setTimeout(draw, 50);
  }
  function graphField(k, label, def, extraId) {
    return '<div id="gr_' + (extraId || k + 'wrap') + '"><label id="gr_' + k + 'label">' + label + '</label>' +
      '<input id="gr_' + k + '" type="text" inputmode="decimal" autocomplete="off" data-digits="number" value="' + def + '">' +
      '<input id="gr_s' + k + '" type="range" min="-10" max="10" step="0.1" value="' + def + '" aria-label="' + k + '" style="width:100%;margin:2px 0 10px;direction:ltr"></div>';
  }

  var TOOLS = {

    volume: {
      title: S('حجم اشکال', 'Volume of Solids'),
      desc: S('حجم اشکال چطور حساب می‌شود؟', 'How is the volume of a solid computed?'),
      help: S('شکل را انتخاب کن و اندازه‌ها را وارد کن. حجم کره (4/3)πr³، استوانه πr²h، مخروط (1/3)πr²h و مکعب مستطیل abh است؛ حجم منشور برابر مساحت قاعده × ارتفاع و حجم هرم یک‌سوم آن است.',
              'Choose a shape and enter the measurements. A sphere has volume (4/3)πr³, a cylinder πr²h, a cone (1/3)πr²h and a cuboid abh; a prism is base area × height and a pyramid is one third of that.'),
      fields: '<label>' + S('شکل', 'Shape') + '</label><select id="vShape">' + Object.keys(VSHAPES).map(function (k) { return '<option value="' + k + '">' + VSHAPES[k].fa + '</option>'; }).join('') + '</select><div id="vFields"></div>',
      button: S('محاسبه حجم', 'Calculate volume'),
      run: runVolume,
      mount: mountVolume
    },
    trig: {
      title: S('مثلثات', 'Trigonometry'),
      desc: S('سینوس و کسینوس چطور حساب می‌شوند؟', 'How are sine and cosine computed?'),
      help: S('زاویه را به درجه یا رادیان وارد کن. در رادیان می‌توانی pi هم بنویسی، مثلاً pi/6. برای زاویه‌های ویژه (مضرب ۳۰ و ۴۵ درجه) مقدار دقیق هم نشان داده می‌شود.',
              'Enter the angle in degrees or radians. In radians you can write pi, e.g. pi/6. For special angles (multiples of 30 and 45 degrees) the exact value is shown too.'),
      fields: '<label>' + S('واحد زاویه', 'Angle unit') + '</label><select id="tg_unit"><option value="deg">' + S('درجه', 'Degrees') + '</option><option value="rad">' + S('رادیان', 'Radians') + '</option></select>' +
              '<label>' + S('زاویه', 'Angle') + '</label><input id="tg_x" type="text" inputmode="text" autocomplete="off" data-digits="text" placeholder="' + S('مثلاً 30 یا pi/6', 'e.g. 30 or pi/6') + '">',
      button: S('محاسبه', 'Calculate'),
      run: runTrig
    },
    matrix: {
      title: S('ماتریس', 'Matrix Calculator'),
      desc: S('عمل‌های ماتریسی چطور انجام می‌شوند؟', 'How are matrix operations done?'),
      help: S('هر سطر ماتریس را در یک خط بنویس و عددها را با فاصله یا ویرگول جدا کن (کسر مثل 1/2 هم مجاز است). نتیجه به‌صورت کسر دقیق نمایش داده می‌شود. حداکثر اندازه ۶ در ۶ است.',
              'Write each row of the matrix on its own line and separate the numbers with spaces or commas (fractions like 1/2 are allowed). Results are shown as exact fractions. The maximum size is 6 by 6.'),
      fields: '<label>' + S('عمل', 'Operation') + '</label><select id="mx_op"><option value="add">' + S('جمع A + B', 'Addition A + B') + '</option><option value="sub">' + S('تفریق A − B', 'Subtraction A − B') + '</option><option value="mul">' + S('ضرب A × B', 'Multiplication A × B') + '</option><option value="det">' + S('دترمینان A', 'Determinant of A') + '</option><option value="inv">' + S('وارون A', 'Inverse of A') + '</option><option value="trans">' + S('ترانهادهٔ A', 'Transpose of A') + '</option></select>' +
              areaField('mx_a', S('ماتریس A (هر سطر یک خط)', 'Matrix A (one row per line)'), S('مثلاً:\n1 2\n3 4', 'e.g.\n1 2\n3 4')) +
              '<div id="mx_bwrap">' + areaField('mx_b', S('ماتریس B (هر سطر یک خط)', 'Matrix B (one row per line)'), S('مثلاً:\n5 6\n7 8', 'e.g.\n5 6\n7 8')) + '</div>',
      button: S('محاسبه', 'Calculate'),
      run: runMatrix,
      mount: mountMatrix
    },
    seq: {
      title: S('دنبالهٔ حسابی و هندسی', 'Arithmetic and Geometric Sequences'),
      desc: S('جملهٔ n ام و مجموع دنباله چطور حساب می‌شود؟', 'How are the nth term and the sum computed?'),
      help: S('در دنبالهٔ حسابی جملهٔ n ام aₙ = a₁ + (n − 1)d و مجموع Sₙ = n(a₁ + aₙ)/2 است. در دنبالهٔ هندسی aₙ = a₁ × rⁿ⁻¹ و Sₙ = a₁(rⁿ − 1)/(r − 1) است.',
              'In an arithmetic sequence the nth term is aₙ = a₁ + (n − 1)d and the sum is Sₙ = n(a₁ + aₙ)/2. In a geometric sequence aₙ = a₁ × rⁿ⁻¹ and Sₙ = a₁(rⁿ − 1)/(r − 1).'),
      fields: '<label>' + S('نوع دنباله', 'Type of sequence') + '</label><select id="sq_kind"><option value="arith">' + S('حسابی', 'Arithmetic') + '</option><option value="geom">' + S('هندسی', 'Geometric') + '</option></select>' +
              numField('sq_a', S('جملهٔ اول (a₁)', 'First term (a₁)'), S('مثلاً 3', 'e.g. 3')) + numField('sq_r', S('قدر نسبت: d (حسابی) یا r (هندسی)', 'Common difference d (arithmetic) or ratio r (geometric)'), S('مثلاً 4', 'e.g. 4')) + numField('sq_n', S('n (شمارهٔ جمله)', 'n (term number)'), S('مثلاً 10', 'e.g. 10')),
      button: S('محاسبه', 'Calculate'),
      run: runSeq
    },
    words: {
      title: S('تبدیل عدد به حروف', 'Number to Words'),
      desc: S('عدد را چطور به حروف و عدد رومی تبدیل کنیم؟', 'How do we turn a number into words or a Roman numeral?'),
      help: S('یک عدد صحیح (تا ۱۸ رقم) وارد کن تا به حروف فارسی و انگلیسی نوشته شود. اگر عدد رومی (مثل XIV) وارد کنی به عدد معمولی تبدیل می‌شود. عدد رومی فقط برای ۱ تا ۳۹۹۹ تعریف می‌شود.',
              'Enter a whole number (up to 18 digits) to see it in Persian and English words. If you enter a Roman numeral (like XIV) it is converted to an ordinary number. Roman numerals are defined only for 1 to 3999.'),
      fields: '<label>' + S('عدد یا عدد رومی', 'Number or Roman numeral') + '</label><input id="nw_x" type="text" inputmode="text" autocomplete="off" data-digits="text" placeholder="' + S('مثلاً 1234 یا XIV', 'e.g. 1234 or XIV') + '">' +
              '<label>' + S('واحد پول', 'Currency') + '</label><select id="nw_unit"><option value="none">' + S('بدون واحد', 'No unit') + '</option><option value="toman">' + S('تومان', 'Toman') + '</option><option value="rial">' + S('ریال', 'Rial') + '</option></select>',
      button: S('تبدیل', 'Convert'),
      run: runWords
    },
    graph: {
      title: S('رسم نمودار', 'Function Grapher'),
      desc: S('نمودار خط و سهمی چطور رسم می‌شود؟', 'How are lines and parabolas graphed?'),
      help: S('نوع نمودار را انتخاب کن و ضریب‌ها را با لغزنده یا عدد تغییر بده. نمودار را با لمس یا ماوس جابه‌جا کن و با دو انگشت یا چرخ ماوس بزرگ و کوچک کن. در حالت دلخواه می‌توانی مثلاً x^2 - 3x + 1 یا sin(x) بنویسی.',
              'Choose the graph type and change the coefficients with the sliders or by typing. Drag the graph with touch or mouse and zoom with two fingers or the mouse wheel. In custom mode you can type, for example, x^2 - 3x + 1 or sin(x).'),
      fields: '<label>' + S('نوع نمودار', 'Graph type') + '</label><select id="gr_mode"><option value="line">' + S('خط  y = ax + b', 'Line  y = ax + b') + '</option><option value="quad">' + S('سهمی  y = ax² + bx + c', 'Parabola  y = ax² + bx + c') + '</option><option value="custom">' + S('تابع دلخواه  y = f(x)', 'Custom  y = f(x)') + '</option></select>' +
              '<div id="gr_abwrap">' + graphField('a', S('a (شیب)', 'a (slope)'), '1') + graphField('b', S('b (عرض از مبدأ)', 'b (y-intercept)'), '0') + '</div>' +
              graphField('c', 'c', '0') +
              '<div id="gr_fwrap"><label>f(x)</label><input id="gr_f" type="text" inputmode="text" autocomplete="off" data-digits="text" value="x^2 - 3x + 1" spellcheck="false" style="direction:ltr;text-align:left"></div>' +
              '<canvas id="gr_canvas" role="img" aria-label="' + S('نمودار تابع', 'Graph of the function') + '" style="display:block;width:100%;height:320px;margin:6px 0 8px;border:1.5px solid var(--line);border-radius:14px;touch-action:none;cursor:grab"></canvas>' +
              '<div style="display:flex;gap:8px;margin:0 0 12px"><button type="button" id="gr_zin" class="toolbar-button" aria-label="+">+</button><button type="button" id="gr_zout" class="toolbar-button" aria-label="−">\u2212</button><button type="button" id="gr_reset" class="toolbar-button">' + S('بازنشانی نما', 'Reset view') + '</button></div>',
      button: S('رسم نمودار و نمایش اطلاعات', 'Draw graph and show details'),
      run: runGraph,
      mount: mountGrapher
    },
    gpa: {
      title: S('محاسبه معدل', 'GPA Calculator'),
      desc: S('معدل چطور حساب می‌شود؟', 'How is the GPA calculated?'),
      help: S('معدل میانگین وزنی نمره‌هاست: مجموع (نمره × واحد) تقسیم بر مجموع واحدها. هر خط یک درس است: نمره و بعد واحد (یا ضریب)، مثل «۱۸ ۳». اگر واحد را ننویسی، ۱ حساب می‌شود.',
              'The GPA is the weighted average of the grades: sum of (grade × credits) divided by total credits. Each line is one course: grade, then credits (or weight), like "18 3". If you leave the credits out, 1 is used.'),
      fields: '<label>' + S('مقیاس نمره', 'Grade scale') + '</label><select id="gp_scale"><option value="20">' + S('از ۲۰', 'Out of 20') + '</option><option value="100">' + S('از ۱۰۰', 'Out of 100') + '</option><option value="4">' + S('از ۴', 'Out of 4') + '</option></select>' +
              areaField('gp_text', S('نمره و واحد هر درس (هر خط یک درس)', 'Grade and credits of each course (one per line)'), S('مثلاً:\n18 3\n15 2\n16 3', 'e.g.\n18 3\n15 2\n16 3')),
      button: S('محاسبه معدل', 'Calculate GPA'),
      run: runGpa
    },
    units: {
      title: S('تبدیل واحد', 'Unit Converter'),
      desc: S('تبدیل واحد چطور کار می‌کند؟', 'How does the unit converter work?'),
      help: S('دسته، مقدار و واحدها را انتخاب کن. هر مقدار اول به واحد پایهٔ دسته (مثلاً متر) تبدیل و بعد به واحد مقصد برده می‌شود؛ دما با فرمول‌های مخصوص خودش.',
              'Choose a category, a value and the units. Every value is first converted to the category base unit (for example meters) and then to the target unit; temperature uses its own formulas.'),
      fields: '<label>' + S('دسته', 'Category') + '</label><select id="uc">' + Object.keys(UNITS).map(function (k) { return '<option value="' + k + '">' + UNITS[k].fa + '</option>'; }).join('') + '</select>' +
              numField('uv', S('مقدار', 'Value'), S('مثلاً 5', 'e.g. 5')) +
              '<label>' + S('از واحد', 'From') + '</label><select id="uf"></select><label>' + S('به واحد', 'To') + '</label><select id="ut"></select>',
      button: S('تبدیل کن', 'Convert'),
      run: runUnits,
      mount: mountUnits
    },
    stats: {
      title: S('آمار و انحراف معیار', 'Statistics and Standard Deviation'),
      desc: S('میانگین، میانه، مد و انحراف معیار چطور حساب می‌شوند؟', 'How are the mean, median, mode and standard deviation computed?'),
      help: S('عددها را با فاصله، ویرگول یا خط جدید جدا کن (اعشار با نقطه). میانه عدد وسط داده‌های مرتب‌شده، مد پرتکرارترین مقدار و انحراف معیار جذر واریانس است.',
              'Separate the numbers with spaces, commas or new lines (decimal point for fractions). The median is the middle of the sorted data, the mode is the most frequent value and the standard deviation is the square root of the variance.'),
      fields: areaField('st_text', S('عددها', 'Numbers'), S('مثلاً: 2 4 4 4 5 5 7 9', 'e.g. 2 4 4 4 5 5 7 9')),
      button: S('محاسبه', 'Calculate'),
      run: runStats
    },

    line: {
      title: S('معادله خط', 'Line Equation'),
      desc: S('چطور معادلهٔ خط گذرنده از دو نقطه را بنویسیم؟', 'How do we write the equation of the line through two points?'),
      help: S('ابتدا شیب را از m = (y₂ − y₁) ÷ (x₂ − x₁) حساب کن. بعد یکی از نقطه‌ها را در y = mx + b بگذار تا b به دست بیاید. اگر x₁ و x₂ برابر باشند، خط قائم است و معادلهٔ آن x = عدد است.',
              'First compute the slope from m = (y₂ − y₁) ÷ (x₂ − x₁). Then put one of the points into y = mx + b to find b. If x₁ and x₂ are equal the line is vertical and its equation is x = a number.'),
      fields: numField('lx1', S('x₁ (طول نقطهٔ اول)', 'x₁ (first point, x)'), 'x₁') + numField('ly1', S('y₁ (عرض نقطهٔ اول)', 'y₁ (first point, y)'), 'y₁') +
              numField('lx2', S('x₂ (طول نقطهٔ دوم)', 'x₂ (second point, x)'), 'x₂') + numField('ly2', S('y₂ (عرض نقطهٔ دوم)', 'y₂ (second point, y)'), 'y₂'),
      button: S('پیدا کردن معادلهٔ خط', 'Find the line'),
      run: runLine
    },
    simplify: {
      title: S('ساده کردن کسر', 'Simplify a Fraction'),
      desc: S('چطور یک کسر را ساده کنیم؟', 'How do we simplify a fraction?'),
      help: S('ب.م.م صورت و مخرج را پیدا کن و هر دو را بر آن تقسیم کن. مخرج نباید صفر باشد.', 'Find the GCD of the numerator and denominator and divide both by it. The denominator must not be zero.'),
      fields: numField('sn', S('صورت', 'Numerator'), S('مثلاً 18', 'e.g. 18')) + numField('sd', S('مخرج', 'Denominator'), S('مثلاً 24', 'e.g. 24')),
      button: S('ساده کن', 'Simplify'),
      run: runSimplify
    },
    geometry: {
      title: S('مساحت و محیط اشکال', 'Area and Perimeter'),
      desc: S('مساحت و محیط چطور حساب می‌شود؟', 'How do we find area and perimeter?'),
      help: S('شکل را انتخاب کن و اندازه‌ها را وارد کن. مثلاً مساحت مستطیل برابر طول × عرض و محیط آن ۲ × (طول + عرض) است.', 'Choose a shape and enter its measurements. For example the area of a rectangle is length × width and its perimeter is 2 × (length + width).'),
      fields: '<label>' + S('شکل', 'Shape') + '</label><select id="exShape">' + Object.keys(SHAPES).map(function (k) { return '<option value="' + k + '">' + SHAPES[k].fa + '</option>'; }).join('') + '</select><div id="exShapeFields"></div>',
      button: S('محاسبه', 'Calculate'),
      run: runGeometry,
      mount: mountGeometry
    },
    comb: {
      title: S('فاکتوریل، جایگشت و ترکیب', 'Factorial, Permutation and Combination'),
      desc: S('فاکتوریل، جایگشت و ترکیب چطور حساب می‌شوند؟', 'How are factorials, permutations and combinations computed?'),
      help: S('n! حاصل‌ضرب عددهای ۱ تا n است. جایگشت P(n, r) = n! ÷ (n − r)! و ترکیب C(n, r) = n! ÷ (r! × (n − r)!) است. اگر r را خالی بگذاری فقط n! حساب می‌شود.',
              'n! is the product of the numbers from 1 to n. Permutations are P(n, r) = n! ÷ (n − r)! and combinations are C(n, r) = n! ÷ (r! × (n − r)!). Leave r empty to get only n!.'),
      fields: numField('cn', S('n (تعداد کل)', 'n (total)'), S('مثلاً 5', 'e.g. 5')) + numField('cr', S('r (تعداد انتخاب، اختیاری)', 'r (chosen, optional)'), S('مثلاً 2', 'e.g. 2')),
      button: S('محاسبه', 'Calculate'),
      run: runComb
    },
    ratio: {
      title: S('قاعده سه‌تایی', 'Rule of Three'),
      desc: S('قاعدهٔ سه‌تایی چطور کار می‌کند؟', 'How does the rule of three work?'),
      help: S('اگر a به b متناسب باشد، c به x متناسب است. در تناسب مستقیم x = (b × c) ÷ a و در تناسب معکوس x = (a × b) ÷ c است.',
              'If a corresponds to b, then c corresponds to x. In direct proportion x = (b × c) ÷ a and in inverse proportion x = (a × b) ÷ c.'),
      fields: '<label>' + S('نوع تناسب', 'Type of proportion') + '</label><select id="rk"><option value="direct">' + S('مستقیم', 'Direct') + '</option><option value="inverse">' + S('معکوس', 'Inverse') + '</option></select>' +
              numField('ra', S('a (مقدار اول)', 'a (first value)'), S('مثلاً 3', 'e.g. 3')) + numField('rb', S('b (متناظر با a)', 'b (matches a)'), S('مثلاً 45', 'e.g. 45')) + numField('rc', S('c (مقدار دوم)', 'c (second value)'), S('مثلاً 5', 'e.g. 5')),
      button: S('حساب کن', 'Solve'),
      run: runRatio
    },
    system: {
      title: S('حل دستگاه دو معادله دو مجهول', 'Solve a 2×2 System'),
      desc: S('دستگاه دو معادله دو مجهول چطور حل می‌شود؟', 'How do we solve a system of two equations?'),
      help: S('دستگاه را به شکل a₁x + b₁y = c₁ و a₂x + b₂y = c₂ بنویس. اگر D = a₁b₂ − a₂b₁ صفر نباشد، x = Dₓ ÷ D و y = Dᵧ ÷ D است.',
              'Write the system as a₁x + b₁y = c₁ and a₂x + b₂y = c₂. If D = a₁b₂ − a₂b₁ is not zero, then x = Dₓ ÷ D and y = Dᵧ ÷ D.'),
      fields: numField('sya1', S('a₁ (ضریب x در معادلهٔ اول)', 'a₁ (x in the first equation)'), 'a₁') + numField('syb1', S('b₁ (ضریب y در معادلهٔ اول)', 'b₁ (y in the first equation)'), 'b₁') + numField('syc1', S('c₁ (عدد سمت راست معادلهٔ اول)', 'c₁ (right side of the first)'), 'c₁') +
              numField('sya2', S('a₂ (ضریب x در معادلهٔ دوم)', 'a₂ (x in the second equation)'), 'a₂') + numField('syb2', S('b₂ (ضریب y در معادلهٔ دوم)', 'b₂ (y in the second equation)'), 'b₂') + numField('syc2', S('c₂ (عدد سمت راست معادلهٔ دوم)', 'c₂ (right side of the second)'), 'c₂'),
      button: S('حل دستگاه', 'Solve the system'),
      run: runSystem
    },
    quadratic: {
      title: 'حل معادله درجه دوم',
      desc: 'چطور معادله ax² + bx + c = 0 را حل کنیم؟',
      help: 'ابتدا Δ = b² − 4ac را حساب کن. اگر Δ مثبت باشد دو ریشه، اگر صفر باشد یک ریشهٔ مضاعف و اگر منفی باشد ریشهٔ حقیقی نداریم. ریشه‌ها از x = (−b ± √Δ) ÷ 2a به دست می‌آیند.',
      fields: '<label>ضریب x² یعنی a</label><input id="exA" type="number" step="any" placeholder="مثلاً 1"><label>ضریب x یعنی b</label><input id="exB" type="number" step="any" placeholder="مثلاً -5"><label>عدد c</label><input id="exC" type="number" step="any" placeholder="مثلاً 6">',
      button: 'حل معادله',
      title2: 'حل معادله درجه دوم',
      run: runQuadratic
    },
    base: {
      title: 'تبدیل مبنای اعداد',
      desc: 'چطور عدد را از یک مبنا به مبنای دیگر ببریم؟',
      help: 'برای تبدیل به مبنای ۱۰، هر رقم را در توان مبنا ضرب و همه را جمع کن. برای تبدیل از مبنای ۱۰، عدد را پشت‌سرهم بر مبنا تقسیم کن و باقی‌مانده‌ها را از پایین به بالا بخوان.',
      fields: '<label>عدد</label><input id="exA" type="text" inputmode="text" autocomplete="off" placeholder="مثلاً 1011"><label>مبنای عدد</label><select id="exB"><option value="2">مبنای ۲ (دودویی)</option><option value="8">مبنای ۸ (هشت‌هشتی)</option><option value="10" selected>مبنای ۱۰ (دهدهی)</option><option value="16">مبنای ۱۶ (شانزدهی)</option></select>',
      button: 'تبدیل عدد',
      run: runBase
    }
  };

  function openTool(kind) {
    var cfg = TOOLS[kind];
    if (!cfg) return;
    var old = document.getElementById('extraToolPage');
    if (old) old.remove();
    var page = document.createElement('section');
    page.id = 'extraToolPage';
    page.className = 'page active';
    page.innerHTML = '<button class="back-button" type="button" id="extraBack">← بازگشت</button><h2>' + cfg.title +
      '</h2><details class="reveal-help"><summary>' + cfg.desc + '</summary><div class="help-content">' + cfg.help +
      '</div></details>' + cfg.fields + '<button class="action-button" type="button" id="extraRun">' + cfg.button +
      '</button><div class="result" id="extraResult" hidden></div>';
    document.querySelector('main').appendChild(page);
    document.querySelectorAll('.page').forEach(function (p) { if (p !== page) p.classList.remove('active'); });
    document.getElementById('extraBack').onclick = function () { page.remove(); window.showPage('home'); };
    document.getElementById('extraRun').onclick = function () {
      var res = cfg.run(), out = document.getElementById('extraResult');
      out.hidden = false;
      out.textContent = res.text;
      var oldLink = document.getElementById('graphLinkWrap'); if (oldLink) oldLink.remove();
      if (res.graph) {
        var gw = document.createElement('div'); gw.id = 'graphLinkWrap'; gw.style.margin = '10px 0';
        var ga = document.createElement('a'), qs = 'mode=' + res.graph.mode + '&a=' + encodeURIComponent(String(parseFloat(res.graph.a.toPrecision(10)))) + '&b=' + encodeURIComponent(String(parseFloat(res.graph.b.toPrecision(10)))) + (res.graph.mode === 'quad' ? '&c=' + encodeURIComponent(String(parseFloat(res.graph.c.toPrecision(10)))) : '');
        ga.href = '/function-grapher/?' + qs; ga.className = 'action-button'; ga.style.cssText = 'display:block;text-align:center;text-decoration:none';
        ga.textContent = t('نمودار را ببین', 'View the graph');
        gw.appendChild(ga); out.parentNode.insertBefore(gw, out.nextSibling);
      }
      if (res.detail) record(cfg.title, res.detail, res.result);
    };
    if (cfg.mount) cfg.mount(page);
    translateStatic(page);
    page.querySelectorAll('input').forEach(function (input) {
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); document.getElementById('extraRun').click(); }
      });
    });
  }
  window.openMathTool = openTool;
})();
