/* 2026-12-16 실장님: 드롭다운(select)·달력(input date)을 브라우저 기본 모양 대신 PLYSH 한 가지 디자인으로.
   모든 페이지 공통. 값을 고르면 원래 칸에 넣고 input·change 이벤트를 보내서 기존 코드는 그대로 동작.
   제외: multiple·size 있는 select, data-native 붙은 칸 */
(function () {
  if (window.__uiPick) return; window.__uiPick = 1;
  var css = '' +
    '.uip{position:fixed;z-index:3000;background:#fff;border:1px solid #e5e8eb;border-radius:16px;padding:8px;box-sizing:border-box;font-family:"Pretendard Variable",Pretendard,-apple-system,sans-serif;color:#191f28;font-kerning:normal;-webkit-font-smoothing:antialiased}' +
    '.uip.uil{min-width:220px;max-height:300px;overflow:auto;overscroll-behavior:contain}' +
    '.uip .uio{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;padding:0 10px;border-radius:10px;font-size:15px;line-height:1.35;cursor:pointer;white-space:nowrap}' +
    '.uip .uio:hover,.uip .uio.kb{background:#f2f4f6}.uip .uio.on{font-weight:700}.uip .uio.dis{color:#c4cad1;cursor:default;background:none}' +
    '.uip .uio svg{width:16px;height:16px;flex:none;color:#191f28;visibility:hidden}.uip .uio.on svg{visibility:visible}' +
    '.uip .uig{padding:10px 10px 4px;font-size:12px;font-weight:600;color:#8b95a1}' +
    '.uip.uic{width:300px;padding:14px}' +
    '.uip .uch{display:flex;align-items:center;justify-content:space-between;margin:0 0 8px}.uip .uch b{font-size:15px;font-weight:700;padding-left:4px}' +
    '.uip .uch span{display:flex;gap:4px}.uip .uch button,.uip .uft button{border:0;background:none;font:inherit;cursor:pointer;color:#4e5968}' +
    '.uip .uch button{width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center}.uip .uch button:hover{background:#f2f4f6}.uip .uch svg{width:18px;height:18px}' +
    '.uip .ucg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}' +
    '.uip .ucw{font-size:12px;font-weight:600;color:#8b95a1;height:28px;line-height:28px}.uip .ucw.su{color:#f04452}' +
    '.uip .ucd{height:36px;border:0;border-radius:10px;background:none;font:inherit;font-size:14px;font-weight:500;color:#191f28;cursor:pointer;font-variant-numeric:tabular-nums}' +
    '.uip .ucd:hover{background:#f2f4f6}.uip .ucd.ot{color:#c4cad1}.uip .ucd.su{color:#f04452}.uip .ucd.ot.su{color:#f8b4ba}' +
    '.uip .ucd.td{font-weight:800;box-shadow:inset 0 0 0 1.5px #191f28}.uip .ucd.on{background:#191f28;color:#fff;font-weight:700;box-shadow:none}' +
    '.uip .uft{display:flex;justify-content:space-between;margin-top:8px;padding:0 4px}.uip .uft button{height:32px;padding:0 8px;border-radius:8px;font-size:13.5px;font-weight:600}.uip .uft button:hover{background:#f2f4f6}' +
    'input[type=date]::-webkit-calendar-picker-indicator{opacity:0;cursor:pointer}' +
    '@media (max-width:520px){.uip.uic{width:calc(100vw - 24px)}.uip .ucd{height:42px}}';
  var st = document.createElement('style'); st.id = 'uipick-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var LF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  var RT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  var cur = null; // { el, pop }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function close() { if (cur) { cur.pop.remove(); cur = null; } }
  function fire(el, v) { if (el.value === v) { close(); return; } el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); close(); }
  function anchorOf(el) { var r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) { var p = el.closest('label') || el.parentElement; if (p) r = p.getBoundingClientRect(); } return r; }
  function place(pop, r) {
    document.body.appendChild(pop);
    var W = window.innerWidth, H = window.innerHeight, pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.max(12, Math.min(r.left, W - pw - 12)), top = r.bottom + 6;
    if (top + ph > H - 12 && r.top - ph - 6 > 12) top = r.top - ph - 6;
    if (top + ph > H - 12) top = Math.max(12, H - ph - 12);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  function skip(el) { return !el || el.disabled || el.hasAttribute('data-native') || el.closest('[data-native]'); }

  // ── 드롭다운 ──
  function openSel(el) {
    close(); var pop = document.createElement('div'); pop.className = 'uip uil'; pop.setAttribute('role', 'listbox');
    var h = '', i = 0, opts = [];
    [].forEach.call(el.children, function (c) {
      var add = function (o) { if (o.hidden || o.style.display === 'none') return; opts.push(o); h += '<div class="uio' + (o.selected ? ' on' : '') + (o.disabled ? ' dis' : '') + '" data-i="' + (opts.length - 1) + '"><span>' + esc(o.textContent) + '</span>' + CK + '</div>'; };
      if (c.tagName === 'OPTGROUP') { h += '<div class="uig">' + esc(c.label) + '</div>'; [].forEach.call(c.children, add); } else if (c.tagName === 'OPTION') add(c);
    });
    pop.innerHTML = h; var r = el.getBoundingClientRect(); pop.style.minWidth = Math.max(220, r.width) + 'px';
    place(pop, r); cur = { el: el, pop: pop, opts: opts, k: -1 };
    var on = pop.querySelector('.uio.on'); if (on) pop.scrollTop = on.offsetTop - pop.clientHeight / 2 + 20;
    pop.addEventListener('click', function (e) { var o = e.target.closest('.uio'); if (!o || o.classList.contains('dis')) return; fire(el, opts[+o.dataset.i].value); });
  }
  // ── 달력 ──
  var pad = function (n) { return ('0' + n).slice(-2); };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function openCal(el, view) {
    close(); var pop = document.createElement('div'); pop.className = 'uip uic';
    var v = el.value, base = view || (v ? new Date(v + 'T00:00:00') : new Date()), y = base.getFullYear(), m = base.getMonth(), today = ymd(new Date());
    var first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay()), h = '';
    h += '<div class="uch"><b>' + y + '년 ' + (m + 1) + '월</b><span><button type="button" data-mv="-1" aria-label="이전 달">' + LF + '</button><button type="button" data-mv="1" aria-label="다음 달">' + RT + '</button></span></div><div class="ucg">';
    '일월화수목금토'.split('').forEach(function (w, i) { h += '<div class="ucw' + (i === 0 ? ' su' : '') + '">' + w + '</div>'; });
    for (var k = 0; k < 42; k++) { var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + k), s = ymd(d);
      if (k === 35 && d.getMonth() !== m) break;
      h += '<button type="button" class="ucd' + (d.getMonth() !== m ? ' ot' : '') + (d.getDay() === 0 ? ' su' : '') + (s === today ? ' td' : '') + (s === v ? ' on' : '') + '" data-d="' + s + '">' + d.getDate() + '</button>'; }
    h += '</div><div class="uft"><button type="button" data-d="' + today + '">오늘</button>' + (el.required ? '' : '<button type="button" data-clr="1">지우기</button>') + '</div>';
    pop.innerHTML = h; place(pop, anchorOf(el)); cur = { el: el, pop: pop };
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.mv) return openCal(el, new Date(y, m + +b.dataset.mv, 1));
      if (b.dataset.clr) return fire(el, '');
      if (b.dataset.d) { var mn = el.min, mx = el.max; if ((mn && b.dataset.d < mn) || (mx && b.dataset.d > mx)) return; fire(el, b.dataset.d); }
    });
  }
  function hit(e) {
    var t = e.target; if (!t || !t.closest) return null;
    if (cur && cur.pop.contains(t)) return 'in';
    var s = t.closest('select'); if (s && !s.multiple && !(s.size > 1) && !skip(s)) return s;
    var d = t.closest('input[type=date]'); if (d && !skip(d) && !d.readOnly) return d;
    var l = t.closest('label'); if (l) { var di = l.querySelector('input[type=date]'); if (di && !skip(di) && !di.readOnly && (di.style.opacity === '0' || getComputedStyle(di).opacity === '0')) return di; }
    return null;
  }
  var lastTouch = 0;
  function onDown(e) {
    if (e.type === 'mousedown' && Date.now() - lastTouch < 800) { var h0 = hit(e); if (h0 && h0 !== 'in') e.preventDefault(); return; }
    var el = hit(e); if (el === 'in') return;
    if (!el) { close(); return; }
    e.preventDefault(); e.stopPropagation();
    if (cur && cur.el === el) { close(); return; }
    if (el.tagName === 'SELECT') openSel(el); else openCal(el);
  }
  document.addEventListener('mousedown', onDown, true);
  document.addEventListener('touchend', function (e) { lastTouch = Date.now(); var el = hit(e); if (el && el !== 'in') { onDown(e); } }, { capture: true, passive: false });
  document.addEventListener('click', function (e) { var el = hit(e); if (el && el !== 'in') { e.preventDefault(); } }, true);
  document.addEventListener('keydown', function (e) {
    if (!cur) { var a = document.activeElement; if (a && (e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown')) && ((a.tagName === 'SELECT' && !a.multiple && !skip(a)) || (a.type === 'date' && !skip(a) && e.key !== ' '))) { e.preventDefault(); a.tagName === 'SELECT' ? openSel(a) : openCal(a); } return; }
    if (e.key === 'Escape') { e.preventDefault(); var el = cur.el; close(); try { el.focus(); } catch (x) {} return; }
    if (cur.opts && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
      e.preventDefault(); var L = cur.pop.querySelectorAll('.uio:not(.dis)'); if (!L.length) return;
      var k = [].indexOf.call(L, cur.pop.querySelector('.uio.kb')); if (k < 0) k = [].indexOf.call(L, cur.pop.querySelector('.uio.on'));
      if (e.key === 'Enter') { if (k >= 0) L[k].click(); return; }
      k = Math.max(0, Math.min(L.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1))); [].forEach.call(L, function (x) { x.classList.remove('kb'); }); L[k].classList.add('kb'); L[k].scrollIntoView({ block: 'nearest' });
    }
  }, true);
  window.addEventListener('resize', close);
  document.addEventListener('scroll', function (e) { if (cur && !cur.pop.contains(e.target)) close(); }, true);
  window.uiPickClose = close;
})();
