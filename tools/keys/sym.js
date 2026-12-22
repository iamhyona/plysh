/* 맥 특수문자 라이브러리 화면 (2026-12-22 실장님). 문자는 sym-data.js, 모양은 sym.css.
   누르면 복사, 묶음 전체 복사, 즐겨찾기 · 최근 복사, 찾기(글자 · 한글 · 영문 · U+), 폰트 바꿔 보기, 밝게 · 어둡게, Option 자판 */
(function () {
var D = window.SYM, BY = {}, OF = {}, SIMOF = {};
D.CH.forEach(function (c) { BY[c[0]] = c; });
D.G.forEach(function (g) { g[2].forEach(function (c) { c.L = Array.from(c[3]); c.L.forEach(function (x) { (OF[x] = OF[x] || []).push(c); }); }); });
D.SIM.forEach(function (s) { s[1].forEach(function (x) { if (!SIMOF[x[0]]) SIMOF[x[0]] = x[1]; }); });
SIMOF['₩'] = '한글 입력 상태에서는 숫자 1 왼쪽 글쇠';
var BLANK = 'data:font/woff2;base64,d09GMgABAAAAAAEcAAoAAAAAApgAAADVAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAUAooPAE2AiQDBgsGAAQgBV0HJhvuARCOw7jha6ZyZVmiPcTz/3/02+fd98fmUWC0VssnkIgSSTihBAq4QNLepzM1S0JhQjHBBCbY3sp1cnyiA8iB2pJMQw4p0ATTgDGPsclRnmEv20VF3k10ZIB7FS7HMHcJmhLsKktc6S7RdcHDGFo9PgWsgVNAcCnjHwENdDRMMQd0EKlK9pI9QQBBeHv8ON+gv3nVL/zI18cb3woQQWkg1OW4A8YQAQAEEDQloAEAoLsREFMENDNTJX0hVq1FatYdvUw9/6VaFBthNZPKy8JBZj1eAQA=';
var get = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
var put = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
var list = function (k) { try { var v = JSON.parse(get(k, '[]')); return Array.isArray(v) ? v.filter(function (x) { return BY[x]; }) : []; } catch (e) { return []; } };
/* 화면 순서(2026-12-22 실장님): 키보드 배열이 맨 위 → 문자 갈래 전부 → 비슷한 문자 → 입력 방법. 한 화면에 이어지고, 오른쪽 색인은 스크롤을 따라 켜짐 */
var MAJ = D.G.filter(function (g) { return g[0] !== 'key'; }), KEYG = D.G.filter(function (g) { return g[0] === 'key'; })[0]; KEYG[1] = '입력 방법'; MAJ.push(KEYG); D.G = MAJ;
var S = { f: 'all', sel: '', font: get('keys:symfont', 'Pretendard Variable'), dk: get('keys:symdk', '') === '1', fav: list('keys:symfav'), rec: list('keys:symrec'), up: false, on: false };
var num = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/, ','); };
var X, $ = function (id) { return document.getElementById(id); };   /* X = index.html 이 넘겨주는 공통 함수(esc · caps · norm · toast) */
var code = function (c) { return 'U+' + ('000' + c.codePointAt(0).toString(16).toUpperCase()).slice(-Math.max(4, c.codePointAt(0).toString(16).length)); };
/* 화면에는 흑백 글자 모양으로(U+FE0E), 복사되는 값은 원래 글자 그대로 */
var EMO = null; try { EMO = new RegExp('\\p{Emoji}', 'u'); } catch (e) {}
var show = function (c) { return X.esc(c) + (EMO && c.codePointAt(0) > 0x2000 && c !== '™' && EMO.test(c) ? '\uFE0E' : ''); };
var STAR = '<svg class="v" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';

/* 폰트: 고른 폰트에 글자가 있는지 = 모든 글자가 폭 0인 빈 폰트를 뒤에 두고 폭을 잼. 폭이 0이면 그 폰트에 없는 글자 */
var FONTS = [['Pretendard Variable', 'Pretendard'], ['Apple SD Gothic Neo', '애플 산돌고딕 Neo'], ['AppleMyungjo', '애플 명조'], ['Helvetica Neue', 'Helvetica Neue'], ['Arial', 'Arial'], ['Times New Roman', 'Times New Roman'], ['Georgia', 'Georgia'], ['Hiragino Sans', '히라기노 산스'], ['Apple Symbols', 'Apple Symbols'], ['Arial Unicode MS', 'Arial Unicode']];
var BACK = '"Pretendard Variable", "Apple SD Gothic Neo", "Apple Symbols", "Zapf Dingbats", "STIX Two Math", "Arial Unicode MS", "Noto Music", "Noto Sans Symbols", "Noto Sans Symbols 2", sans-serif';
var ctx = null, HAS = {}, ready = false, qf = function (f) { return '"' + String(f).replace(/["\\]/g, '') + '"'; };
function has(f, c) { if (!ready) return true; var m = HAS[f] = HAS[f] || {}; if (m[c] == null) { ctx.font = '40px ' + qf(f) + ', PBlank'; m[c] = ctx.measureText(c).width > 0; } return m[c]; }
function loadFonts() {
  if (!window.FontFace) return; var b = new FontFace('PBlank', 'url(' + BLANK + ')');
  Promise.all([b.load().then(function (x) { document.fonts.add(x); }), document.fonts.load('40px "Pretendard Variable"', 'A·')]).then(function () {
    ctx = document.createElement('canvas').getContext('2d'); ctx.font = '40px PBlank'; if (ctx.measureText('A★').width > 0) return;   /* 빈 폰트를 못 쓰는 브라우저면 표시하지 않음 */
    ctx.font = '40px "Pretendard Variable", PBlank'; if (!ctx.measureText('A').width) return;   /* 기본 폰트가 아직 안 왔으면 표시하지 않음 */
    ready = true; fontSel(); if (S.on) { marks(); detail(); }
  }, function () {});
}
var known = function () { return FONTS.some(function (f) { return f[0] === S.font; }); };
function fontSel() {
  var L = FONTS.filter(function (f) { return !ready || f[0] === 'Pretendard Variable' || f[0] === S.font || has(f[0], 'A'); });
  $('sfont').innerHTML = L.map(function (f) { return '<option value="' + f[0] + '"' + (f[0] === S.font ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '<option value="*"' + (known() ? '' : ' selected') + '>폰트 이름 직접 쓰기</option>';
}
function useFont(f) { S.font = f || 'Pretendard Variable'; put('keys:symfont', S.font); $('sfst').textContent = '.g { font-family:' + qf(S.font) + ', ' + BACK + '; }'; marks(); detail(); }
function fontName() { var f = FONTS.filter(function (x) { return x[0] === S.font; })[0]; return f ? f[1] : S.font; }
function marks() { document.querySelectorAll('#symv .st').forEach(function (b) { b.querySelector('.f').textContent = has(S.font, b.dataset.y) ? '' : '대체'; }); }

function tile(c) { var r = BY[c], k = r[3].split(' / ')[0]; return '<button type="button" class="st' + (S.fav.indexOf(c) >= 0 ? ' fav' : '') + (c === S.sel ? ' sel' : '') + '" data-y="' + X.esc(c) + '" title="' + X.esc(r[1] + '  ' + code(c)) + '"><span class="f"></span>' + STAR + '<span class="g">' + show(c) + '</span><span class="n">' + X.esc(r[1]) + '</span><span class="k">' + (k ? X.caps(k, 'mac') : code(c)) + '</span></button>'; }
function card(id, t, note, L, all) { return '<section class="scd" id="' + id + '"><div class="shd"><b>' + X.esc(t) + '</b>' + (L.length ? '<i>' + num(L.length) + '</i>' : '') + '<span>' + X.esc(note || '') + '</span>' + (all && L.length ? '<button type="button" data-all="' + X.esc(L.join(' ')) + '">모두 복사</button>' : '') + '</div>' + (L.length ? '<div class="sgr">' + L.map(tile).join('') + '</div>' : '') + '</section>'; }

/* Option 자판 그림. 점선 글쇠 = 악센트를 얹는 글쇠 */
function board(col, sh) {
  var cell = function (r) { var v = r[col], dd = v.charAt(0) === '+' && v.length > 1; if (dd) v = v.slice(1); return '<button type="button" class="kk' + (dd ? ' dd' : '') + '" data-y="' + X.esc(v) + '" title="' + X.esc((BY[v] || ['', v])[1]) + '"><small>' + X.esc(r[0]) + '</small><span class="g">' + show(v) + '</span></button>'; };
  var m = function (t, w, on) { return '<span class="kk md' + (on ? ' on' : '') + '" style="flex-grow:' + w + '">' + t + '</span>'; }, R = D.KB.map(function (r) { return r.map(cell).join(''); });
  return '<div class="kbd2"><div class="kbw"><div class="kr">' + R[0] + m('⌫', 1.5) + '</div><div class="kr">' + m('⇥', 1.5) + R[1] + '</div><div class="kr">' + m('⇪', 1.8) + R[2] + m('⏎', 1.8) + '</div><div class="kr">' + m('⇧', 2.35, sh) + R[3] + m('⇧', 2.35, sh) + '</div><div class="kr">' + m('fn', 1) + m('⌃', 1) + m('⌥', 1, 1) + m('⌘', 1.3) + m('', 5.6) + m('⌘', 1.3) + m('⌥', 1, 1) + '</div></div></div>';
}
function rows(L) { return L.map(function (r) { return '<div class="srx"><span>' + r[0] + '</span><span>' + X.caps(r[1], 'mac') + '</span></div>'; }).join(''); }
var kbHtml = function () { return '<section class="scd" id="m-kb"><div class="shd"><b>키보드 배열</b><span>영문(ABC, U.S.) 입력 상태 기준</span></div><div class="kcp">⌥ 누른 채</div>' + board(1, 0) + '<div class="kcp">⌥⇧ 누른 채</div>' + board(2, 1) +
    '<div class="knt">점선 글쇠는 악센트를 얹는 글쇠입니다. 누른 뒤 글자를 치면 합쳐지고, 스페이스를 누르면 부호만 들어갑니다.</div></section>'; };
function keyHtml() {
  return '<section class="scd" id="ka"><div class="shd"><b>악센트 넣기</b><span>부호 글쇠를 먼저 누르고 글자를 칩니다</span></div>' + rows([['á é í ó ú', '⌥E 다음 글자'], ['à è ì ò ù', '⌥` 다음 글자'], ['â ê î ô û', '⌥I 다음 글자'], ['ä ë ï ö ü ÿ', '⌥U 다음 글자'], ['ã ñ õ', '⌥N 다음 글자'], ['대문자 Á È Ñ', '부호 글쇠 다음 ⇧글자'], ['부호만 ´ ¨ ˆ ˜', '부호 글쇠 다음 Space']]) + '</section>' +
    '<section class="scd" id="kh"><div class="shd"><b>한글 입력 상태에서</b><span></span></div>' + rows([['원화 ₩', '`'], ['백틱 `', '⌥`'], ['한글 자음으로 기호 찾기', 'ㅁ 다음 ⌥Return'], ['한자로 바꾸기', '한글 다음 ⌥Return'], ['한영 바꾸기', '⌃Space'], ['문자 뷰어 열기', '⌃⌘Space']]) + '<div class="knt">단축키가 없는 문자는 여기서 눌러 복사하거나 문자 뷰어에서 찾습니다. 자판 배열은 입력 메뉴의 키보드 뷰어에서도 볼 수 있습니다.</div></section>';
}
function simHtml() { return D.SIM.map(function (s, i) { return '<section class="scd" id="s' + i + '"><div class="shd"><b>' + X.esc(s[0]) + '</b></div>' + s[1].map(function (x) { return '<button type="button" class="srw" data-y="' + X.esc(x[0]) + '"><span class="g">' + show(x[0]) + '</span><span class="t"><b>' + X.esc(BY[x[0]][1]) + '</b><i>' + X.esc(x[1]) + '</i></span><span class="u">' + code(x[0]) + '</span></button>'; }).join('') + '</section>'; }).join(''); }

/* 찾기: 글자 그대로 · 한글 이름 · 영문 이름 · U+번호 · 단축키 · 묶음 이름 */
function hit(q) {
  var raw = $('q').value.trim(), cs = Array.from(raw.replace(/\s/g, '')), L = cs.filter(function (c) { return BY[c] && !/[0-9A-Za-z가-힣]/.test(c); });
  var keys = /[⌃⌥⇧⌘]/.test(q);
  if (L.length && L.length === cs.length && !keys) return function (c) { return L.indexOf(c) >= 0; };
  var u = /^u\+?([0-9a-f]{4,5})$/i.exec(raw); if (u) return function (c) { return parseInt(u[1], 16) === c.codePointAt(0); };
  return function (c, g) { var r = BY[c]; if (keys) return r[3].split(' / ').some(function (k) { return X.norm(k).indexOf(q) >= 0; }); return X.norm(r[1]).indexOf(q) >= 0 || (' ' + r[2].toLowerCase()).indexOf(' ' + raw.toLowerCase()) >= 0 || (g && X.norm(g[1]).indexOf(q) >= 0) || (SIMOF[c] && X.norm(SIMOF[c]).indexOf(q) >= 0); };
}
var NAV = [], spyOn = '';   /* NAV = [[묶음 id, 이름, 글자 수, [[칸 id, 이름, 글자 수]…]]…] */
function body() {
  var q = X.norm($('q').value), out = '', seen = {}, t = q ? hit(q) : null, all = !q && S.f === 'all'; NAV = []; spyOn = '';
  var head = function (id, name, n) { return '<h2 class="smj" id="' + id + '">' + X.esc(name) + (n ? '<i>' + num(n) + '</i>' : '') + '</h2>'; };
  if (!q && S.f === 'my') {
    out = (S.fav.length ? card('mf', '즐겨찾기', '', S.fav, true) : '<section class="scd" id="mf"><div class="shd"><b>즐겨찾기</b></div><div class="semp">문자를 누르고 즐겨찾기를 누르면 여기에 모입니다</div></section>') +
      (S.rec.length ? card('mr', '최근 복사', '', S.rec, true) : '<section class="scd" id="mr"><div class="shd"><b>최근 복사</b></div><div class="semp">복사한 문자가 최근 순서로 쌓입니다</div></section>'); NAV = [['mf', '즐겨찾기', S.fav.length, []], ['mr', '최근 복사', S.rec.length, []]];
  } else { if (all) { NAV.push(['m-kb', '키보드 배열', 0, []]); out = kbHtml(); } MAJ.forEach(function (g) {
    var h = '', sub = [], n = 0;
    if (all && g === KEYG) { out += simAll(); h = keyHtml(); sub = [['ka', '악센트 넣기', 0], ['kh', '한글 입력 상태에서', 0]]; }
    g[2].forEach(function (c) {
      var L = all ? c.L : c.L.filter(function (x) { return !(seen[x] || (S.f === 'key' && !BY[x][3]) || (S.f === 'no' && BY[x][3]) || (t && !t(x, c))) && (seen[x] = true); });
      if (!L.length) return; h += card('c-' + c[0], c[1], all ? c[2] : '', L, true); sub.push(['c-' + c[0], c[1], L.length]); n += L.length;
    });
    if (h) { NAV.push(['m-' + g[0], g[1], n, sub]); out += head('m-' + g[0], g[1], n) + h; }
  }); }
  function simAll() { NAV.push(['m-sim', '비슷한 문자', 0, D.SIM.map(function (s, i) { return ['s' + i, s[0], 0]; })]); return head('m-sim', '비슷한 문자', 0) + simHtml(); }
  $('smn').innerHTML = out || '<section class="scd"><div class="semp">찾는 문자가 없어요</div></section>';
  counts(); marks(); spy();
}
function counts() { var k = D.CH.filter(function (c) { return c[3]; }).length, n = { all: D.CH.length, key: k, no: D.CH.length - k, my: S.fav.length }; document.querySelectorAll('#sfl .ch').forEach(function (b) { b.classList.toggle('on', b.dataset.f === S.f); b.querySelector('i').textContent = b.dataset.f === 'my' && !n.my ? '' : num(n[b.dataset.f]); }); }
/* 오른쪽 색인: 지금 보고 있는 갈래만 펼치고, 스크롤을 따라 켜짐 */
function spy(to) {
  if (!S.on) return; var line = innerWidth < 760 ? 70 : 40, m = NAV[0], s = '', top = function (id) { return $(id).getBoundingClientRect().top; };
  if (to) NAV.forEach(function (g) { if (g[0] === to) { m = g; s = g[3].length ? g[3][0][0] : ''; } g[3].forEach(function (x) { if (x[0] === to) { m = g; s = to; } }); });
  else if (m) { NAV.forEach(function (g) { if (top(g[0]) <= line) m = g; }); s = m[3].length ? m[3][0][0] : ''; m[3].forEach(function (x) { if (top(x[0]) <= line) s = x[0]; }); }
  var key = m ? m[0] + '/' + s : '-'; if (key === spyOn) return; spyOn = key;
  var b = function (c, x, on) { return '<button type="button" class="' + c + (on ? ' on' : '') + '" data-to="' + x[0] + '"><span>' + X.esc(x[1]) + '</span>' + (x[2] ? '<i>' + num(x[2]) + '</i>' : '') + '</button>'; };
  var nv = $('snv'); nv.innerHTML = NAV.map(function (g) { return b('a1', g, g === m) + (g === m ? g[3].map(function (x) { return b('a2', x, x[0] === s); }).join('') : ''); }).join('');
  var a = nv.querySelector('.a1.on'), c = nv.querySelector('.a2.on') || a; if (!a) return;
  if (innerWidth < 760) nv.scrollLeft = a.offsetLeft - 16; else if (c.offsetTop < nv.scrollTop || c.offsetTop + 40 > nv.scrollTop + nv.clientHeight) nv.scrollTop = c.offsetTop - a.offsetTop < nv.clientHeight - 60 ? a.offsetTop - 12 : c.offsetTop - nv.clientHeight / 2;
}
function detail() {
  var c = S.sel || '·', r = BY[c], fv = S.fav.indexOf(c) >= 0, ok = has(S.font, c);
  $('sdt').innerHTML = '<div class="big"><span class="g">' + show(c) + '</span></div><div class="dn">' + X.esc(r[1]) + '</div><div class="de">' + X.esc(r[2]) + '<br>' + code(c) + '</div><div class="dk1">' + (r[3] ? X.caps(r[3], 'mac') : '단축키 없음') + '</div>' +
    '<div class="dp">' + (SIMOF[c] ? X.esc(SIMOF[c]) + '<br>' : '') + (ready ? X.esc(fontName()) + (ok ? '에 있는 글자' : '에 없어 다른 폰트로 보임') : '') + '</div>' +
    '<div class="db"><button type="button" class="cp" data-cp="1">복사</button><button type="button" data-fv="1" class="' + (fv ? 'on' : '') + '">즐겨찾기</button></div>';
  $('sdt').classList.toggle('up', S.up); document.documentElement.classList.toggle('symup', S.up);
}
function pick(c) {
  S.sel = c; S.up = true; X.copy(c, c); S.rec = [c].concat(S.rec.filter(function (x) { return x !== c; })).slice(0, 40); put('keys:symrec', JSON.stringify(S.rec));
  document.querySelectorAll('#symv .st').forEach(function (b) { b.classList.toggle('sel', b.dataset.y === c); }); detail();
}
function fav() {
  var c = S.sel || '·', i = S.fav.indexOf(c); if (i >= 0) S.fav.splice(i, 1); else S.fav.unshift(c); put('keys:symfav', JSON.stringify(S.fav));
  document.querySelectorAll('#symv .st').forEach(function (b) { if (b.dataset.y === c) b.classList.toggle('fav', i < 0); }); counts(); detail(); if (S.f === 'my') body();
}
function dark() { document.documentElement.classList.toggle('dk', S.on && S.dk); document.querySelectorAll('#sdk button').forEach(function (b) { b.classList.toggle('on', (b.dataset.d === '1') === S.dk); }); }
function init(x) {
  X = x; var v = $('symv');
  v.innerHTML = '<style id="sfst"></style><div class="sct" id="sfl"><div class="fl"><button type="button" class="ch" data-f="all">전체<i></i></button><button type="button" class="ch" data-f="key">단축키 있음<i></i></button><button type="button" class="ch" data-f="no">단축키 없음<i></i></button><button type="button" class="ch" data-f="my">내 문자<i></i></button></div><div class="sr"><select id="sfont" aria-label="폰트 바꿔 보기"></select><input class="fi" id="sfin" type="text" placeholder="예: Futura" hidden><div class="sg" id="sdk"><button type="button" data-d="0">밝게</button><button type="button" data-d="1">어둡게</button></div></div></div>' +
    '<div class="sdl"><div class="smn" id="smn"></div><aside class="sas"><div class="sbx sdt" id="sdt"></div><nav class="snv" id="snv"></nav></aside></div>';
  fontSel(); $('sfin').hidden = known(); if (!known()) $('sfin').value = S.font; useFont(S.font); loadFonts();
  v.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.y) pick(d.y); else if (d.all) X.copy(d.all, b.closest('.scd').querySelector('b').textContent + ' ' + d.all.split(' ').length + '개');
    else if (d.to) { $(d.to).scrollIntoView({ block: 'start' }); spy(d.to); }
    else if (d.f) { S.f = d.f; $('q').value = ''; body(); window.scrollTo(0, 0); } else if (d.d) { S.dk = d.d === '1'; put('keys:symdk', S.dk ? '1' : ''); dark(); }
    else if (d.cp) pick(S.sel || '·'); else if (d.fv) fav();
  });
  window.addEventListener('scroll', function () { cancelAnimationFrame(spy._r); spy._r = requestAnimationFrame(function () { spy(); }); }, { passive: true });
  $('sfont').addEventListener('change', function () { var o = this.value; $('sfin').hidden = o !== '*'; if (o === '*') $('sfin').focus(); else useFont(o); });
  $('sfin').addEventListener('change', function () { var f = this.value.trim(); if (!f) return; if (ready && !has(f, 'A') && !has(f, '★') && !has(f, '가')) { X.toast('이 컴퓨터에 없는 폰트입니다'); return; } useFont(f); });
}
/* index.html 이 부름: 맥 특수문자를 열면 on, 다른 프로그램으로 가면 off */
window.SYMUI = {
  init: init, on: function () { S.on = true; $('symv').hidden = false; document.documentElement.classList.add('symon'); dark(); body(); detail(); },
  off: function () { S.on = false; $('symv').hidden = true; document.documentElement.classList.remove('symon', 'dk', 'symup'); }, reset: function () { S.f = 'all'; },
  groups: function () { return D.G.reduce(function (a, g) { return a.concat(g[2].map(function (c) { return [c[1], c.L.map(function (x) { return [BY[x][1], x, BY[x][3], BY[x][2]]; })]; })); }, []); }
};
})();
