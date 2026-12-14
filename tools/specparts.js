/* 사양서 한 칸 값 ↔ 나눈 칸 변환 (2026-12-14 R-L4)
   시트에는 지금처럼 합쳐진 한 칸 값으로 저장하고, 화면에서는 칸을 나눠 보여 준다.
   parse(필드, 문자열) → { ok, parts } : 칸으로 나눔. 못 나누면 ok:false (원문은 호출하는 쪽에서 그대로 보존)
   join(필드, parts) → 문자열 : 시트에 쓰는 한 칸 값. 나눈 뒤 합친 값이 원문과 다르면 parse가 ok:false를 돌려준다(원문 보존 보장).
   필드: paper(용지·평량) · coat(코팅) · print(인쇄) · size(판형·쪽수) */
(function (root) {
  var SIDE = '전면|후면|단면|양면';
  var P = {
    paper: {
      re: /^(.*?)\s*\/\s*([\d,]+(?:\.\d+)?)(g?)(\s*\(.*\))?$/,
      re2: /^(.*?[^\s\d,.])\s+([\d,]+(?:\.\d+)?)(g?)(\s*\(.*\))?$/,
      make: function (m, sep) { return { kind: m[1], wt: m[2], g: m[3], note: m[4] || '', sep: sep }; },
      join: function (p) { return p.kind + (p.sep === 'sp' ? ' ' : ' / ') + p.wt + p.g + p.note; }
    },
    coat: {
      re: new RegExp('^(?:(' + SIDE + ')( ?[\\/-] ?))?(.+?)(?:( ?)\\((\\d+)%\\))?$'),
      make: function (m) { return { side: m[1] || '', sep: m[2] || '', kind: m[3], pct: m[5] || '', gap: m[4] || '' }; },
      join: function (p) { return p.side + p.sep + p.kind + (p.pct ? p.gap + '(' + p.pct + '%)' : ''); }
    },
    print: {
      re: /^(?:([^\d\s(][^\d(]*?)([ -]?))?(\d)\/(\d)(?:( ?)\((.*)\)| \/ (.+))?$/,
      make: function (m) { return { method: m[1] || '', msep: m[2] || '', front: m[3], back: m[4], gap: m[5] || '', color: m[6] != null ? m[6] : (m[7] || ''), hasColor: m[6] != null || m[7] != null, slash: m[7] != null }; },
      join: function (p) { return (p.method ? p.method + p.msep : '') + p.front + '/' + p.back + (p.hasColor ? (p.slash ? ' / ' + p.color : p.gap + '(' + p.color + ')') : ''); }
    },
    size: {
      re: /^(?:\(([^)]*)\) ?)?(?:(\d+[장매]) ?\/ ?)?(?:(약 ?)?(\d+(?:\.\d+)?)( ?[xX×] ?)(\d+(?:\.\d+)?)(mm)?)?(?:( ?\/ ?)?(\d+)p)?$/,
      make: function (m) { return { basis: m[1] == null ? '' : m[1], hasBasis: m[1] != null, sheets: m[2] || '', about: m[3] || '', w: m[4] || '', x: m[5] || '', h: m[6] || '', mm: m[7] || '', psep: m[8] || '', pages: m[9] || '' }; },
      join: function (p) { return (p.hasBasis ? '(' + p.basis + ') ' : '') + (p.sheets ? p.sheets + ' / ' : '') + (p.w ? p.about + p.w + p.x + p.h + p.mm : '') + (p.pages ? ((p.w ? (p.psep || ' / ') : '') + p.pages + 'p') : ''); }
    }
  };
  function tryParse(f, s) {
    var d = P[f]; if (!d) return null;
    var m = d.re.exec(s), sep = '/';
    if (!m && d.re2) { m = d.re2.exec(s); sep = 'sp'; }
    if (!m || !s) return null;
    var parts = d.make(m, sep);
    return d.join(parts) === s ? parts : null;
  }
  /* 항상 원문을 잃지 않는다: 칸으로 못 나누면 free:true — 원문 그대로 '직접 입력' 칸에 두고, join도 원문을 그대로 돌려준다.
     '-' · 빈 값은 blank:true (시트에 '-'로 적혀 있으면 그대로 '-'로 돌려줌) */
  function parse(f, s) {
    s = s == null ? '' : String(s);
    if (s === '' || s === '-') return { ok: true, blank: true, free: false, parts: { raw: s }, raw: s };
    var parts = tryParse(f, s);
    return parts ? { ok: true, blank: false, free: false, parts: parts, raw: s } : { ok: true, blank: false, free: true, parts: { raw: s }, raw: s };
  }
  function join(f, parts) { if (parts && parts.raw != null && !('kind' in parts || 'side' in parts || 'front' in parts || 'w' in parts || 'pages' in parts)) return parts.raw; return P[f].join(parts); }

  /* ───── 공용 입력 칸 (사양서 수정 · 지류도우미 사양서 작성이 같이 씀) ─────
     SpecParts.open({ field, value, kinds, title, onDone }) — 칸을 나눠 입력하고 합친 한 칸 값을 onDone(문자열)로 돌려준다.
     값을 안 바꾸고 닫으면 onDone을 부르지 않음(원문 그대로). 못 나눈 값은 '직접 입력' 한 칸에 원문 그대로. */
  var CSS = '#spx{position:fixed;inset:0;z-index:300;background:rgba(25,31,40,.45);display:flex;align-items:center;justify-content:center;font-family:Pretendard,"Pretendard Variable",system-ui,sans-serif}' +
    '#spx .box{background:#fff;border-radius:20px;width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 48px);overflow:auto;padding:20px}' +
    '@media(max-width:759px){#spx{align-items:flex-end}#spx .box{width:100%;border-radius:20px 20px 0 0;max-height:86vh;padding:12px 16px 24px}}' +
    '#spx .hd{display:flex;align-items:center;justify-content:space-between;margin:0 0 16px}#spx .hd b{font-size:18px;font-weight:700;color:#191f28}' +
    '#spx .x{width:40px;height:40px;border-radius:50%;border:0;background:#191f28;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}#spx .x svg{width:20px;height:20px}' +
    '#spx label{display:block;font-size:13px;font-weight:600;color:#8b95a1;margin:0 0 8px}#spx .g{margin:0 0 18px}' +
    '#spx input{width:100%;box-sizing:border-box;height:46px;border:0;border-radius:12px;background:#f2f4f6;padding:0 14px;font:inherit;font-size:15px;color:#191f28;outline:0}#spx input:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #4e5968}' +
    '#spx .cs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}#spx .cs button{height:36px;padding:0 16px;border:0;border-radius:10px;background:#f2f4f6;color:#4e5968;font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}#spx .cs button.on{background:#191f28;color:#fff}' +
    '#spx .r2{display:grid;grid-template-columns:1fr 1fr;gap:12px}#spx .r2 .g{margin:0 0 18px}' +
    '#spx .nt{font-size:13px;color:#8b95a1;margin:0 0 16px;line-height:1.5}' +
    '#spx .ok{width:100%;height:46px;border:0;border-radius:12px;background:#191f28;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}#spx .pv{font-size:13px;color:#4e5968;background:#f2f4f6;border-radius:12px;padding:10px 14px;margin:0 0 14px;word-break:keep-all}';
  var XIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var LAY = {
    paper: { n: '용지 · 평량', f: [['kind', '지종 (제지사 포함)', 'in', 'kinds'], ['detail', '컬러 · 세부', 'in'], ['wt', '평량 (g)', 'chips', ['80', '100', '120', '150', '180', '200', '250', '300', '350', '400']]] },
    coat: { n: '코팅', f: [['side', '면', 'chips', ['전면', '후면', '단면', '양면']], ['kind', '종류', 'in', 'kinds'], ['pct', '비율 (%)', 'in']] },
    print: { n: '인쇄', f: [['method', '방식', 'in', 'kinds'], ['front', '앞면 도수', 'chips', ['0', '1', '2', '3', '4', '5', '6']], ['back', '뒷면 도수', 'chips', ['0', '1', '2', '3', '4', '5', '6']], ['color', '색', 'in']] },
    size: { n: '판형 · 쪽수', f: [['basis', '기준', 'in'], ['w', '가로 (mm)', 'in'], ['h', '세로 (mm)', 'in'], ['pages', '쪽수 (p)', 'in']] }
  };
  function toEd(f, parts) {
    var o = {}; for (var k in parts) o[k] = parts[k];
    if (f === 'paper') { var m = /^(.*?)\s+(\([^)]*\))$/.exec(o.kind || ''); o.detail = m ? m[2].replace(/^\(|\)$/g, '') : ''; if (m) o.kind = m[1]; o.wt = o.wt || ''; }
    return o;
  }
  function fromEd(f, o, base) {
    var p = {}, d = function (k, v) { if (p[k] === undefined) p[k] = v; };
    for (var k in base) p[k] = base[k]; for (var k2 in o) p[k2] = o[k2];
    if (f === 'paper') { p.kind = (o.kind || '').trim() + (o.detail ? ' (' + o.detail.trim() + ')' : ''); p.wt = o.wt || ''; d('g', 'g'); d('sep', '/'); d('note', ''); }
    if (f === 'coat') { d('sep', ' / '); if (!p.side) p.sep = ''; d('gap', ' '); d('pct', ''); p.kind = p.kind || ''; }
    if (f === 'print') { p.front = p.front || '0'; p.back = p.back || '0'; d('msep', p.method ? ' ' : ''); p.hasColor = !!(o.color || '').trim(); d('gap', ' '); if (!p.hasColor) p.color = ''; d('slash', false); d('method', ''); }
    if (f === 'size') { p.hasBasis = !!(o.basis || '').trim(); d('x', 'x'); d('psep', ' / '); d('sheets', ''); d('about', ''); d('mm', ''); p.w = p.w || ''; p.h = p.h || ''; p.pages = p.pages || ''; p.basis = p.basis || ''; }
    return p;
  }
  function open(opt) {
    var f = opt.field, L = LAY[f]; if (!L) return false; close();
    var raw = opt.value == null ? '' : String(opt.value), r = parse(f, raw), free = r.free, ed = free ? { raw: raw } : toEd(f, r.blank ? {} : r.parts), base = r.blank || free ? {} : r.parts;
    if (r.blank) ed = {};
    var st = document.createElement('style'); st.id = 'spxCss'; if (!document.getElementById('spxCss')) { st.textContent = CSS; document.head.appendChild(st); }
    var el = document.createElement('div'); el.id = 'spx';
    function cur() { if (free) return ed.raw || ''; if (r.blank && !Object.keys(ed).some(function (k) { return ed[k] !== '' && ed[k] != null; })) return raw; return join(f, fromEd(f, ed, base)); }
    function draw() {
      var h = '<div class="box"><div class="hd"><b>' + esc(opt.title || L.n) + '</b><button class="x" type="button" aria-label="닫기">' + XIC + '</button></div>';
      if (free) h += '<div class="nt">칸으로 나눌 수 없는 값이라 원문 그대로 둡니다. 아래에서 직접 고칠 수 있어요</div><div class="g"><label>직접 입력</label><input data-k="raw" value="' + esc(ed.raw) + '"></div>';
      else L.f.forEach(function (c) {
        var k = c[0], v = ed[k] == null ? '' : ed[k], grp = (c[1] === '가로 (mm)' || c[1] === '평량 (g)') ? '' : '';
        h += '<div class="g"><label>' + c[1] + '</label><input data-k="' + k + '" value="' + esc(v) + '" inputmode="' + (c[2] === 'in' && /가로|세로|쪽수|비율/.test(c[1]) ? 'decimal' : 'text') + '">' +
          (c[2] === 'chips' ? '<div class="cs">' + c[3].map(function (x) { return '<button type="button" data-k="' + k + '" data-v="' + esc(x) + '" class="' + (String(v) === x ? 'on' : '') + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') +
          (c[3] === 'kinds' && opt.kinds && opt.kinds[k] ? '<div class="cs">' + opt.kinds[k].slice(0, 24).map(function (x) { return '<button type="button" data-k="' + k + '" data-v="' + esc(x) + '" class="' + (String(v) === x ? 'on' : '') + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '</div>';
      });
      h += '<div class="pv">시트에 들어가는 값: <b>' + esc(cur() || '-') + '</b></div><button class="ok" type="button">확인</button></div>';
      el.innerHTML = h; bind();
    }
    function bind() {
      el.querySelector('.x').onclick = close;
      el.querySelectorAll('input[data-k]').forEach(function (i) { i.oninput = function () { ed[i.dataset.k] = i.value; el.querySelector('.pv b').textContent = cur() || '-'; }; });
      el.querySelectorAll('.cs button').forEach(function (b) { b.onclick = function () { ed[b.dataset.k] = (ed[b.dataset.k] === b.dataset.v && LAY[f].f.some(function (c) { return c[0] === b.dataset.k && c[2] === 'chips' && c[0] !== 'wt'; })) ? '' : b.dataset.v; var sc = el.querySelector('.box').scrollTop; draw(); el.querySelector('.box').scrollTop = sc; }; });
      el.querySelector('.ok').onclick = function () { var v = cur(); close(); if (v !== raw && !(raw === '' && v === '') && !(raw === '-' && v === '')) opt.onDone && opt.onDone(v); };
    }
    el.onmousedown = function (e) { if (e.target === el) close(); };
    document.body.appendChild(el); draw(); return true;
  }
  function close() { var e = document.getElementById('spx'); if (e) e.remove(); }
  /* 열 이름 → 필드 */
  function fieldOf(head) { head = String(head || ''); if (/^(인쇄|인쇄 ?방식|인쇄[ -]?(전|후|도수))/.test(head) || /인쇄.*(도수|방식)/.test(head)) return 'print'; if (/코팅/.test(head)) return 'coat'; if (/용지|평량/.test(head)) return 'paper'; if (/판형|쪽수|장수/.test(head)) return 'size'; return ''; }
  var api = { parse: parse, join: join, fields: Object.keys(P), open: open, close: close, fieldOf: fieldOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpecParts = api;
})(typeof window !== 'undefined' ? window : this);
