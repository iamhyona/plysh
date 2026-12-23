/* PLYSH 문자 검수 보강 (2026-12-23 실장님)
   행갈이 · 날짜 · 공휴일 · 대소문자 규칙 · 작업용 글자 · 번역 빠짐 · 목록 번호 · 기호와 단위 · 연락처 · 라벨 문구 · 리걸 연도 · 발매일 · 사양서 비교 · 이름 자동 등록 · 한국어 전체 맞춤법 · 한자 섞임
   글자는 기기 안에서만 읽고 밖으로 보내지 않는다. 확실한 오류는 오탈자 · 경고, 아닐 수도 있는 것은 조언(의심)으로 나눈다. */
(function () {
'use strict';
var H = null, HG = /[가-힣]/, LAT = /[A-Za-z]/, DW = '일월화수목금토';
var CDN = 'https://cdn.jsdelivr.net/npm/dictionary-ko@2.0.0/';
function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
function cut(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); n = n || 28; return s.length > n ? s.slice(0, n) + '…' : s; }
function q(s, n) { return '“' + cut(s, n) + '”'; }
function lev(a, b) { var d = [], i, j; for (i = 0; i <= a.length; i++) d[i] = [i]; for (j = 1; j <= b.length; j++) d[0][j] = j; for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
function jong(c) { var k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? -1 : k % 28; }   // 받침 번호 (ㄴ 4 · ㄹ 8 · ㅂ 17)
function isEn(w) { var E = window.PLYSH_ENW; return !!E && (E.has(w.toLowerCase()) || E.has(w.toLowerCase().replace(/['’]s$/, ''))); }

/* 줄 모으기 + 바로 아랫줄 잇기 */
function collect(R) {
  var all = [];
  R.pages.forEach(function (P) {
    var S = H.segsOf(P); S.forEach(function (s) { s.P = P; s.nx = s.pv = null; all.push(s); });
    S.forEach(function (s, i) {
      if (s.nx || !s.t.trim()) return; var best = null;
      for (var j = i + 1; j < S.length && j < i + 60; j++) {
        var o = S[j], gap = s.b[1] - o.b[3]; if (o.pv || !o.t.trim()) continue; if (gap > s.z * 1.3) break; if (gap < -s.z * 0.35 || Math.abs(o.z - s.z) > s.z * 0.12) continue;
        var ov = Math.min(s.b[2], o.b[2]) - Math.max(s.b[0], o.b[0]); if (ov < Math.min(s.b[2] - s.b[0], o.b[2] - o.b[0]) * 0.5) continue;
        if (!best || o.b[3] > best.b[3]) best = o;
      }
      if (best) { s.nx = best; best.pv = s; }
    });
  });
  var blocks = []; all.forEach(function (s) { if (s.pv || !s.t.trim()) return; var B = [], c = s; while (c) { B.push(c); c = c.nx; } blocks.push(B); });
  return { all: all, blocks: blocks };
}
function hit(s, i, n, txt, more) { var h = { P: s.P, b: H.subBox(s, Math.max(0, i), Math.max(1, n)), s: txt != null ? txt : s.t.substr(i, n) }; if (more) Object.keys(more).forEach(function (k) { h[k] = more[k]; }); return h; }
function out(code, sev, title, fix, hits, det, sus, cat) {
  var by = {}; hits.forEach(function (h) { (by[h.P.i] = by[h.P.i] || []).push(h); });
  Object.keys(by).forEach(function (pi) { var L = by[pi]; H.issue({ page: +pi, sev: sev, cat: cat || 'text', code: code, title: title, detail: det(L), fix: typeof fix === 'function' ? fix(L) : fix, boxes: L.map(function (h) { return h.b; }).filter(Boolean).slice(0, 40), items: L.map(function (h) { return { b: h.b, t: det([h]) }; }), sus: !!sus }); });
}
function lst(L, f, n) { var a = uniq(L.map(f)); return a.slice(0, n || 4).join(', ') + (a.length > (n || 4) ? ' 외 ' + (a.length - (n || 4)) + '곳' : ''); }

/* ── 1) 행갈이 ── */
var JOSA = /^(을|를|은|는|에|에서|에게|께서|으로|로|와|과|도|의|까지|부터|처럼|만큼|이나|이라|라고|이라고|니다|습니다|입니다|합니다|됩니다|십시오|시오|하십시오|어요|아요|세요|예요|이에요|네요|지요|군요|는데|지만|면서|거나|도록|다)$/;
function breaks(C) {
  var hy = [], hyq = [], sp = [], ko = [];
  C.all.forEach(function (s) {
    var n = s.nx; if (!n || s.trk || n.trk) return;
    var a = s.t.replace(/\s+$/, ''), b = n.t.replace(/^\s+/, ''), off = n.t.length - b.length, soft = s.P.paste && /\s$/.test(s.t); if (soft) return;
    var m = a.match(/([A-Za-z]{2,})[-‐‑\u00ad]$/), f = b.match(/^[A-Za-z]{2,}/);
    if (m && f) {
      var j = m[1] + f[0], h = hit(s, a.length - m[1].length - 1, m[1].length + 1, m[1] + '- / ' + f[0], { to: j });
      if (/^[A-Z][a-z]/.test(f[0]) || !isEn(j) && isEn(m[1]) && isEn(f[0])) { h.to = m[1] + '-' + f[0]; hyq.push(h); } else if (isEn(j) || !window.PLYSH_ENW) hy.push(h); else hyq.push(h);
      return;
    }
    m = a.match(/(?:^|[^A-Za-z'’])([A-Za-z]{1,})$/); f = b.match(/^[a-z]{2,}/);
    if (m && f && window.PLYSH_ENW && m[1].length + f[0].length > 4) {
      var A = m[1], B = f[0]; if (isEn(A + B) && (!isEn(A) && !/^(I|a)$/i.test(A) || !isEn(B)) && A !== A.toUpperCase()) sp.push(hit(s, a.length - A.length, A.length, A + ' / ' + B, { to: A + B }));
      return;
    }
    if (/\s$/.test(s.t) || !HG.test(a.slice(-1)) || !HG.test(b.charAt(0))) return;
    var la = a.match(/[가-힣]+$/)[0], fb = b.match(/^[가-힣]+/)[0], bad = JOSA.test(fb) && !(fb === '의' && 0);
    if (!bad && C.sp) bad = !C.sp(la) && C.sp(la + fb) || C.sp(la + fb) && !C.sp(fb);
    if (bad) ko.push(hit(s, a.length - la.length, la.length, la + ' / ' + fb, { to: la + fb, n: n, ni: off }));
  });
  var det = function (L) { return lst(L, function (h) { return '“' + h.s + '” → ' + h.to; }); };
  out('hyline', 'warn', '영어 단어가 하이픈으로 나뉘어 줄이 바뀌었어요', '단어가 안 잘리게 다음 줄로 넘기기 (인디자인 단락 › 하이픈 넣기 끄기)', hy, det);
  out('hylineq', 'adv', '줄 끝 하이픈 확인', '원래 하이픈이 있는 단어면 그대로 두기', hyq, det, true);
  out('hyline', 'warn', '영어 단어 중간에서 줄이 바뀌었어요', '단어가 안 잘리게 다음 줄로 넘기기', sp, det);
  out('kosplit', 'warn', '낱말 중간에서 줄이 바뀌었어요', '낱말이 안 잘리게 띄어쓰기 자리에서 줄 바꾸기', ko, det);
}

/* ── 2) 날짜 · 요일 ── */
var EM = 'JANUARY FEBRUARY MARCH APRIL MAY JUNE JULY AUGUST SEPTEMBER OCTOBER NOVEMBER DECEMBER'.split(' '), ED = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
var MR = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?', WR = '((?:Sun|Mon|Tue|Tues|Wed|Wednes|Thu|Thur|Thurs|Fri|Sat|Satur)(?:day)?)\\.?';
var KW = '(?:\\s*[(（\\[]\\s*([일월화수목금토])(?:요일)?\\s*[)）\\]]|\\s*([일월화수목금토])요일|\\s*[,(（]?\\s*\\b(' + 'SUN|MON|TUE|WED|THU|FRI|SAT' + ')(?:DAY|SDAY|NESDAY|RSDAY|URDAY)?\\b\\.?[)）]?)?';
function mon(x) { for (var i = 0; i < 12; i++) if (EM[i].slice(0, 3) === x.slice(0, 3).toUpperCase()) return i + 1; }
function dow(m, i) { if (m[i]) return DW.indexOf(m[i]); if (m[i + 1]) return DW.indexOf(m[i + 1]); if (m[i + 2]) return ED.indexOf(m[i + 2].toUpperCase().slice(0, 3)); return null; }
var DATES = [
  { re: new RegExp('((?:19|20)\\d{2})(\\s*[.\\-/년]\\s*)(\\d{1,2})(\\s*[.\\-/월]\\s*)(\\d{1,2})(?!\\d)\\s*(일(?!요일)|\\.)?' + KW, 'gi'), f: function (m) { return { y: +m[1], m: +m[3], d: +m[5], w: dow(m, 7), k: /년/.test(m[2]) ? '2027년 1월 5일' : (/\s/.test(m[2]) ? '2027. 1. 5.' : '2027' + m[2].trim() + (/^0/.test(m[3]) || /^0/.test(m[5]) ? '01' + m[4].trim() + '05' : +m[3] > 9 && +m[5] > 9 ? '**' : '1' + m[4].trim() + '5')) }; } },
  { re: /(\d{2})\.\s?(\d{1,2})\.\s?(\d{1,2})\.?\s*[(（]\s*([일월화수목금토])(?:요일)?\s*[)）]/g, f: function (m) { return { y: 2000 + +m[1], m: +m[2], d: +m[3], w: DW.indexOf(m[4]) }; } },
  { re: new RegExp('(\\d{1,2})\\s*월\\s*(\\d{1,2})\\s*일' + KW, 'gi'), f: function (m) { return { m: +m[1], d: +m[2], w: dow(m, 3) }; } },
  { re: /(\d{1,2})[.\/]\s?(\d{1,2})\.?\s*[(（]\s*([일월화수목금토])(?:요일)?\s*[)）]/g, f: function (m) { return { m: +m[1], d: +m[2], w: DW.indexOf(m[3]) }; } },
  { re: new RegExp('(?:\\b' + WR + ',?\\s+)?\\b' + MR + '\\s*(\\d{1,2})(?:st|nd|rd|th)?(?!\\d)(?:,?\\s*((?:19|20)\\d{2}))?(?:\\s*[(,]?\\s*' + WR + '\\)?)?', 'gi'), f: function (m) { var w = m[1] || m[5]; return { m: mon(m[2]), d: +m[3], y: m[4] ? +m[4] : 0, w: w ? ED.indexOf(w.toUpperCase().slice(0, 3)) : null }; } },
  { re: new RegExp('(?:\\b' + WR + ',?\\s+)?\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+' + MR + ',?\\s+((?:19|20)\\d{2})', 'gi'), f: function (m) { return { d: +m[2], m: mon(m[3]), y: +m[4], w: m[1] ? ED.indexOf(m[1].toUpperCase().slice(0, 3)) : null }; } },
  { re: /(?:((?:19|20)\d{2})\s*年\s*)?(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*(?:[(（]\s*(?:([日月火水木金土])(?:曜日?)?|(?:周|週|星期)([日一二三四五六]))\s*[)）])?/g, f: function (m) { return { y: +m[1] || 0, m: +m[2], d: +m[3], w: m[4] ? '日月火水木金土'.indexOf(m[4]) : m[5] ? '日一二三四五六'.indexOf(m[5]) : null }; } }
];
function datesIn(t) {
  var used = [], L = [];
  DATES.forEach(function (D) { var re = new RegExp(D.re.source, D.re.flags), m; while ((m = re.exec(t))) {
    var a = m.index, b = a + m[0].replace(/[\s,(]+$/, '').length; if (/[\d.]/.test(t.charAt(a - 1)) && /^\d/.test(m[0])) continue;
    if (used.some(function (u) { return a < u[1] && b > u[0]; })) continue; var o = D.f(m); if (!o.m && o.m !== 0) continue; used.push([a, b]); o.i = a; o.n = b - a; o.s = t.slice(a, b).trim(); L.push(o); } });
  return L.sort(function (x, y) { return x.i - y.i; });
}
function dim(y, m) { return new Date(y || 2028, m, 0).getDate(); }
var HOLN = [[/신정|새해\s*첫날|New Year['’]?s Day/i, '신정'], [/설날|구정|Seollal|Lunar New Year/i, '설날'], [/삼일절|3\s*[·.]\s*1\s*절|Independence Movement Day/i, '삼일절'], [/노동절|근로자의\s*날|Labou?r Day/i, '노동절'], [/어린이날|Children['’]?s Day/i, '어린이날'], [/부처님\s*오신\s*날|석가\s*탄신일|Buddha['’]?s Birthday/i, '부처님오신날'], [/현충일|Memorial Day/i, '현충일'], [/제헌절|Constitution Day/i, '제헌절'], [/광복절|Liberation Day/i, '광복절'], [/추석|한가위|Chuseok/i, '추석'], [/개천절|National Foundation Day/i, '개천절'], [/한글\s*날|Hangeul Day/i, '한글날'], [/성탄절|크리스마스(?!\s*이브)|Christmas(?!\s*Eve)(?:\s*Day)?/i, '성탄절'], [/대체\s*공휴일|Substitute Holiday/i, '대체공휴일'],
  [/식목일/, '식목일', 4, 5], [/어버이날/, '어버이날', 5, 8], [/스승의\s*날/, '스승의날', 5, 15], [/발렌타인\s*데이|밸런타인\s*데이|Valentine['’]?s Day/i, '밸런타인데이', 2, 14], [/화이트\s*데이|White Day/i, '화이트데이', 3, 14], [/할로윈|핼러윈|Halloween/i, '핼러윈', 10, 31], [/크리스마스\s*이브|Christmas Eve/i, '크리스마스이브', 12, 24], [/국군의\s*날/, '국군의날', 10, 1]];
var FIX = { '신정': [1, 1], '삼일절': [3, 1], '노동절': [5, 1], '어린이날': [5, 5], '현충일': [6, 6], '제헌절': [7, 17], '광복절': [8, 15], '개천절': [10, 3], '한글날': [10, 9], '성탄절': [12, 25] };
function holDays(y, n, rest) { // 그 해 그 이름의 날짜들 (연휴라고 쓴 글이면 연휴 날도)
  var h = H.korHolidays(y), L = []; Object.keys(h).forEach(function (k) { if (h[k].split('·').some(function (v) { return v === n || rest && v === n + ' 연휴'; })) { var p = k.split('-'); L.push([+p[1], +p[2]]); } }); return L;
}
function dates(R, C) {
  var years = {}, D = [];
  C.all.forEach(function (s) { (s.t.match(/(?:^|[^\d])(20[2-4]\d)(?!\d)/g) || []).forEach(function (x) { x = x.replace(/\D/g, ''); if (x.length === 4 && !/©|℗|Ⓟ|Ⓒ|\([cp]\)|copyright/i.test(s.t)) years[x] = (years[x] || 0) + 1; }); });
  ((R.title || '') + ' ').replace(/20[2-4]\d/g, function (x) { years[x] = 1; }); var YS = Object.keys(years).map(Number);
  C.all.forEach(function (s) { s.dt = datesIn(s.t); s.dt.forEach(function (d) { d.sg = s; D.push(d); }); });
  var bad = [], wk = [], wq = [], rg = [], hw = [], hn = [], fm = {};
  D.forEach(function (d) {
    var h = hit(d.sg, d.i, d.n, d.s);
    if (d.m < 1 || d.m > 12 || d.d < 1 || d.d > dim(d.y, d.m) || !d.y && d.m === 2 && d.d === 29 && YS.length && YS.every(function (y) { return dim(y, 2) < 29; })) { h.to = d.m < 1 || d.m > 12 ? d.m + '월은 없음' : d.m + '월은 ' + dim(d.y || YS[0], d.m) + '일까지'; d.bad = 1; bad.push(h); return; }
    if (d.k && !/\*\*/.test(d.k)) (fm[d.k] = fm[d.k] || []).push(h);
    if (d.w == null || d.w < 0) return;
    var of = function (y) { return new Date(y, d.m - 1, d.d).getDay(); };
    if (d.y) { if (of(d.y) !== d.w) { h.to = d.y + '년 ' + d.m + '월 ' + d.d + '일은 ' + DW[of(d.y)] + '요일'; wk.push(h); } }
    else if (YS.length) { if (!YS.some(function (y) { return of(y) === d.w; })) { h.to = YS.slice(0, 2).map(function (y) { return y + '년이면 ' + DW[of(y)] + '요일'; }).join(', '); wq.push(h); } }
  });
  C.all.forEach(function (s) { // 기간: 끝이 시작보다 앞
    for (var i = 1; i < s.dt.length; i++) { var a = s.dt[i - 1], b = s.dt[i]; if (a.bad || b.bad || !/^\s*[~∼〜–—-]\s*$/.test(s.t.slice(a.i + a.n, b.i).replace(/[)）.]/g, ''))) continue; if (!a.y) continue; var by = b.y || a.y; if (by * 1e4 + b.m * 100 + b.d < a.y * 1e4 + a.m * 100 + a.d) rg.push(hit(s, a.i, b.i + b.n - a.i, null)); }
    // 공휴일 이름과 날짜
    if (!s.dt.length) return; var N = []; HOLN.forEach(function (x) { var m = s.t.match(x[0]); if (m) N.push({ n: x[1], i: m.index, l: m[0].length, s: m[0], md: x[2] ? [x[2], x[3]] : FIX[x[1]] }); });
    N = N.filter(function (a) { return !N.some(function (b) { return b !== a && b.i <= a.i && b.i + b.l >= a.i + a.l && b.l > a.l; }); }).sort(function (a, b) { return a.i - b.i; });
    var dd = s.dt.filter(function (d) { return !d.bad; }); if (!N.length || N.length !== dd.length) return;
    N.forEach(function (n, i) {
      var d = dd[i], y = d.y || (YS.length === 1 ? YS[0] : 0), rest = /연휴|holiday/i.test(s.t), sub = /대체/.test(s.t) && n.n !== '대체공휴일', E;
      if (n.md && !sub) E = [n.md]; else if (sub) { if (!y) return; E = holDays(y, '대체공휴일').concat(holDays(y, n.n)); } else if (y) E = holDays(y, n.n, rest); else return;
      if (n.n === '노동절' && y && y < 2026) return; if (!E.length || E.some(function (e) { return e[0] === d.m && e[1] === d.d; })) return;
      hw.push(hit(s, Math.min(n.i, d.i), Math.max(n.i + n.l, d.i + d.n) - Math.min(n.i, d.i), n.s + ' ' + d.s, { to: (y && !n.md ? y + '년 ' : '') + n.n + '은 '.replace('은', jong(n.n.slice(-1)) ? '은' : '는') + E.slice(0, 4).map(function (e) { return e[0] + '월 ' + e[1] + '일'; }).join(', ') }));
    });
  });
  C.all.forEach(function (s) { [[/석가\s*탄신일/, '부처님오신날'], [/근로자의\s*날/, '노동절 (2026년부터)'], [/구정/, '설날']].forEach(function (x) { var m = s.t.match(x[0]); if (m) hn.push(hit(s, m.index, m[0].length, m[0], { to: x[1] })); }); });
  var det = function (L) { return lst(L, function (h) { return '“' + h.s + '” ' + h.to; }); };
  out('dateerr', 'err', '없는 날짜예요', '날짜 고치기', bad, det);
  out('dateerr', 'err', '날짜와 요일이 안 맞아요', '날짜나 요일 고치기', wk, det);
  out('dateq', 'adv', '날짜와 요일 확인', '연도가 안 적혀 있어 문서 안 연도로 봄. 다른 해 날짜면 그대로 두기', wq, det, true);
  out('dateerr', 'err', '기간의 끝이 시작보다 앞이에요', '시작일과 종료일 확인', rg, function (L) { return lst(L, function (h) { return q(h.s, 40); }); });
  out('holwrong', 'err', '공휴일 · 기념일 날짜가 안 맞아요', '날짜나 이름 고치기 (음력 명절 · 대체공휴일은 그 해 기준으로 계산)', hw, det);
  out('holname', 'adv', '지금은 다른 이름을 쓰는 날이에요', '정식 이름 권장', hn, function (L) { return lst(L, function (h) { return h.s + ' → ' + h.to; }); });
  var fk = Object.keys(fm).sort(function (a, b) { return fm[b].length - fm[a].length; });
  if (fk.length > 1) fk.slice(1).forEach(function (k) { out('datemix', 'adv', '날짜 쓰는 방식이 섞여 있어요', '한 가지로 맞추기 권장 (가장 많은 방식 ' + fk[0] + ', ' + fm[fk[0]].length + '곳)', fm[k], function (L) { return lst(L, function (h) { return q(h.s); }); }, true); });
}
/* 달력 칸에 적힌 공휴일 이름이 그 날짜 칸에 있는지 */
function calNames(R) {
  (R.calMonths || []).forEach(function (M) {
    var y = M.y, m = M.m; if (!y || !m || !M.col7) return;
    var cx = function (b) { return (b[0] + b[2]) / 2; }, cy = function (b) { return (b[1] + b[3]) / 2; }, px = (M.cols[6].x - M.cols[0].x) / 6;
    var ys = []; M.cells.forEach(function (c) { if (c.c === M.cells[M.cells.length - 1].c) ys.push(cy(c.t.b)); }); ys.sort(function (a, b) { return b - a; }); var py = ys.length > 1 ? (ys[0] - ys[ys.length - 1]) / (ys.length - 1) : px;
    H.segsOf(M.P).forEach(function (s) {
      if (s.b[0] < M.gb[0] - px * 0.6 || s.b[2] > M.gb[2] + px * 0.9 || s.b[1] < M.gb[1] - py || s.b[3] > M.gb[3] + py * 0.4 || s.t.length > 24) return;
      var n = null; HOLN.forEach(function (x) { if (!n && x[0].test(s.t)) n = { n: x[1], md: x[2] ? [x[2], x[3]] : null }; }); if (!n) return;
      if (/대체/.test(s.t)) n = { n: '대체공휴일' }; if (datesIn(s.t).length || n.n === '크리스마스이브') return;
      var near = null, nd = 1e9; M.cells.forEach(function (c) { var dx = (cx(c.t.b) - cx(s.b)) / px, dy = (cy(c.t.b) - cy(s.b)) / py, d = dx * dx * 2 + dy * dy; if (d < nd) { nd = d; near = c; } }); if (!near || nd > 0.9) return;
      var E = (n.md ? [n.md] : holDays(y, n.n, true)).filter(function (e) { return e[0] === m; }), ok = E.some(function (e) { var c = M.cells.filter(function (c) { return c.d === e[1]; })[0]; return c && Math.abs(cx(c.t.b) - cx(s.b)) < px * 0.75 && Math.abs(cy(c.t.b) - cy(s.b)) < py * 0.95; });
      if (ok) return; var all = n.md ? [n.md] : holDays(y, n.n);
      H.issue({ page: M.P.i, sev: 'warn', cat: 'cal', code: 'holcell', title: m + '월 달력의 공휴일 이름 자리 확인', detail: q(s.t) + ' 가까운 칸 ' + near.d + '일 · ' + y + '년 ' + n.n + ' ' + (all.slice(0, 3).map(function (e) { return e[0] + '월 ' + e[1] + '일'; }).join(', ') || '없음'), fix: '날짜 칸 확인', boxes: [s.b, near.t.b], sus: true });
    });
  });
}

/* ── 3) 영문 대소문자 규칙 ── */
var SMALL = /^(a|an|the|of|and|or|but|nor|in|on|at|to|by|for|from|with|as|is|vs|via|x|feat|ft|ver|vol|no|prod|per|mm|cm|kg|g|ml|ea|pcs|set|de|la|le|el|il|du|von|van|www|com|net|kr|co|jp)$/;
var CAMEL = /^(i[A-Z]|e[A-Z]|Mc[A-Z]|Mac[A-Z]|O['’][A-Z]|You[T]ube|Tik[T]ok|Pay[P]al|Face[B]ook|Linked[I]n|We[C]hat|Java[S]cript|Post[S]cript|Print[I]mage)/;
function form(w) { return w === w.toUpperCase() ? (w.length > 1 ? 'U' : '') : w === w.toLowerCase() ? 'l' : /^[A-Z][a-z'’]+$/.test(w) ? 'T' : 'M'; }
function wordsOf(t) { return (t.replace(/https?:\S+|www\.\S+|\S+@\S+|[@#]\w+|\S+\.(com|net|kr|jp|co)\b\S*/gi, ' ').match(/[A-Za-z][A-Za-z'’]*/g) || []); }
function lineForm(t) { // 줄 전체의 쓰기 방식
  var w = wordsOf(t).filter(function (x) { return x.length > 1; }); if (!w.length) return ''; var f = w.map(form);
  if (f.every(function (x) { return x === 'U'; })) return w.join('').length >= 3 ? '전부 대문자' : ''; if (f.every(function (x) { return x === 'l'; })) return '전부 소문자';
  if (w.every(function (x, i) { return f[i] === 'T' || f[i] === 'U' || SMALL.test(x); }) && f.indexOf('T') > -1) return w.length > 1 || f[0] === 'T' ? '낱말 첫 글자 대문자' : '';
  return f[0] === 'T' ? '문장 첫 글자만 대문자' : '섞임';
}
function cases(R, C, names) {
  var skip = {}; names.forEach(function (n) { n.split(/[\s\-·]+/).forEach(function (w) { skip[w] = 1; }); });
  var odd = [], mix = [], sent = [], rule = [];
  C.all.forEach(function (s) {
    if (s.trk) return;
    var re = /[A-Za-z][A-Za-z'’]*/g, m; while ((m = re.exec(s.t))) { // 한 단어 안 대소문자
      var w = m[0]; if (skip[w] || w.length < 3 || form(w) !== 'M' || CAMEL.test(w) || /^[A-Z]{2,}['’]?s$/.test(w) || /['’](s|S|t|re|ll|ve|m|d)$/.test(w) && form(w.replace(/['’]\w+$/, '')) !== 'M' || /[@\/.\\_]/.test(s.t.charAt(m.index - 1) + s.t.charAt(m.index + w.length).replace('.', ''))) continue;
      if (/^[A-Z][a-z]+[A-Z][a-z]+/.test(w)) continue; // SeaSide처럼 두 낱말을 붙인 이름
      if (isEn(w) || w.length > 3) odd.push(hit(s, m.index, w.length, w));
    }
    var ws = wordsOf(s.t).filter(function (x) { return x.length > 1 && !skip[x]; }), U = ws.filter(function (x) { return form(x) === 'U' && x.length > 2; }), L = ws.filter(function (x) { return /^[a-z]/.test(x) && !SMALL.test(x) && form(x) === 'l'; });
    if (U.length >= 2 && L.length && L.length <= Math.max(1, ws.length * 0.34) && U.length > L.length) L.forEach(function (x) { mix.push(hit(s, s.t.search(new RegExp('\\b' + x.replace(/['’]/g, '.') + '\\b')), x.length, x, { l: s.t })); });
  });
  C.blocks.forEach(function (B) { // 문장 시작이 소문자
    var t = '', map = []; B.forEach(function (s, k) { if (k) { t += ' '; map.push(null); } for (var i = 0; i < s.t.length; i++) map.push([s, i]); t += s.t; });
    var up = (t.match(/[.!?]["”’)]?\s+[A-Z]/g) || []).length, re = /([A-Za-z]+)([.!?]["”’)]?\s+)([a-z][A-Za-z'’]*)/g, m;
    while ((m = re.exec(t))) { if (m[1].length < 3 && !/^(it|me|us|up|so|do|no|go)$/i.test(m[1]) || /^(vs|feat|ver|vol|etc|inc|ltd|dept|approx|prod|www|com)$/i.test(m[1]) || up < 1 || SMALL.test(m[3]) && m[3].length < 2) continue; var at = m.index + m[1].length + m[2].length, z = map[at]; if (z) sent.push(hit(z[0], z[1], m[3].length, m[1] + m[2] + m[3])); }
  });
  // 같은 서체 · 크기로 쓴 줄들의 쓰기 방식 (목록 · 제목): 대부분과 다른 줄
  var G = {}, run = 0; C.blocks.forEach(function (B, bi) { run++; B.forEach(function (s) { s.lf = ''; if (HG.test(s.t) || KANA.test(s.t) || HAN.test(s.t) || !LAT.test(s.t)) { run++; return; } var f = lineForm(s.t), w = wordsOf(s.t); if (!f || f === '섞임' || w.length > 9 || s.trk || w.every(function (x) { return skip[x]; })) return; s.lf = f; var k = s.P.paste ? 'b' + run : (s.items[0] || {}).f + '|' + Math.round(s.z * 2); (G[k] = G[k] || []).push({ s: s, f: f, one: w.length === 1 }); }); });
  Object.keys(G).forEach(function (k) {
    var L = G[k]; if (L.length < 4) return; var c = {}; L.forEach(function (x) { c[x.f] = (c[x.f] || 0) + 1; }); var mj = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0]; if (c[mj] < L.length * 0.6 || c[mj] === L.length) return;
    var o = L.filter(function (x) { return x.f !== mj && (x.s.pv && x.s.pv.lf === mj || x.f !== '전부 대문자' && x.s.nx && x.s.nx.lf === mj) && !(/첫 글자/.test(mj) && /첫 글자/.test(x.f)) && !(x.one && x.f === '전부 대문자' && wordsOf(x.s.t)[0].length < 5); }); if (!o.length || o.length > Math.max(2, L.length * 0.3)) return;
    o.forEach(function (x) { rule.push(hit(x.s, 0, x.s.t.length, x.s.t.trim(), { sg: x.s, f: x.f, mj: mj, n: c[mj] })); });
  });
  C.blocks.forEach(function (B) { B.forEach(function (s, i) { // 바로 위아래 줄 넷 이상이 같은 방식인데 혼자 다른 줄
    if (!s.lf ||  rule.some(function (h) { return h.sg === s; })) return; var c = {}, n = 0; [i - 1, i - 2, i - 3].concat([0]).slice(0, 3).some(function (j) { var o = B[j]; if (!o || !o.lf) return true; c[o.lf] = (c[o.lf] || 0) + 1; }); [i + 1, i + 2, i + 3].some(function (j) { var o = B[j]; if (!o || !o.lf) return true; c[o.lf] = (c[o.lf] || 0) + 1; });
    var mj = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0]; if (!mj || mj === s.lf || c[mj] < 4 || /첫 글자/.test(mj) && /첫 글자/.test(s.lf) || wordsOf(s.t).length === 1 && s.lf === '전부 대문자') return; rule.push(hit(s, 0, s.t.length, s.t.trim(), { f: s.lf, mj: mj, n: c[mj], sg: s })); }); });
  var seen = {}; rule.forEach(function (h) { seen[h.s] = 1; }); mix = mix.filter(function (h) { return !seen[h.l.trim()]; });
  out('caseodd', 'warn', '한 단어 안에 대문자와 소문자가 섞였어요', '의도한 표기면 표기 규칙에 넣으면 통과', odd, function (L) { return lst(L, function (h) { return q(h.s); }); }, true);
  out('casemix', 'adv', '대문자 문구 안에 소문자 단어가 있어요', '한 가지로 맞추기 권장', mix, function (L) { return lst(L, function (h) { return '“' + h.s + '” (' + cut(h.l, 34) + ')'; }, 3); }, true);
  out('casesent', 'adv', '문장이 소문자로 시작해요', '다른 문장처럼 첫 글자 대문자 권장', sent, function (L) { return lst(L, function (h) { return q(h.s); }); }, true);
  out('caserule', 'adv', '다른 줄과 대소문자 쓰는 방식이 달라요', function (L) { return '같은 종류의 줄 ' + L[0].n + '개는 “' + L[0].mj + '”. 맞추기 권장'; }, rule, function (L) { return lst(L, function (h) { return q(h.s) + ' ' + h.f; }); }, true);
}

/* ── 4) 작업용 글자 ── */
function placeholders(C) {
  var A = [], B = [];
  C.all.forEach(function (s) {
    [/lorem\s+ipsum|dolor\s+sit\s+amet|consectetur\s+adipiscing/i, /(텍스트|내용|제목|문구|이름|설명|본문|날짜|주소|타이틀)(을|를)?\s*(입력|넣어|적어|들어갈\s*자리|들어갑니다)(?!하지)/, /샘플\s*(텍스트|문구)|더미\s*(텍스트|문구)|임시\s*(텍스트|문구)|(your|sample|dummy|placeholder)\s+(text|title|name)(\s+here)?|insert\s+text|type\s+here/i, /가나다라마바|동해\s*물과\s*백두산이/].forEach(function (r) { var m = s.t.match(r); if (m) A.push(hit(s, m.index, m[0].length, m[0])); });
    [/(^|[^A-Za-z0-9])([O○◯〇]{2,}|[X×]{3,})(?![A-Za-z0-9])/, /(^|[^\d,.#\-])(0{3,}(?:[-.]0{2,})*)(?!\d|\s*(ml|g|원))/, /(^|\D)(0{2,4}\s*[.년]\s*0{1,2}\s*[.월]\s*0{0,2}\s*일?|00\s*월\s*00\s*일)/, /(^|[^A-Za-z])(TBD|TBC|TBA|미정|추후\s*(기재|입력|공개))(?![A-Za-z])/].forEach(function (r) { var m = s.t.match(r); if (m) B.push(hit(s, m.index + m[1].length, m[2].length, m[2])); });
  });
  out('dummy', 'err', '작업용 글자가 남아 있어요', '실제 문구로 바꾸기', A, function (L) { return lst(L, function (h) { return q(h.s); }); });
  out('dummyq', 'warn', '채우지 않은 글자인지 확인', '실제 값으로 바꾸기. 의도한 글자면 그대로 두기', B, function (L) { return lst(L, function (h) { return q(h.s); }); }, true);
}

/* ── 5) 번역 빠짐 · 언어 ── */
var KANA = /[\u3041-\u3096\u30a1-\u30fa]/, HAN = /[\u4e00-\u9fff]/;
function langOf(t) { var k = (t.match(/[가-힣]/g) || []).length, j = (t.match(/[\u3041-\u3096\u30a1-\u30fa]/g) || []).length, h = (t.match(/[\u4e00-\u9fff]/g) || []).length, e = (t.match(/[A-Za-z]/g) || []).length; if (k >= 2 && k >= e * 0.5 && k > j) return 'ko'; if (j >= 2 || j && h) return 'ja'; if (h >= 3 && h >= e * 0.4) return 'zh'; if (e >= 8 && !k) return 'en'; return ''; }
var LN = { ko: '한국어', en: '영어', ja: '일본어', zh: '중국어' };
function lineLang(s, bl) { var t = s.t, k = (t.match(/[가-힣]/g) || []).length, h = (t.match(/[\u4e00-\u9fff]/g) || []).length, a = KANA.test(t); if (a) return k > 6 ? '' : 'ja'; if (h >= 8) return 'zh'; if (k && !h) return ''; return h ? bl : ''; }
function blockLang(B) { return langOf(B.map(function (s) { return s.t; }).join(' ')); }
function nums(t) { return uniq((t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(function (x) { return String(+x); })); }
function trans(R, C) {
  var left = [];
  R.pages.forEach(function (P) {
    var G = {}; C.blocks.forEach(function (B) { if (B[0].P !== P) return; B.forEach(function (s) { var l = langOf(s.t) || ''; if (l) (G[l] = G[l] || []).push(s); }); });
    var K = G.ko || [], tx = function (L) { return L.map(function (s) { return s.t; }).join('\n'); }, kt = tx(K), bl = function (L) { return L.filter(function (s) { return /^\s*([*•·※▪■\-–]|\d{1,2}[.)])\s*/.test(s.t); }).length; }; if (kt.length < 60 || K.length < 3) return;
    ['en', 'ja', 'zh'].forEach(function (l) {
      var L = G[l]; if (!L || L.length < 3 || tx(L).length < (l === 'en' ? 80 : 30)) return; var ot = tx(L), kn = nums(kt), on = nums(ot), rest = nums(C.all.filter(function (s) { return s.P === P && !langOf(s.t); }).map(function (s) { return s.t; }).join(' '));
      if (l === 'en') EM.forEach(function (n, i) { if (new RegExp('\\b' + n.slice(0, 3), 'i').test(ot)) on.push(String(i + 1)); });
      var miss = kn.filter(function (n) { return on.indexOf(n) < 0 && rest.indexOf(n) < 0; }); if (miss.length && miss.length <= Math.max(3, kn.length * 0.6)) { var src = K.filter(function (s) { return nums(s.t).some(function (n) { return miss.indexOf(n) > -1; }); }); H.issue({ page: P.i, sev: 'adv', cat: 'text', code: 'transnum', title: LN[l] + '에 없는 숫자가 있어요', detail: '한국어에만 ' + miss.slice(0, 6).join(', ') + ' · ' + src.slice(0, 2).map(function (s) { return q(s.t, 30); }).join(', '), fix: LN[l] + ' 번역에 빠진 내용인지 확인', boxes: src.map(function (s) { return s.b; }).slice(0, 10), sus: true }); }
      var a = bl(K), b = bl(L); if (a >= 3 && b && a !== b) H.issue({ page: P.i, sev: 'adv', cat: 'text', code: 'translen', title: '한국어와 ' + LN[l] + ' 항목 수가 달라요', detail: '한국어 ' + a + '개 · ' + LN[l] + ' ' + b + '개', fix: '번역이 빠진 항목인지 확인', boxes: [], sus: true });
    });
  });
  C.blocks.forEach(function (B) { var b0 = blockLang(B); B.forEach(function (s) { var bl = lineLang(s, b0), m = s.t.match(/[가-힣]{2,}/); if (m && (bl === 'ja' || bl === 'zh') && ((s.t.match(/[\u3041-\u30fa\u4e00-\u9fff]/g) || []).length >= 6)) left.push(hit(s, m.index, m[0].length, m[0], { l: LN[bl] })); }); });
  out('transleft', 'warn', '번역문에 한국어가 남아 있어요', '번역할 글자인지 확인', left, function (L) { return lst(L, function (h) { return h.l + ' 안 “' + h.s + '”'; }); }, true);
}
var HM = null;
function hmap() { if (HM || !window.PLYSH_CJK) return HM; HM = {}; ['S', 'T', 'J', 'JS', 'JT'].forEach(function (k) { var o = {}, t = Array.from(window.PLYSH_CJK[k]); for (var i = 0; i < t.length; i += 2) o[t[i]] = t[i + 1]; HM[k] = o; }); return HM; }
function hanja(C) { // 일본어 · 중국어: 다른 나라 한자가 섞임 + 규칙으로 잡히는 표기
  var M = hmap(), ja = [], jo = [], zh = [], zj = [], pn = [], hw = [], db = [], st = { m: [], d: [] }; if (!M) return; var zs = [], zt = [];
  C.blocks.forEach(function (B) {
    var b0 = blockLang(B);
    B.forEach(function (s) {
      var l = lineLang(s, b0); if (l !== 'ja' && l !== 'zh') return;
      for (var i = 0; i < s.t.length; i++) { var c = s.t[i]; if (l === 'ja') { if (M.JS[c]) ja.push(hit(s, i, 1, c, { to: M.JT[M.JS[c]] || M.JS[c] })); else if (M.JT[c]) jo.push(hit(s, i, 1, c, { to: M.JT[c] })); } else { if (M.J[c]) zj.push(hit(s, i, 1, c, { to: M.J[c] })); if (M.S[c]) zs.push(hit(s, i, 1, c, { to: M.S[c] })); if (M.T[c]) zt.push(hit(s, i, 1, c, { to: M.T[c] })); } }
      var m, re = l === 'ja' ? /([をがにへ])\1|(?:です|ます)です|をを|ししま/g : /(的的|了了|是是|在在|请请|請請)/g; while ((m = re.exec(s.t))) db.push(hit(s, m.index, m[0].length, m[0]));
      re = /[\u3041-\u30fa\u4e00-\u9fff][,.!?;:](?!\d)/g; while ((m = re.exec(s.t))) pn.push(hit(s, m.index + 1, 1, m[0]));
      if ((m = s.t.match(/[\uff66-\uff9f]+/))) hw.push(hit(s, m.index, m[0].length, m[0]));
      if (l === 'ja') { if (/(です|ます|ません|ました|ください|でした)[。！？\s]*$/.test(s.t.trim())) st.m.push(s); else if (/(である|だ|した|ない|する)。\s*$/.test(s.t.trim())) st.d.push(s); }
    });
  });
  var det = function (L) { return lst(L, function (h) { return h.s + ' → ' + h.to; }, 8); };
  out('hanmix', 'warn', '일본어에 중국 간체 한자가 섞였어요', '일본에서 쓰는 한자로 바꾸기', ja, det); out('hanmixq', 'adv', '일본어에 옛 한자가 있어요', '이름처럼 일부러 쓴 글자면 그대로 두기', jo, det, true);
  out('hanmix', 'warn', '중국어에 일본 한자가 섞였어요', '중국어 한자로 바꾸기', zj, det);
  if (zs.length && zt.length) { var few = zs.length < zt.length ? zs : zt, k = few === zs; if (few.length <= Math.max(3, (k ? zt : zs).length * 0.25)) out('hanmix', 'warn', k ? '번체 중국어에 간체가 섞였어요' : '간체 중국어에 번체가 섞였어요', '한 가지로 맞추기', few, det); }
  out('cjkpunct', 'adv', '일본어 · 중국어에 영문 문장부호가 쓰였어요', '권장 、 。 ， ！ ？ (한자 · 가나 뒤)', pn, function (L) { return L.length + '곳 · ' + lst(L, function (h) { return q(h.s); }); }, true);
  out('cjkpunct', 'adv', '반각 가타카나가 있어요', '전각 가타카나로 바꾸기 권장', hw, function (L) { return lst(L, function (h) { return q(h.s); }); });
  out('cjkrep', 'warn', '일본어 · 중국어 글자가 겹쳐 쓰였어요', '겹친 글자 확인', db, function (L) { return lst(L, function (h) { return q(h.s); }); }, true);
  if (st.m.length >= 2 && st.d.length && st.d.length < st.m.length) out('cjkstyle', 'adv', '일본어 말투가 섞여 있어요', '대부분 です · ます체. 한 가지로 맞추기 권장', st.d.map(function (s) { return hit(s, 0, s.t.length, s.t); }), function (L) { return lst(L, function (h) { return q(h.s); }, 2); }, true);
}

/* ── 6) 목록 번호 · 기호 · 단위 · 연락처 ── */
function lists(C) {
  var L = [], bad = [], fl = function () { if (L.length >= 3 && L[0].n <= 1) for (var i = 1; i < L.length; i++) { var a = L[i - 1].n, b = L[i].n; if (b === a + 1 || b === 1 && a > 1) continue; bad.push(hit(L[i].s, 0, 3, b === a ? b + '번이 두 번' : b > a + 1 ? a + '번 다음이 ' + b + '번' : a + '번 다음에 ' + b + '번')); } L = []; };
  C.all.forEach(function (s, i) {
    var pv = L[L.length - 1], m = s.t.match(/^\s*(?:TRACK\s*)?(\d{1,2})\s*[.)]\s*(?=[^\d\s])|^\s*(0\d)\s+(?=[^\d\s])/i), w = m && +(m[1] || m[2]);
    if (!m || m && datesIn(s.t).some(function (d) { return d.i < 3; })) return; if (pv && (pv.s.P !== s.P || Math.abs(pv.s.b[0] - s.b[0]) > s.z * 1.5 || Math.abs(pv.s.z - s.z) > s.z * 0.1 || pv.s.b[1] - s.b[3] > s.z * 8)) fl();
    if (w === 1 && L.length) fl(); L.push({ n: w, s: s });
  }); fl();
  out('listnum', 'warn', '번호가 빠지거나 겹쳤어요', '목록 · 트랙 번호 확인', bad, function (X) { return lst(X, function (h) { return h.s; }); });
}
var PAIR = { '(': ')', '[': ']', '{': '}', '「': '」', '『': '』', '《': '》', '〈': '〉', '【': '】', '“': '”', '（': '）' };
function marksx(C) {
  var br = [], ux = [], um = {}, url = [], tel = [], tf = {}, cl = {}; Object.keys(PAIR).forEach(function (k) { cl[PAIR[k]] = k; });
  C.blocks.forEach(function (B) {
    var st = []; B.forEach(function (s) { for (var i = 0; i < s.t.length; i++) { var c = s.t[i]; if (PAIR[c]) st.push([s, i, c]); else if (cl[c]) { if (st.length && st[st.length - 1][2] === cl[c]) st.pop(); else if (c === ')' && /(^|\s)[\dA-Za-z가-하]{1,2}$/.test(s.t.slice(0, i)) || c === ')' && /[:;=]-?$/.test(s.t.slice(0, i))) continue; else br.push(hit(s, Math.max(0, i - 6), 7, null, { k: '여는 ' + cl[c] + ' 없음' })); } } });
    st.forEach(function (x) { br.push(hit(x[0], x[1], 7, null, { k: '닫는 ' + PAIR[x[2]] + ' 없음' })); });
  });
  C.all.forEach(function (s) {
    var m, re = /\d\s*(?:mm|cm)?\s*([xX*×✕╳])\s*(?=\d)/g; while ((m = re.exec(s.t))) ux.push(hit(s, m.index, m[0].length + 1, null, { c: m[1] }));
    re = /\d(\s?)(mm|cm|kg|ml|km|g|종|개|장|매|쪽)(?![A-Za-z가-힣])/g; while ((m = re.exec(s.t))) { var k = m[2]; um[k] = um[k] || { a: [], b: [] }; um[k][m[1] ? 'b' : 'a'].push(hit(s, m.index, m[0].length, null)); }
    [[/https?:\/(?!\/)|htt?ps?\/\/|htpps?:|http;|https;/i, '주소 앞부분'], [/www[,\s]\s*[a-z0-9]+\.[a-z]|\bww\.[a-z]|\bwwww\./i, 'www 표기'], [/[a-z0-9-]+\.(con|cmo|ocm|comm|co\.k|co\.rk|nte)(?=$|[\s\/,)])/i, '주소 끝부분'], [/[\w.\-]+@[\w\-]+(?=$|[\s,)])(?!\.)/, '메일 주소 끝부분'], [/[\w.\-]+\s+@\s*[\w\-]+\.[a-z]{2,}|[\w.\-]+@\s+[\w\-]+\.[a-z]{2,}/i, '메일 주소 띄어쓰기'], [/(https?:\/\/|www\.)[^\s]*,[a-z]/i, '주소 안 쉼표']].forEach(function (x) { var z = s.t.match(x[0]); if (z && !(x[1] === '메일 주소 끝부분' && /@[\w\-]+\./.test(s.t.slice(z.index, z.index + z[0].length + 1)))) url.push(hit(s, z.index, z[0].length, null, { k: x[1] })); });
    re = /(^|[^\d.\-])((?:\+?82[\s\-.]?)?\(?0?\d{1,3}\)?[\s\-.)]\d{3,4}[\s\-.]\d{3,5})(?![\d\-.])/g; while ((m = re.exec(s.t))) {
      var t = m[2], d = t.replace(/\D/g, ''), ctx = /tel|phone|fax|전화|연락|문의|고객|상담|a\/s|☎|電話|电话/i.test(s.t); if (!/^\(?0|^\+?82/.test(t) || datesIn(t).length) continue; var g = t.split(/[\s\-.)]+/).filter(Boolean), last = g[g.length - 1], mid = g[g.length - 2];
      var ok = last.length === 4 && mid && mid.length >= 3 && (/^82/.test(d) || (/^01/.test(d) ? d.length === 11 || d.length === 10 : /^02/.test(d) ? d.length === 9 || d.length === 10 : d.length >= 10 && d.length <= 12)); if (!ok && (ctx || /-/.test(t))) tel.push(hit(s, m.index + m[1].length, t.length, t));
      var fk = /\)/.test(t) ? '02)' : /\./.test(t) ? '02.' : /-/.test(t) ? '02-' : '띄어쓰기'; if (ok) (tf[fk] = tf[fk] || []).push(hit(s, m.index + m[1].length, t.length, t)); }
    if ((m = s.t.match(/(전화|고객\s*센터|TEL\.?|A\/S)[^\d]{0,12}(1[568]\d{2}[\s\-.]?\d{1,3})(?!\d)/i))) tel.push(hit(s, m.index, m[0].length, m[2]));
  });
  out('bracket', 'warn', '괄호나 따옴표 짝이 안 맞아요', '짝 맞추기', br, function (L) { return lst(L, function (h) { return q(h.s) + ' ' + h.k; }); }, true);
  var X = ux.filter(function (h) { return h.c !== '×'; }), T = ux.filter(function (h) { return h.c === '×'; }); if (X.length && T.length) { var mj = T.length >= X.length ? '×' : X[0].c; out('unitmix', 'adv', '곱하기 기호가 섞여 있어요', '한 가지로 맞추기 권장 (많이 쓴 기호 ' + mj + ')', mj === '×' ? X : T, function (L) { return L.length + '곳 · ' + lst(L, function (h) { return q(h.s); }); }); }
  Object.keys(um).forEach(function (k) { var u = um[k]; if (u.a.length && u.b.length) { var f = u.a.length >= u.b.length; out('unitmix', 'adv', '숫자와 단위 띄어쓰기가 섞여 있어요: ' + k, '한 가지로 맞추기 권장 (많이 쓴 방식 ' + (f ? '30' + k : '30 ' + k) + ')', f ? u.b : u.a, function (L) { return L.length + '곳 · ' + lst(L, function (h) { return q(h.s); }); }); } });
  out('contact', 'warn', '웹 주소 · 메일 주소 확인', '주소 다시 적기', url, function (L) { return lst(L, function (h) { return q(h.s) + ' ' + h.k; }); }, true); out('contact', 'warn', '전화번호 자릿수 확인', '번호 다시 확인', tel, function (L) { return lst(L, function (h) { return q(h.s); }); }, true);
  var tk = Object.keys(tf).sort(function (a, b) { return tf[b].length - tf[a].length; }); if (tk.length > 1) tk.slice(1).forEach(function (k) { out('contact', 'adv', '전화번호 쓰는 방식이 섞여 있어요', '한 가지로 맞추기 권장 (많이 쓴 방식 ' + tk[0] + ')', tf[k], function (L) { return lst(L, function (h) { return q(h.s); }); }); });
}
var LABEL = [['제품명', /제품명|품\s*명|상품명|Product\s*(Name)?\s*:|製品名|品名/i], ['소재', /소재|재질|원단|혼용률|Material|素材|材质|材質/i], ['제조연월', /제조\s*(연|년)\s*월|제조일|Date of Manufacture|Manufactur(ed|ing) Date|製造年月|制造日期/i], ['제조국', /제조국|원산지|Made in|Country of|製造国|原産国|产地|產地/i], ['주의사항', /주의\s*사항|취급\s*(시\s*)?주의|Caution|Warning|注意/i], ['사용연령', /사용\s*연령|Age|対象年齢|适用年龄/i], ['제조자 · 판매자', /제조자|제조사|제조원|판매자|판매원|판매처|수입자|Manufacturer|Distribut|製造元|販売元/i]];
function label(R, C) {
  R.pages.forEach(function (P) {
    var t = C.all.filter(function (s) { return s.P === P; }).map(function (s) { return s.t; }).join('\n'), has = LABEL.filter(function (x) { return x[1].test(t); }); if (has.length < 4 || !/제조국|제조\s*(연|년)\s*월|Made in|품\s*명|제품명|製造|制造/i.test(t)) return;
    var miss = LABEL.filter(function (x) { return !x[1].test(t); }).map(function (x) { return x[0]; }); if (miss.length) H.issue({ page: P.i, sev: 'adv', cat: 'text', code: 'labelmiss', title: '상품 라벨에 안 보이는 문구가 있어요', detail: '없음: ' + miss.join(', '), fix: '필요한 품목인지 확인. 다른 면에 있으면 그대로 두기', boxes: [], sus: true });
  });
}

/* ── 7) 리걸 연도 · 제조연월 · 발매일 ── */
var CSYM = '(?:©|ⓒ|Ⓒ|\\(\\s*c\\s*\\)|copyright)', PSYM = '(?:℗|ⓟ|Ⓟ|\\(\\s*p\\s*\\))';
function legal(R, C) {
  var rel = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(R.release || ''), all = []; if (rel) rel = { y: +rel[1], m: +rel[2], d: +rel[3] || 0 };
  var rs = rel ? rel.y + '년 ' + rel.m + '월' + (rel.d ? ' ' + rel.d + '일' : '') : '', yr = [], mk = [], ml = [], ms = [], rd = [], future = [], ny = new Date().getFullYear();
  C.all.forEach(function (s) {
    var m = s.t.match(new RegExp('(' + CSYM + '|' + PSYM + ')[^\\d]{0,14}((?:19|20)\\d{2})(?!\\d)|((?:19|20)\\d{2})\\s*(' + CSYM + '|' + PSYM + ')', 'i'));
    if (m) { var y = +(m[2] || m[3]), k = new RegExp(PSYM, 'i').test(m[0]) ? '℗' : '©', at = hit(s, m.index, m[0].length, m[0].trim(), { y: y, k: k, ys: uniq(s.t.match(/(?:19|20)\d{2}/g) || []), multi: uniq(s.t.match(/(?:19|20)\d{2}/g) || []).length > 1 }); all.push(at); if (rel) { if (at.ys.indexOf(String(rel.y)) < 0) yr.push(at); } else if (y > ny + 1) future.push(at); }
    m = s.t.match(/(제조\s*(?:연|년)\s*월(?:\s*일)?|제조일자?|생산\s*(?:연|년)?\s*월|Date of Manufacture|Manufactur(?:ed|ing)\s*Date|製造年月|制造日期)[^\d]{0,8}((?:19|20)\d{2})\s*[.\-\/년年]\s*(\d{1,2})/i);
    if (m) { var h = hit(s, m.index, m[0].length, m[0]), a = +m[2] * 12 + +m[3]; if (+m[3] < 1 || +m[3] > 12) { h.to = '없는 달'; mk.push(h); } else if (rel) { var df = a - (rel.y * 12 + rel.m); h.to = '발매 ' + rs; if (df > 0) ml.push(h); else if (df < -4) ms.push(h); } }
    if (rel && /발매\s*일|발매일자|출시\s*일|Release\s*(d\s*)?(Date|on)?\b|発売日|发行日|發行日/i.test(s.t)) (s.dt || datesIn(s.t)).forEach(function (d) { if (d.bad || !/발매|출시|release|発売|发行|發行/i.test(s.t.slice(Math.max(0, d.i - 24), d.i + d.n + 12))) return; if (d.m !== rel.m || d.y && d.y !== rel.y || rel.d && d.d !== rel.d) rd.push(hit(s, d.i, d.n, d.s)); });
  });
  var det = function (L) { return lst(L, function (h) { return q(h.s) + (h.to ? ' · ' + h.to : ''); }); };
  out('relyear', 'warn', '리걸 연도가 발매 연도와 달라요', '발매 ' + rs + ' → ' + (rel ? rel.y : '') + ' 확인. 재발매 · 기존 음원이면 그대로 두기', yr, det, true);
  out('relmake', 'err', '없는 제조연월이에요', '제조연월 고치기', mk, det); out('relmake', 'warn', '제조연월이 발매월보다 늦어요', '제조연월 확인', ml, det, true); out('relmake', 'adv', '제조연월이 발매보다 많이 앞서요', '제조연월 확인. 미리 만든 제품이면 그대로 두기', ms, det, true);
  out('reldate', 'err', '적힌 발매일이 일정과 달라요', '발매 ' + rs + ' 확인', rd, det); out('relyear', 'warn', '리걸 연도가 너무 먼 해예요', '연도 확인', future, det, true);
  var c = uniq(all.filter(function (h) { return h.k === '©' && !h.multi; }).map(function (h) { return String(h.y); })), p = uniq(all.filter(function (h) { return h.k === '℗' && !h.multi; }).map(function (h) { return String(h.y); }));
  if (c.length === 1 && p.length === 1 && c[0] !== p[0]) H.issue({ page: null, sev: 'adv', cat: 'text', code: 'relyear', title: '℗ 연도와 © 연도가 달라요', detail: '℗ ' + p[0] + ' · © ' + c[0], fix: '기존 음원이 들어가면 다를 수 있음. 의도한 것인지 확인', boxes: [], sus: true });
  if (all.length && !rel) H.issue({ page: null, sev: 'info', cat: 'text', code: 'relnone', title: '발매일을 몰라 리걸 연도를 대조하지 못했어요', detail: '파일 속 연도 ' + uniq(all.map(function (h) { return h.k + ' ' + h.y; })).join(', '), fix: '발매일 칸에 날짜를 적고 다시 검수하면 대조', boxes: [] });
}

/* ── 8) 사양서와 비교 ── */
function spec(R, C) {
  var S = R.specText; if (!S) return; var sz = function (t) { var o = [], m, re = /(\d{1,4}(?:\.\d+)?)\s*(mm|cm)?\s*[xX*×]\s*(\d{1,4}(?:\.\d+)?)(?:\s*(mm|cm))?/g; while ((m = re.exec(t))) { var k = (m[4] || m[2]) === 'cm' ? 10 : 1; o.push({ a: +m[1] * k, b: +m[3] * k, i: m.index, n: m[0].length, s: m[0] }); } return o; };
  var SZ = sz(S), a = [], b = [], c = [], kd = uniq((S.match(/(\d{1,3})\s*종/g) || []).map(function (x) { return x.replace(/\D/g, ''); })), mk = S.match(/제조\s*(?:연|년)\s*월[^\d]{0,6}(\d{4})[.\-\/년\s]+(\d{1,2})/);
  C.all.forEach(function (s) {
    if (SZ.length) sz(s.t).forEach(function (x) { if (!SZ.some(function (y) { return Math.abs(x.a - y.a) < 0.6 && Math.abs(x.b - y.b) < 0.6 || Math.abs(x.a - y.b) < 0.6 && Math.abs(x.b - y.a) < 0.6; })) a.push(hit(s, x.i, x.n, x.s)); });
    var m, re = /(\d{1,3})\s*종(?![가-힣])/g; if (kd.length) while ((m = re.exec(s.t))) if (kd.indexOf(m[1]) < 0) b.push(hit(s, m.index, m[0].length, m[0]));
    if (mk && (m = s.t.match(/제조\s*(?:연|년)\s*월[^\d]{0,6}(\d{4})[.\-\/년\s]+(\d{1,2})/)) && (+m[1] !== +mk[1] || +m[2] !== +mk[2])) c.push(hit(s, m.index, m[0].length, m[0]));
  });
  var det = function (L) { return lst(L, function (h) { return q(h.s); }); };
  out('specdiff', 'adv', '사양서에 없는 크기예요', '사양서 크기 ' + uniq(SZ.map(function (x) { return x.s; })).slice(0, 5).join(', '), a, det, true); out('specdiff', 'adv', '사양서와 종수가 달라요', '사양서 ' + kd.slice(0, 6).map(function (x) { return x + '종'; }).join(', '), b, det, true); if (mk) out('specdiff', 'warn', '제조연월이 사양서와 달라요', '사양서 ' + mk[0], c, det);
}

/* ── 9) 자동으로 등록된 이름 (아티스트 · 소속사) ── */
function key(x) { return x.toLowerCase().replace(/[\s\-·.'’_]/g, ''); }
function autos(R, C, rules) {
  var A = R.autos || [], have = {}, v = [], ty = []; if (!A.length) return; rules.members.concat(rules.terms).forEach(function (r) { r.forms.concat(r.wrong).forEach(function (f) { have[f] = 1; }); });
  var F = A.map(function (x) { return x.f; }), ks = F.concat(Object.keys(have)).map(key);
  A.forEach(function (x) {
    var f = x.f, k = key(f), lat = LAT.test(f) && !HG.test(f); if (have[f] || k.length < (lat ? 3 : 3)) return;
    C.all.forEach(function (s) {
      if (lat) {
        var W = [], re = /[A-Za-z0-9&][A-Za-z0-9&.'’\-]*/g, m, n0 = f.split(/\s+/).length; while ((m = re.exec(s.t))) W.push([m.index, m[0].replace(/[.'’\-]+$/, '')]);
        for (var i = 0; i < W.length; i++) for (var n = Math.max(1, n0 - 1); n <= n0 + 1 && i + n <= W.length; n++) {
          var e = W[i + n - 1], g = s.t.slice(W[i][0], e[0] + e[1].length), kg = key(g); if (F.indexOf(g) > -1 || have[g] || !x.main && g.split(/\s+/).every(isEn) || /^\w['’]\w+$/.test(g) || /@/.test(s.t.charAt(W[i][0] - 1)) || /\.(com|net|kr)/i.test(g)) continue;
          if (kg === k) { if (g !== g.toUpperCase() || g.replace(/[^\s\-·.'’]/g, '') !== f.replace(/[^\s\-·.'’]/g, '')) v.push(hit(s, W[i][0], g.length, g, { f: f })); }
          else if (k.length >= 5 && n === n0 && Math.abs(kg.length - k.length) <= 1 && ks.indexOf(kg) < 0 && !g.split(/\s+/).every(isEn)) { var d = lev(kg, k); if (d === 1 || d === 2 && k.length >= 10) ty.push(hit(s, W[i][0], g.length, g, { f: f })); }
        }
      } else if (k.length >= 4) (s.t.match(/[가-힣]+/g) || []).forEach(function (w) { if (w.length < k.length || w.indexOf(k) > -1) return; var g = w.slice(0, k.length); if (lev(g, k) === 1 && ks.indexOf(g) < 0 && !(C.sp && C.sp(g))) ty.push(hit(s, s.t.indexOf(w), k.length, g, { f: f })); });
    });
  });
  var det = function (L) { return lst(L, function (h) { return '“' + h.s + '” → ' + h.f; }); };
  out('autoname', 'warn', '이름 철자가 달라 보여요', '자동으로 등록된 이름과 대조. 다른 이름이면 그대로 두기', ty, det, true); out('autoname', 'adv', '이름 표기가 등록된 것과 달라요', '자동으로 등록된 이름과 대조. 대소문자 · 띄어쓰기 확인', v, det, true);
}

/* ── 10) 한국어 전체 맞춤법 (hunspell 한국어 사전, 기기 안에서) ── */
var SPP = null;
function speller() {
  if (!SPP) SPP = (async function () {
    if (!window.PLYSH_HSP) await new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'vendor/hunspell.js?v=1'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    var far = function (f) { return fetch(CDN + f).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }); };
    // 같은 자리의 압축 사전 먼저, 안 되면 바깥 저장소 (둘 다 내려받기만 하고 검수 글은 보내지 않음)
    var g = function (f) { if (!window.DecompressionStream) return far(f); return fetch('vendor/dict-ko/' + f + '.gz.bin').then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).catch(function () { return far(f); }); };
    var r = await Promise.all([window.PLYSH_HSP.loadModule(), g('index.aff'), g('index.dic')]), F = r[0], h = F.create(F.mountBuffer(new Uint8Array(r[1]), 'ko.aff'), F.mountBuffer(new Uint8Array(r[2]), 'ko.dic')), c = {};
    return { ok: function (w) { return c[w] != null ? c[w] : (c[w] = h.spell(w)); }, sug: function (w) { return h.suggest(w); } };
  })().catch(function (e) { console.warn('spell', e); SPP = null; return null; });
  return SPP;
}
// 업계 말 (사전에 없지만 맞는 말)
var OKW = ('굿즈 포토카드 포카 키링 랜덤 시즌그리팅 캘린더 언박싱 응원봉 타이틀곡 비하인드 셀카 입덕 최애 차애 덕질 컴백 팬미팅 팬싸 팬사인회 팬덤 팬클럽 앨범 미니앨범 정규앨범 싱글 믹싱 마스터링 매니지먼트 엔터테인먼트 구성품 제조연월 사용연령 아크릴 스탠드 포토북 북클릿 엽서 다이어리 데스크 스티커 와펜 랜야드 스마트톡 그립톡 슬로건 파우치 에코백 텀블러 머그컵 머그 블랭킷 후디 맨투맨 티셔츠 트레카 폴라로이드 아이디카드 디지팩 쥬얼케이스 주얼케이스 슬리브 아웃박스 띠지 렌티큘러 홀로그램 에폭시 라미네이팅 코팅 유광 무광 칼선 도무송 톰슨 접지 레이플랫 리플렛 브로슈어 네컷 인생네컷 유닛 센터 안무 뮤비 티저 트레일러 스트리밍 스밍 음원 음반 증지 홀로그램 바코드 큐알코드 콜라보 컬래버 키트 패키지 세트 특전 예판 예약판매 럭키드로우 쇼케이스 아티스트 멤버 멤버별 프로듀서 프로듀싱 디렉터 디렉팅 스타일리스트 스타일링 헤어 메이크업 포토그래퍼 트랙 보컬 랩메이킹 코러스 세션 어쿠스틱 콘셉트 컨셉 무드 레트로 빈티지 필름 카세트 턴테이블 엘피 위버스 틱톡 유튜브 인스타그램 트위터 플랫폼 온라인 오프라인 배송비 택배사 폴리에스터 폴리에스테르 스판덱스 아연합금 스테인리스 실리콘 손세탁 드라이클리닝 단독세탁 표백제 직사광선 이염 특성상 사용상 취급 소비자 상담실 품질보증기준 소비자분쟁해결기준 공정거래위원회 화이트 블랙 실버 골드 핑크 블루 레드 그린 옐로 옐로우 퍼플 그레이 베이지 부자재 소프트 하드 볼체인 군번줄 카라비너 오링 검수기 검수 상세 기획안 제작처 언더바 레이어 템플릿 판형 푸터 헤더 목업 리갈 팩샷 상세페이지 컨펌 포토샵 일러스트 인디자인 일러스트레이터 아트보드 오브젝트 스트로크 스트럭처 파일명 웹앱 캡처 캡쳐 끝선 윗줄 아랫줄 블러 스마트 사운드웨이브 하드커버 소프트커버 신스 비트 훅 브릿지 브리지 벌스 드롭 베이스 드럼 기타 피처링 리믹스 인트로 아웃트로 인스트루멘털 데모 세계관 서사 무대 콘서트 투어 앙코르 앵콜 굿노트 스프레드 화보 비주얼 콘티 스와치 팬톤 자켓 재킷 룩북 스냅 셀피 브이로그 챌린지 숏폼 릴스 쇼츠 라이브 온오프라인 원픽 픽업 레더 스웨이드 벨벳 트위드 데님 코듀로이 플리스 퍼 봉제인형 인형키링 카드홀더 포카홀더 콜렉트북 바인더 마그넷 뱃지 배지 핀버튼 캔뱃지 메탈뱃지 틴케이스 틴뱃지 보틀 코스터 마우스패드 장패드 테이프 떡메모지 메모지 노트 스크래치').split(' ');
var TAIL = /^(이|가|을|를|은|는|에|의|도|만|과|와|로|으로|에서|에게|에는|에도|에선|까지|부터|처럼|보다|마다|이나|나|이며|며|이고|고|입니다|이다|이에요|예요|인|이란|란|이라는|라는|들|들이|들을|들은|들의|들과|별|별로|용|형|상|류|하다|하는|하고|하며|한|된|되는|됩니다|합니다|했습니다|해요|했어요|하기|할|하세요|하지|하여|해)?$/;
var KOFIX = [[/멤버쉽/g, '멤버십'], [/리더쉽/g, '리더십'], [/볼채인/g, '볼체인'], [/함니다/g, '합니다'], [/바람니다/g, '바랍니다'], [/슴니다/g, '습니다'], [/됨니다/g, '됩니다'], [/임니다/g, '입니다'], [/지 안(?=[습는았으])/g, '지 않'], [/반듯이(?=\s*(읽|사용|확인|지켜|보관|준수|착용|세탁|분리))/g, '반드시'], [/되서/g, '돼서'], [/되야/g, '돼야'], [/되있/g, '돼 있'], [/왠일/g, '웬일'], [/할려고/g, '하려고'], [/삼가하/g, '삼가'], [/설레임/g, '설렘'], [/바래요/g, '바라요'], [/바랬/g, '바랐'], [/몇\s일/g, '며칠'], [/빈털털이/g, '빈털터리'], [/댓가/g, '대가'], [/갯수/g, '개수'], [/촛점/g, '초점'], [/악세사리|악세서리/g, '액세서리'], [/케익/g, '케이크'], [/메세지/g, '메시지'], [/스케쥴/g, '스케줄'], [/쥬얼리/g, '주얼리'], [/밧데리/g, '배터리'], [/라이센스/g, '라이선스'], [/팜플렛/g, '팸플릿'], [/캐롤/g, '캐럴'], [/들어났/g, '드러났'], [/들어나(?=[다는지며])/g, '드러나'], [/문안하/g, '무난하'], [/어떡게/g, '어떻게'], [/이여서/g, '이어서'], [/제작년/g, '재작년'], [/움추/g, '움츠'], [/치루(?=[다는고었])/g, '치르'], [/잠궈/g, '잠가'], [/담궈/g, '담가'], [/폭팔/g, '폭발'], [/재작\s*(?=되|된|했|하)/g, '제작'], [/페키지/g, '패키지'], [/부탁드려용/g, '부탁드려요']];
var SPFIX = [[/(사진|영상|화면|앨범|상자|봉투|기억|이야기)속(?=[의에으\s]|$)/g, function (m) { return m[1] + ' 속'; }], [/([가-힣])수\s?(있|없)(?=[가-힣])/g, function (m) { return jong(m[1]) === 8 ? m[1] + ' 수 ' + m[2] : null; }], [/([가-힣])\s수(있|없)(?=[가-힣])/g, function (m) { return jong(m[1]) === 8 ? m[1] + ' 수 ' + m[2] : null; }], [/([가-힣])때(?=[\s,.에마는]|$)/g, function (m, t) { return jong(m[1]) === 8 && !/물때/.test(m[0]) && t.charAt(m.index - 1) !== '' && HG.test(t.charAt(m.index - 1) || '가') ? m[1] + ' 때' : null; }], [/([가-힣])것(?=[이은을도과입])/g, function (m) { var j = jong(m[1]); return (j === 4 || j === 8) && !/[이그저]것/.test(m[0]) ? m[1] + ' 것' : null; }], [/([가-힣])것\s?같/g, function (m) { var j = jong(m[1]); return j === 4 || j === 8 ? m[1] + ' 것 같' : null; }], [/뿐만아니라/g, function () { return '뿐만 아니라'; }], [/([가-힣])및|및([가-힣])/g, function (m) { return (m[1] || '') + ' 및 ' + (m[2] || ''); }], [/안(됩니다|돼요|됨)/g, function (m) { return '안 ' + m[1]; }], [/(하|않|있|없|주|보|되)기때문/g, function (m) { return m[1] + '기 때문'; }]];
function whole(s, i, n, to) { var a = i, b = i + n; while (a > 0 && HG.test(s.t.charAt(a - 1))) a--; while (b < s.t.length && HG.test(s.t.charAt(b))) b++; return hit(s, a, b - a, s.t.slice(a, b), { to: s.t.slice(a, i) + to + s.t.slice(i + n, b) }); }
function kofix(C) {
  var a = [], b = []; C.all.forEach(function (s) { if (s.trk) return; var m, re;
    KOFIX.forEach(function (x) { re = new RegExp(x[0].source, 'g'); while ((m = re.exec(s.t))) a.push(whole(s, m.index, m[0].length, x[1])); });
    SPFIX.forEach(function (x) { re = new RegExp(x[0].source, 'g'); while ((m = re.exec(s.t))) { var t = x[1](m, s.t); if (t && !(/^실수/.test(m[0]) && !HG.test(s.t.charAt(m.index - 1)))) b.push(whole(s, m.index, m[0].length, t)); } }); });
  var det = function (L) { return lst(L, function (h) { return h.s + ' → ' + h.to; }, 6); }; out('spellko', 'warn', '맞춤법이 틀렸어요', '바른 표기로 고치기', a, det); out('spaceko', 'warn', '띄어쓰기 확인', '띄어쓰기 고치기', b, det); return a.concat(b);
}
var NAME = /^(김|이|박|최|정|강|조|윤|장|임|한|오|서|신|권|황|안|송|류|유|전|홍|고|문|양|손|배|백|허|남|심|노|하|곽|성|차|주|우|구|민|진|나|지|엄|채|원|천|방|공|현|함|변|염|여|추|도|소|석|선|설|마|길|연|위|표|명|기|반|왕|금|옥|육|인|맹|제|모|탁|국|어|은|편|용)[가-힣]{2}(이|가|은|는|을|를|의|님|씨)?$/;
async function spell(R, C, names, step) {
  if (!C.all.some(function (s) { return /[가-힣]{2,}/.test(s.t); })) return; if (!C.sp) { H.issue({ page: null, sev: 'info', cat: 'text', code: 'spellnone', title: '한국어 사전을 불러오지 못했어요', detail: '자주 틀리는 말만 확인했어요.', fix: '인터넷 연결 확인 후 다시 검수', boxes: [] }); return; }
  var D = await speller(), W = {}, nk = names.filter(function (n) { return HG.test(n); }), done = {};
  (C.fixed || []).forEach(function (h) { h.s.split(/\s+/).forEach(function (x) { if (x.length > 1) done[x] = 1; }); });
  C.blocks.forEach(function (B) { B.forEach(function (s) { if (s.trk) return; var re = /[가-힣]{2,}/g, m; while ((m = re.exec(s.t))) { // 줄 끝에서 잘린 낱말은 이어서 봄
    var w = m[0], end = m.index + w.length >= s.t.length, st = m.index === 0; if (end && s.nx && HG.test(s.nx.t.charAt(0)) || st && s.pv && HG.test(s.pv.t.slice(-1))) continue; (W[w] = W[w] || []).push(hit(s, m.index, w.length, w)); } }); });
  var ok = function (w) {
    if (C.sp(w) || done[w] || H.typo(w)) return true;
    if (nk.some(function (n) { return w.indexOf(n) === 0 && (TAIL.test(w.slice(n.length)) || C.sp(w.slice(n.length))); })) return true;
    for (var i = 0; i < OKW.length; i++) if (w.indexOf(OKW[i]) === 0) { var r = w.slice(OKW[i].length); if (TAIL.test(r) || OKW.some(function (o) { return r.indexOf(o) === 0 && TAIL.test(r.slice(o.length)); }) || r.length > 1 && C.sp(r)) return true; }
    var x = w.match(/^([가-힣]{2,})(명|용|값|창|선|줄|기|별|형|본|판|면|률|율|량|권|증|팀|표|법|장|집|컷|샷|북|비|란|순|상|내|외|간|씩|쯤|당)(이|가|을|를|은|는|에|의|도|만|과|와|로|으로|에서|에게|이나|나|입니다|이에요|예요)?$/); if (x && C.sp(x[1])) return true;
    return false; };
  // 흔히 헷갈리는 자모끼리 바뀐 것(햇 → 했, 떄 → 때)이거나 풀이말 어미가 틀린 것만 오탈자로 봄. 나머지는 '사전에 없는 말'
  var PAIRS = ['ㄱㄲㅋ', 'ㄷㄸㅌ', 'ㅂㅃㅍ', 'ㅅㅆ', 'ㅈㅉㅊ', 'ㅅㅆㅈㅊㅌㄷㅎ', 'ㄴㄶㄵ', 'ㄹㅀㄺㄻㄼ', 'ㅐㅔㅒㅖ', 'ㅚㅙㅞ', 'ㅡㅜ', 'ㅢㅣㅔ', 'ㅏㅑ', 'ㅓㅕ', 'ㅗㅛ'], CH = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JU = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JO = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  var jm = function (c) { var k = c.charCodeAt(0) - 0xAC00; return [CH[Math.floor(k / 588)], JU[Math.floor(k % 588 / 28)], JO[k % 28]]; };
  var conf = function (a, b) { if (a.length !== b.length) return false; return a.split('').every(function (c, i) { if (c === b[i]) return true; var x = jm(c), y = jm(b[i]); return x.every(function (z, k) { return z === y[k] || PAIRS.some(function (p) { return p.indexOf(z) > -1 && p.indexOf(y[k]) > -1; }); }); }); };
  var VERB = /(니다|니까|어요|아요|에요|예요|세요|네요|지요|군요|던|했다|었다|았다|하다|하는|하여|해서|으며|지만|는데|면서|도록|습니까|십시오|려고)$/, DEP = /^(수|것|때|뿐|만큼|대로|줄|채|척|듯|번|곳|및|있|없|않|못|주세|주시|드립|드려|바랍)/;
  var isJ = /(이|가|을|를|은|는|에|에서|에게|으로|로|도|의|와|과|고|며|면|서|게|지|한|된|할|될|는|던|후|전)$/;
  var bad = Object.keys(W).filter(function (w) { return !ok(w); }), typ = [], spc = [], unk = [], t0 = Date.now();
  for (var i = 0; i < bad.length; i++) {
    var w = bad[i], cmp = null, k; for (k = 2; k <= w.length - 2; k++) { var x = w.slice(0, k), y = w.slice(k); if (ok(x) && ok(y) && y.length > 1) { cmp = [x, y]; if (!isJ.test(x) || x.length < 3) break; } }
    if (cmp && (!isJ.test(cmp[0]) || cmp[0].length < 3)) continue; // 이어 쓴 복합어는 통과
    if (cmp) { W[w].forEach(function (h) { h.to = cmp.join(' '); spc.push(h); }); continue; }
    if (Date.now() - t0 > 20000) { W[w].forEach(function (h) { unk.push(h); }); continue; }
    if (i % 4 === 0) { if (step) step('한국어 맞춤법 확인 중… ' + (i + 1) + ' / ' + bad.length); await H.tick(); }
    var S = []; try { S = D.sug(w); } catch (e) {} var nf = function (z) { return z.normalize('NFD'); }, best = null;
    S.forEach(function (z) { var sp1 = z.replace(/\s/g, ''), d = lev(nf(sp1), nf(w)); if (/\s/.test(z) && d === 0) { if (!best) best = { z: z, d: 0.5, sp: 1 }; } else if (!/\s/.test(z) && d <= 2 && (!best || d < best.d || d === best.d && !best.sp && conf(w, z) && !conf(w, best.z))) best = { z: z, d: d }; });
    if (best && !best.sp) { var al = S.filter(function (z) { return z !== best.z && !/\s/.test(z) && lev(nf(z), nf(w)) === best.d && conf(w, z) === conf(w, best.z); })[0]; if (al) best.al = al; }
    if (NAME.test(w) && !/[다요]$/.test(w)) best = null;   // 이름처럼 생긴 세 글자는 오탈자로 단정하지 않음
    W[w].forEach(function (h) { if (!best) { unk.push(h); return; } h.to = best.z + (best.al ? ' 또는 ' + best.al : ''); if (best.sp) { if (DEP.test(best.z.split(' ').slice(1).join(' ')) || /^(안|못|꼭|더) /.test(best.z)) spc.push(h); else return; } else if (w.length > 2 && (conf(w, best.z) || VERB.test(best.z) && VERB.test(w.slice(-3)) || VERB.test(best.z) && best.z.slice(-2) !== w.slice(-2))) typ.push(h); else unk.push(h); });
  }
  var det = function (L) { return lst(L, function (h) { return h.s + ' → ' + h.to; }, 8); };
  out('spellko', 'warn', '맞춤법 확인', '사전에 없는 말이에요. 바른 표기로 고치기', typ, det, true); out('spaceko', 'warn', '띄어쓰기 확인', '띄어쓰기 고치기', spc, det, true);
  if (unk.length) H.issue({ page: null, sev: 'adv', cat: 'text', code: 'spellunk', title: '사전에 없는 말', detail: lst(unk, function (h) { var b = h.s.replace(/(에서|에게|으로|부터|까지|처럼|보다|이나|을|를|은|는|이|가|에|의|도|만|과|와|로)$/, ''); return b.length > 1 && !NAME.test(h.s) ? b : h.s; }, 24), fix: '이름 · 신조어면 그대로 두기', boxes: [], pages: uniq(unk.map(function (h) { return String(h.P.i + 1); })).map(Number), sus: true });
}

function hold(R) { if (R.autoHold && R.autoHold.length) H.issue({ page: null, sev: 'info', cat: 'text', code: 'autohold', title: '비슷한 이름이 이미 있어 등록하지 않았어요', detail: R.autoHold.map(function (x) { return x[0] + ' (등록된 이름 ' + x[1] + ')'; }).join(', '), fix: '파일 이름의 철자 확인. 새 이름이면 표기 규칙에 추가', boxes: [] }); }
window.TXX = {
  codes: 'hyline hylineq kosplit dateerr dateq datemix holwrong holname holcell caseodd casemix casesent caserule dummy dummyq transnum translen transleft hanmix hanmixq cjkpunct cjkrep cjkstyle listnum bracket unitmix contact labelmiss relyear relmake reldate relnone specdiff autoname autohold spellko spaceko spellunk spellnone'.split(' '),
  typo: 'hyline kosplit dateerr dummy hanmix cjkrep spellko spaceko autoname'.split(' '), datesIn: datesIn,
  run: async function (R, rules, h, step) {
    H = h; var C = collect(R); if (!C.all.length) return;
    if (C.all.some(function (s) { return /[가-힣]{2,}/.test(s.t); })) { step('한국어 사전 준비 중…'); var D = await Promise.race([speller(), new Promise(function (ok) { setTimeout(function () { ok(null); }, 45000); })]); C.sp = D && D.ok; }
    var names = []; rules.members.concat(rules.terms).forEach(function (r) { names = names.concat(r.forms); }); names = names.concat((R.autos || []).map(function (x) { return x.f; }));
    step('행갈이 · 날짜 · 대소문자 확인 중…'); await H.tick();
    [function () { breaks(C); }, function () { dates(R, C); }, function () { cases(R, C, names); }, function () { placeholders(C); }, function () { trans(R, C); }, function () { hanja(C); }, function () { lists(C); }, function () { marksx(C); }, function () { label(R, C); }, function () { legal(R, C); }, function () { spec(R, C); }, function () { autos(R, C, rules); hold(R); }, function () { C.fixed = kofix(C); }].forEach(function (f) { try { f(); } catch (e) { console.warn('textx', e); } });
    try { await spell(R, C, names, step); } catch (e) { console.warn('spell', e); }
  },
  cal: function (R, h) { H = h; try { calNames(R); } catch (e) { console.warn('calNames', e); } }
};
})();
