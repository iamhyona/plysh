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
  var api = { parse: parse, join: join, fields: Object.keys(P) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpecParts = api;
})(typeof window !== 'undefined' ? window : this);
