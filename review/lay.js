/* PLYSH 검수기 새 화면 (2026-12-23 실장님: "검수레이아웃 이게 최선이니? 너무 복잡해서 쓸맛이 안나")
   넣는 화면 → 검수 중 → 결과 화면. 한 번에 하나만 보인다.
   검사 · 저장 · 기록은 batch.js 것을 그대로 쓰고, 여기서는 칸을 옮겨 담고 결과를 다시 그리기만 한다.
   통합 · 문자 · 인쇄 · 이미지 검수가 모두 이 화면을 쓴다. 옛 화면은 주소에 ?rv=1 을 붙이면 나온다. */
(function () {
'use strict';
var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
var RV = window.PLYSH_REVIEW, esc = RV.esc, H = document.documentElement, B = null, on = false, ST = 'in', SEL = null, ROWS = [], drawn = null, TAB = 'list';
if (H.hasAttribute('data-oldlay')) return;   // index.html 머리에서 정함 (?rv=1)
var MODE = null;
function isT() { return RVM.cur === 'text'; }
function ic(p, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
var P = { x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 6l-6 6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>' };

/* ── 있던 칸을 빌려 오고 되돌려 놓기 ── */
var HOME = [];
function lend(sel, to) { var e = $(sel); if (!e) return; var m = document.createComment(sel); e.parentNode.insertBefore(m, e); HOME.push([e, m]); $(to).appendChild(e); }
function giveBack() { HOME.reverse().forEach(function (h) { h[1].parentNode.insertBefore(h[0], h[1]); h[1].remove(); }); HOME = []; }

function build() {
  if ($('#lay')) return;
  var d = document.createElement('div'); d.id = 'lay'; d.className = 'noprint';
  d.innerHTML =
    '<section class="lyIn">' +
      '<div class="lyCard" id="lyDrop"><div class="lyPaste" id="lyPaste"></div>' +
        '<div class="lyZone" id="lyZone"><b></b><span></span><button type="button" class="lyB">파일 고르기</button></div>' +
        '<div class="lyFoot"><button type="button" class="lyB" id="lyPick">' + ic(P.file) + '<span>파일 넣기</span></button><em></em></div>' +
        '<div id="lyFiles"></div>' +
        '<div id="lyAuto" hidden><div class="lyA"><span id="lyAt"></span><button type="button" class="lyT" id="lyFixB" aria-expanded="false">고치기</button></div>' +
          '<div id="lyFix" hidden><div class="lyG"><label id="lyF1"><i>아티스트</i></label><label id="lyF2"><i>타이틀</i></label><label id="lyF3"><i>발매일</i></label></div><div id="lyFn"></div><div id="lyFq"></div></div></div>' +
        '<div id="lyGo"></div></div>' +
      '<div class="lyFold" id="lyMore">' +
        '<details id="lyRule"><summary>표기 규칙' + ic(P.down) + '</summary><div class="lyD"></div></details>' +
        '<details id="lySpec"><summary><b></b><em></em>' + ic(P.down) + '</summary><div class="lyD"></div></details>' +
        '<details id="lySet"><summary>검수 기준<em></em>' + ic(P.down) + '</summary><div class="lyD"></div></details>' +
        '<details id="lyHist"><summary>검수 기록' + ic(P.down) + '</summary><div class="lyD"></div></details></div>' +
    '</section>' +
    '<section class="lyRun" id="lyRun"></section>' +
    '<section class="lyOut"><div class="lyHd"><button type="button" class="lyB ico" id="lyBack" aria-label="넣은 글로 돌아가기">' + ic(P.back) + '</button><div class="lyN"><b id="lyName"></b><span id="lySum"></span></div><button type="button" class="lyB" id="lySheet">결과지</button><button type="button" class="lyB" id="lyNew">새 검수</button></div>' +
      '<div id="lyTabs"></div>' +
      '<div class="lySeg" id="lySeg"><button type="button" data-t="list">고칠 목록</button><button type="button" data-t="src">원본</button></div>' +
      '<div class="lyTwo"><div class="lySrc" id="lySrc"></div><div class="lyList" id="lyList"></div></div>' +
      '<details class="lyCard lyGr" id="lyAll"><summary><b>전체 검사표</b>' + ic(P.down) + '</summary><div class="lyD"></div></details></section>';
  $('.wrap').insertBefore(d, $('#specRep'));
  $('#lyPick').onclick = $('#lyZone').onclick = function () { $('#pick').click(); };
  $('#lySet').addEventListener('change', input); $('#lySet').addEventListener('click', function () { setTimeout(input, 0); });
  var dz = $('#lyDrop'); ['dragover', 'dragenter'].forEach(function (k) { dz.addEventListener(k, function (e) { e.preventDefault(); dz.classList.add('on'); }); });
  dz.addEventListener('dragleave', function (e) { if (!dz.contains(e.relatedTarget)) dz.classList.remove('on'); });
  dz.addEventListener('drop', function (e) { dz.classList.remove('on'); if (e.dataTransfer.files.length) { e.preventDefault(); B.addFiles(e.dataTransfer.files); } });
  $('#lyFixB').onclick = function () { fix($('#lyFix').hidden); };
  $('#lySpec').addEventListener('toggle', function () { if (isT() && this.open !== H.hasAttribute('data-spon')) $('#spOn').click(); input(); });
  $('#lyRule').addEventListener('toggle', function () { if (this.open && $('#rulesEd').hidden) $('#rulesOpen').click(); });
  $('#lyBack').onclick = function () { go('in'); };
  $('#lyNew').onclick = function () { B.reset(); $('#ttl').value = ''; $('#relD').value = ''; $('#ttl').oninput(); fix(false); go('in'); };
  $('#lySheet').onclick = function () { B.printSheet(B.RS); };
  $$('#lySeg button').forEach(function (b) { b.onclick = function () { tab(b.dataset.t); }; });
  $('#pasteTa').addEventListener('input', function () { if (on) input(); });
}
function fix(v) { $('#lyFix').hidden = !v; $('#lyFixB').textContent = v ? '접기' : '고치기'; $('#lyFixB').setAttribute('aria-expanded', !!v); }
function tab(t) { TAB = t; $('.lyOut').setAttribute('data-tab', t); $$('#lySeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); }); }
var DROP = { '': ['검수할 파일을 여기에 놓아 주세요', 'PDF · AI · JPG · PNG'], print: ['인쇄소에 넘길 파일을 여기에 놓아 주세요', 'PDF · AI · JPG · PNG'], img: ['사진이나 이미지를 여기에 놓아 주세요', 'JPG · PNG · PDF, 같은 품목은 한 번에'] };
function enter() {
  var t = isT(), nm = RVM.cur === '' || t;   // nm: 타이틀 · 발매일을 쓰는 검수
  on = true; MODE = RVM.cur; build();
  if (t) lend('#pasteTa', '#lyPaste'); else { $('#lyZone b').textContent = DROP[MODE][0]; $('#lyZone span').textContent = DROP[MODE][1]; }
  $('#lyPick span').textContent = t ? '파일 넣기' : '파일 더 넣기'; $('.lyFoot em').textContent = t ? 'PDF · AI · TXT' : '';
  $('#lyF2').hidden = $('#lyF3').hidden = !nm; $('#lyRule').hidden = MODE === 'print'; $('#lySet').hidden = t; $('#lySpec summary b').textContent = t ? '사양서와 비교' : '사양서';
  lend('#go', '#lyGo'); lend('#artQ', '#lyF1'); if (nm) { lend('#ttl', '#lyF2'); lend('#relD', '#lyF3'); lend('#relNote', '#lyFn'); } lend('#flist', '#lyFq');
  lend('#artInfo', '#lyRule .lyD'); lend('#rulesEd', '#lyRule .lyD'); lend('#autoN', '#lyRule .lyD'); lend('#autoL', '#lyRule .lyD');
  lend('#specMode', '#lySpec .lyD'); $$('#specCard > .sm').forEach(function (e, i) { e.setAttribute('data-ls', i); lend('[data-ls="' + i + '"]', '#lySpec .lyD'); }); lend('#specSum', '#lySpec .lyD'); lend('#specView', '#lySpec .lyD');
  if (!t) { $('#specChkGo').parentNode.setAttribute('data-ls', 'chk'); lend('[data-ls="chk"]', '#lySpec .lyD'); lend('#setG', '#lySet .lyD'); $$('#setCard > .note').forEach(function (e, i) { e.setAttribute('data-ls', 'n' + i); lend('[data-ls="n' + i + '"]', '#lySet .lyD'); }); }
  lend('#chk', '#lyAll .lyD'); lend('#rep', '#lyAll .lyD');
  lend('#hist', '#lyHist .lyD'); lend('#prog', '#lyRun');
  $('#pasteTa').placeholder = '검수할 글자를 붙여 넣어 주세요';
  $('#lySpec').open = t && H.hasAttribute('data-spon');
  tab('list'); fix(false); SEL = null;
  // 이 검수로 돌린 결과가 남아 있으면 결과 화면으로, 아니면 넣는 화면으로 (넣어 둔 파일은 그대로)
  if (B.running) go('run'); else if (mine()) { result(); go('out'); } else go('in');
}
function mine() { return B.RS.length && B.cur && B.RS.every(function (r) { return !r.mode || r.mode === RVM.cur; }); }
function go(s) { ST = s; H.setAttribute('data-lay', s); top0(); if (s !== 'run') setTimeout(top0, 60); if (s === 'in') input(); }
function top0() { try { window.scrollTo({ top: 0, behavior: 'instant' }); if (window.parent !== window) window.parent.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) {} }

/* ── 넣는 화면 ── */
function dm(d) { return d ? d.slice(2).replace(/-/g, '.') : ''; }
function input() {
  if (!on || !B) return;
  var F = B.Q.filter(function (q) { return !q.paste; }), any = F.length || B.pasted().trim();
  $('#lyFiles').innerHTML = F.map(function (q) { return '<span class="lyF">' + ic(P.file, 18) + '<b>' + esc(q.file.name) + '</b><button type="button" data-id="' + q.id + '" aria-label="빼기">' + ic(P.x, 16) + '</button></span>'; }).join('');
  $$('#lyFiles button').forEach(function (b) { b.onclick = function () { B.drop(B.Q.filter(function (q) { return q.id === +b.dataset.id; })[0]); }; });
  $('#lyDrop').classList.toggle('has', !!F.length); $('#lyDrop').classList.toggle('fm', !isT()); $('#lyZone').hidden = isT() || !!F.length; $('.lyFoot').hidden = $('#lyGo').hidden = !isT() && !F.length;
  $('#lyAuto').hidden = !any;
  if (any) {
    var a = B.art, t = B.title(), r = B.rel().d, S = [], it = []; F.forEach(function (q) { if (q.prodName && it.indexOf(q.prodName) < 0) it.push(q.prodName); });
    S.push(a ? '<b>' + esc(a) + '</b>' : '<i>아티스트 없음</i>');
    if (!isT()) S.push(it.length ? '<b>' + esc(it[0]) + (it.length > 1 ? ' 외 ' + (it.length - 1) : '') + '</b>' : '<i>품목 없음</i>');
    if (RVM.cur === '' || isT()) { if (t || F.length) S.push(t ? '<b>' + esc(t) + '</b>' : '<i>타이틀 없음</i>'); S.push(r ? '<b>' + dm(r) + ' 발매</b>' : '<i>발매일 없음</i>'); }
    $('#lyAt').innerHTML = S.join('<s></s>');
    if (!$('#artQ').value) $('#artQ').placeholder = a || '아티스트 이름'; $('#ttl').placeholder = t || '프로젝트 타이틀';
  }
  $('#lyFq').hidden = F.length < 1;
  var SP = B.SPEC, sn = SP.sheet ? SP.sheet.name || '고름' : SP.items.length || (SP.text || '').trim() ? '넣음' : SP.att.length ? SP.att[0].name : '', ch = Object.keys(RV.DEF).filter(function (k) { return RV.SET[k] !== RV.DEF[k]; }).length;
  $('#lySpec em').textContent = isT() ? ($('#lySpec').open ? '켬' : '') : sn || '없음'; $('#lySet em').textContent = ch ? ch + '개 바꿈' : '기본값';
}

/* ── 결과 화면 ── */
var GN = [['m', '꼭 고칠 것'], ['c', '확인할 것'], ['i', '참고']];
function grp(x) { return x.code === 'autoname' ? 'c' : B.typo(x) || x.sev === 'err' ? 'm' : x.sev === 'warn' || x.sev === 'adv' && /^(face|photo|img)$/.test(x.cat) ? 'c' : 'i'; }
function clean(t) { return String(t || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function rowsOf(r) {
  var L = [], at = {}, ord = { m: 0, c: 1, i: 2 };
  r.issues.forEach(function (x) {
    if (x.hidden) return;
    if (!(x.items && x.items.length) && !RVM.M.text.ok(x)) {   // 인쇄 · 이미지 문제: 같은 문제는 한 줄로 묶고 쪽을 모음
      var kk = [x.code, x.title].join('|'), g = grp(x), w = at[kk], bx = B.boxesOf(x).map(function (b) { return { p: x.page, b: b }; }), d = clean(x.detail);
      if (!w) L.push(w = at[kk] = { k: kk, x: x, t: '', ti: clean(x.title), ds: [], dp: [], pg: [], at: [], n: 0, g: g });
      if (g === 'm' || g === 'c' && w.g === 'i') w.g = g;
      w.n++; w.at = w.at.concat(bx); if (x.page != null && w.pg.indexOf(x.page) < 0) w.pg.push(x.page); if (d && w.ds.indexOf(d) < 0) { w.ds.push(d); w.dp.push(x.page); } return;
    }
    var it = x.items && x.items.length ? x.items : [{ t: x.detail, bs: B.boxesOf(x) }];
    it.forEach(function (o) {
      var t = String(o.t || '').replace(/^\d+곳 · /, '').replace(/<[^>]+>/g, '').trim(), k = [x.code, x.title, t].join('|'), bs = (o.bs || [o.b]).filter(function (b) { return Array.isArray(b) && b.length === 4; }).map(function (b) { return { p: x.page, b: b }; });
      if (at[k]) { at[k].at = at[k].at.concat(bs); at[k].n++; return; }
      L.push(at[k] = { k: k, x: x, t: t, c: o.c || '', at: bs, n: 1, g: grp(x) });
    });
  });
  // 영어 문법기가 같은 자리에서 같은 말을 또 잡은 것은 한 번만
  L = L.filter(function (w) { return !(w.x.code === 'grammar' && w.at[0] && L.some(function (o) { return o !== w && o.g === 'm' && part(o.t).to && part(o.t).to === part(w.t).to && o.at.some(function (a) { return a.p === w.at[0].p && Math.abs(a.b[1] - w.at[0].b[1]) < 30; }); })); });
  L.forEach(function (w, i) { w.o = i; var a = w.at[0]; w.y = a ? a.p * 1e5 - a.b[3] : w.pg && w.pg.length ? w.pg[0] * 1e5 : 1e9; });
  L.sort(function (a, b) { return ord[a.g] - ord[b.g] || a.y - b.y || a.o - b.o; }); L.forEach(function (w, i) { w.i = i; });
  return L;
}
function dkey(r) { return 'rv:fix:' + r.file; }
function dones(r) { if (!r._done) { try { r._done = JSON.parse(sessionStorage.getItem(dkey(r)) || '{}'); } catch (e) { r._done = {}; } } return r._done; }
function part(t) { // 'A → B'는 고칠 말과 바른 말, '“A” 까닭'은 고칠 말과 까닭으로 나눔
  var m = t.split(' → '), q; if (m.length === 2 && m[1].length <= 60) return { a: m[0].replace(/^“|”$/g, ''), to: m[1] };
  q = t.match(/\d+곳 · “([^”]+)”$/); if (q) return { a: q[1].replace(/^[\s\/]+/, '') };
  q = t.match(/^“([^”]+)”\s*(.*)$/); return q ? { a: q[1], why: q[2] } : { a: t };
}
function txt(w) { if (w.ti) return '<b>' + esc(w.ti) + '</b>'; var p = part(w.t); return p.to ? '<span class="old">' + esc(p.a) + '</span><span class="ar">→</span><b>' + esc(p.to) + '</b>' : '<b>' + esc(p.a || w.x.title) + '</b>'; }
function sub(r, w) {
  if (!w.ti) return (w.t ? esc(part(w.t).why || w.x.title) : '') + (w.n > 1 ? ' · ' + w.n + '곳' : '') + (r.pages.length > 1 && w.at[0] && !r.paste ? ' · ' + esc(RV.pl(r, w.at[0].p)) : '');
  var S = []; if (w.ds.length === 1) S.push(esc(w.ds[0])); if (w.n > 1) S.push(w.n + '곳');
  if (r.pages.length > 1 && w.pg.length) S.push(esc(w.pg.slice(0, 6).map(function (p) { return RV.pl(r, p); }).join(', ')) + (w.pg.length > 6 ? ' 외 ' + (w.pg.length - 6) : ''));
  return S.join(' · ');
}
function more(r, w) { return (w.ti && w.ds.length > 1 ? '<em>' + w.ds.slice(0, 8).map(function (d, i) { return (r.pages.length > 1 && w.dp[i] != null ? esc(RV.pl(r, w.dp[i])) + ' · ' : '') + esc(d); }).join('<br>') + (w.ds.length > 8 ? '<br>외 ' + (w.ds.length - 8) + '가지' : '') + '</em>' : '') + (w.x.fix ? '<em>' + esc(clean(w.x.fix)) + '</em>' : ''); }
function result() {
  var r = B.cur; if (!r) return; var multi = B.RS.length > 1; drawn = r;
  $('#lyName').textContent = r.file.replace(/\.txt$/i, function (m) { return r.paste ? '' : m; });
  $('#lyTabs').innerHTML = multi ? B.RS.map(function (q, i) { return '<button type="button" data-i="' + i + '" class="' + (q === r ? 'on' : '') + '">' + esc(q.file) + '</button>'; }).join('') : '';
  $$('#lyTabs button').forEach(function (b) { b.onclick = function () { SEL = null; B.select(B.RS[+b.dataset.i]); result(); }; });
  if (r.fatal) { $('#lySum').textContent = '열지 못했어요'; $('#lySrc').innerHTML = ''; $('#lyList').innerHTML = '<div class="lyCard lyE"><b>' + esc(r.fatal) + '</b><span>' + esc(r.fatalSub || '') + '</span></div>'; return; }
  ROWS = rowsOf(r); var D = dones(r), C = B.checks(r), okL = C.filter(function (c) { return c.st === 'ok' || c.st === 'chk' && !c.L.length && !c.man; }), man = C.filter(function (c) { return c.man; });
  var h = '';
  if (!ROWS.some(function (w) { return w.g !== 'i'; })) h += '<div class="lyCard lyE"><b>고칠 곳을 찾지 못했어요</b><span>' + okL.length + '가지를 검사했어요.</span></div>';
  GN.forEach(function (g) {
    var L = ROWS.filter(function (w) { return w.g === g[0]; }); if (!L.length) return;
    var b = L.map(function (w) { return '<div class="lyR' + (D[w.k] ? ' done' : '') + '" data-i="' + w.i + '"><button type="button" class="ck" aria-label="고쳤음" aria-pressed="' + !!D[w.k] + '">' + ic(P.ok, 14) + '</button><button type="button" class="tx"><span class="mn">' + txt(w) + '</span><small>' + sub(r, w) + '</small><span class="mo">' + more(r, w) + '<span class="sn"></span></span></button></div>'; }).join('');
    h += g[0] === 'i' ? '<details class="lyCard lyGr"><summary><b>' + g[1] + '</b><span>' + L.length + '</span>' + ic(P.down) + '</summary>' + b + '</details>' : '<div class="lyCard lyGr"><h3><b class="' + g[0] + '">' + g[1] + '</b><span class="cn" data-g="' + g[0] + '"></span></h3>' + b + '</div>';
  });
  if (man.length) h += '<div class="lyCard lyGr"><h3><b>직접 볼 것</b></h3>' + man.map(function (c) { return '<div class="lyR lyM' + (r.checked[c.n] ? ' done' : '') + '" data-n="' + esc(c.n) + '"><button type="button" class="ck" aria-label="봤음" aria-pressed="' + !!r.checked[c.n] + '">' + ic(P.ok, 14) + '</button><button type="button" class="tx"><span class="mn">' + esc(c.n) + '</span></button></div>'; }).join('') + '</div>';
  if (okL.length) h += '<details class="lyCard lyGr"><summary><b>통과한 항목</b><span>' + okL.length + '</span>' + ic(P.down) + '</summary><p>' + okL.map(function (c) { return esc(c.n); }).join('<br>') + '</p></details>';
  $('#lyList').innerHTML = h;
  $$('#lyList .lyM').forEach(function (e) { $('.ck', e).onclick = $('.tx', e).onclick = function () { var k = e.dataset.n; r.checked[k] = !r.checked[k]; e.classList.toggle('done', r.checked[k]); $('.ck', e).setAttribute('aria-pressed', r.checked[k]); }; });
  $$('#lyList .lyR:not(.lyM)').forEach(function (e) {
    var w = ROWS[+e.dataset.i];
    $('.ck', e).onclick = function () { if (D[w.k]) delete D[w.k]; else D[w.k] = 1; e.classList.toggle('done', !!D[w.k]); this.setAttribute('aria-pressed', !!D[w.k]); try { sessionStorage.setItem(dkey(r), JSON.stringify(D)); } catch (x) {} C.forEach(function (c) { if (!c.L.length) return; var M = ROWS.filter(function (q) { return c.L.indexOf(q.x) > -1; }); r.checked[c.n] = !!M.length && M.every(function (q) { return D[q.k]; }); }); sum(r); paint(); };
    $('.tx', e).onclick = function () { pick(SEL === w.i ? null : w.i, true); };
  });
  src(r); SEL = null; sum(r); paint();
}
function sum(r) {
  var D = dones(r), n = {}, d = {}; ROWS.forEach(function (w) { n[w.g] = (n[w.g] || 0) + 1; if (D[w.k]) d[w.g] = (d[w.g] || 0) + 1; });
  $$('#lyList .cn').forEach(function (e) { var g = e.dataset.g; e.textContent = d[g] ? n[g] - d[g] + ' 남음' : n[g]; });
  var L = GN.slice(0, 2).filter(function (g) { return n[g[0]] - (d[g[0]] || 0) > 0; }).map(function (g) { return g[1] + ' ' + (n[g[0]] - (d[g[0]] || 0)); });
  $('#lySum').textContent = L.length ? L.join(' · ') : n.m || n.c ? '모두 확인했어요' : '고칠 곳 없음';
}
/* 원본: 붙여 넣은 글은 글 그대로, 파일은 페이지 그림 위에 자리를 표시 */
var MC = document.createElement('canvas').getContext('2d');
function src(r) {
  var h = '', vis = ROWS.filter(function (w) { return w.at.length; });
  if (r.paste) {
    MC.font = "12px 'Pretendard Variable', Pretendard, sans-serif"; var last = null, bl = [];
    r.pages.forEach(function (Pg) { (Pg.tc || []).forEach(function (t) {
      if (t.ln !== last) { if (last !== null) for (var i = last + 1; i < t.ln; i++) bl.push('<p class="e"></p>'); bl.push([]); last = t.ln; }
      var ch = Array.from(t.s).map(function (c) { return { c: c, w: [] }; }), x = t.x, acc = '', E = ch.map(function (c) { var a = x; acc += c.c; x = t.x + MC.measureText(acc).width; return [a, x]; });
      ch.forEach(function (c, i) { c.m = (E[i][0] + E[i][1]) / 2; c.y = t.y; c.p = Pg.i; });
      bl[bl.length - 1].push(ch); }); });
    var LN = bl.map(function (l) { return typeof l === 'string' ? null : [].concat.apply([], l); });
    vis.forEach(function (w) { var a0 = part(w.t).a.replace(/^[^ ]+ 안 /, ''); w.at.forEach(function (a) { LN.forEach(function (C) { if (!C) return;
      var In = function (c) { return c.p === a.p && a.b[1] <= c.y + 4 && a.b[3] >= c.y + 4 && c.m > a.b[0] && c.m < a.b[2]; }, hit = C.map(In), at = hit.indexOf(true); if (at < 0) return;
      // 상자는 어림한 자리라, 고칠 말이 그 줄에 그대로 있으면 가장 가까운 곳을 글자 단위로 맞춤
      var s = C.map(function (c) { return c.c; }).join(''), U = Array.from(a0), best = -1; if (s.length === C.length && U.length === a0.length) for (var i = s.indexOf(a0); a0 && i > -1; i = s.indexOf(a0, i + 1)) if (best < 0 || Math.abs(i - at) < Math.abs(best - at)) best = i;
      C.forEach(function (c, i) { if ((best > -1 ? i >= best && i < best + a0.length : hit[i]) && c.w.indexOf(w.i) < 0) c.w.push(w.i); }); }); }); });
    h = '<div class="lyTxt">' + bl.map(function (l, li) {
      if (typeof l === 'string') return l; var C = LN[li], s = '', i = 0;
      while (i < C.length) { var k = C[i].w.join(','), t = ''; while (i < C.length && C[i].w.join(',') === k) t += C[i++].c; s += k ? '<mark data-w="' + k + '">' + esc(t) + '</mark>' : esc(t); }
      return '<p>' + s + '</p>'; }).join('') + '</div>';
  } else h = r.pages.map(function (Pg) {
    var m = vis.map(function (w) { return w.at.filter(function (a) { return a.p === Pg.i; }).map(function (a) { var q = RV.toPx(Pg, a.b); return '<mark data-w="' + w.i + '" style="left:' + (q[0] / Pg.cw * 100 - 0.4) + '%;top:' + (q[1] / Pg.ch * 100 - 0.3) + '%;width:' + ((q[2] - q[0]) / Pg.cw * 100 + 0.8) + '%;height:' + ((q[3] - q[1]) / Pg.ch * 100 + 0.6) + '%"></mark>'; }).join(''); }).join('');
    return '<figure data-p="' + Pg.i + '"' + (m ? '' : ' class="cl"') + '><figcaption>' + esc(RV.pl(r, Pg.i)) + '<button type="button" class="lyT" data-v="' + Pg.i + '">크게 보기</button></figcaption><div class="im"><img src="' + Pg.thumb + '" alt="" loading="lazy" style="aspect-ratio:' + Pg.cw + '/' + Pg.ch + '">' + m + '</div></figure>'; }).join('');
  $('#lySrc').innerHTML = h; $('#lySrc').className = 'lySrc' + (r.paste ? ' t' : '');
  $$('#lySrc mark').forEach(function (m) { m.onclick = function () { var L = m.dataset.w.split(',').map(Number), i = L.indexOf(SEL); pick(L[(i + 1) % L.length], false); }; });
  $$('#lySrc [data-v]').forEach(function (b) { b.onclick = function () { RV.view(r, +b.dataset.v, null); }; });
}
function paint() {
  var D = dones(drawn);
  $$('#lySrc mark').forEach(function (m) { var L = m.dataset.w.split(',').map(Number), O = L.filter(function (i) { return !D[ROWS[i].k]; }); var g = O.length ? O.map(function (i) { return ROWS[i].g; }) : []; m.className = (O.length ? g.indexOf('m') > -1 ? 'm' : g.indexOf('c') > -1 ? 'c' : 'i' : 'd') + (L.indexOf(SEL) > -1 ? ' on' : ''); });
  $$('#lyList .lyR').forEach(function (e) { e.classList.toggle('on', +e.dataset.i === SEL); });
}
function phone() { return window.innerWidth < 760; }
async function pick(i, fromList) {
  SEL = i; paint(); if (i === null) return;
  var w = ROWS[i], e = $('#lyList .lyR[data-i="' + i + '"]'), m = $$('#lySrc mark').filter(function (q) { return q.dataset.w.split(',').indexOf(String(i)) > -1; })[0];
  if (!fromList) { if (phone()) tab('list'); var dt = e.closest('details'); if (dt) dt.open = true; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  if (phone()) { // 휴대폰은 원본이 옆에 없으니 그 자리를 목록 안에서 바로 보여 줌
    var s = $('.sn', e); if (s.innerHTML) return;
    if (drawn.paste) { if (m) { var p = m.closest('p').cloneNode(true); s.className = 'sn t'; s.appendChild(p); $$('mark', p).forEach(function (q) { if (q.dataset.w.split(',').indexOf(String(i)) < 0) q.className = ''; }); } }
    else if (w.at.length) { var u = await B.crop(drawn, w.at.length ? { page: w.at[0].p, boxes: [w.at[0].b], sev: w.x.sev } : w.x); if (u) s.innerHTML = '<img src="' + u + '" alt="">'; }
  } else if (!m && fromList && w.pg && w.pg.length) { var fg = $('#lySrc figure[data-p="' + w.pg[0] + '"]'); if (fg) $('#lySrc').scrollTo({ top: fg.offsetTop - $('#lySrc').offsetTop, behavior: 'smooth' });
  } else if (m && fromList) { var S = $('#lySrc'), a = m.getBoundingClientRect(), z = S.getBoundingClientRect(); S.scrollTo({ top: S.scrollTop + a.top - z.top - z.height / 3, behavior: 'smooth' }); }
}

window.RVLAY = {
  start: function () { B = window.RVB; this.sync(); },
  sync: function () {
    B = window.RVB; if (!B) return;
    if (!on || MODE !== RVM.cur) { if (on) giveBack(); enter(); return; }
    if (B.running) { if (ST !== 'run') go('run'); return; }
    if (ST === 'run') { if (B.RS.length) { SEL = null; if (!B.cur) return; if (!mine()) { go('in'); return; } result(); go('out'); tab('list'); } else go('in'); return; }
    if (ST === 'in') input();
  }
};
})();
