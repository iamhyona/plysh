/* PLYSH 화면 자동 검수 (2026-12-13)
   사용: PLYSH를 연 탭에서  fetch('tools/ui-audit.js').then(r=>r.text()).then(t=>(0,eval)(t)).then(r=>console.log(r))
   각 화면을 열어 실제 값을 재고, 기준 밖 값을 화면별로 모아 돌려준다. 보고 전에 반드시 돌린다. */
(async function () {
  var KEYS = ['pj', 'todo', 'wl', 'qk', 'ct', 'exp', 'mrep', 'filename', 'review', 'gcheck', 'wo', 'paper', 'cut', 'spec', 'doc', 'items', 'pack', 'opp', 'logo', 'fonts', 'pt', 'ref', 'checklist', 'impose'];
  /* 버튼 태그지만 버튼이 아닌 것(검수 제외, 2026-12-13 판단): 달력 날짜 칸·팬톤 색 칸·용어 카드·품목 카드는 카드 부품이라 높이 기준이 다름,
     분할 전환 안쪽 항목(.aseg/.seg)은 바깥 트랙이 36, 사이드바 머리(.sbh)·프로젝트 목록 행(.spi .m)·목록 접기 줄(.pjdh)은 행 부품, 밑줄 글자 링크(.lnk .lk)는 글자 링크,
     검색칸 안쪽 input은 바깥 칸이 높이를 가짐, 연락망 이름칩(.ctp)은 카드. */
  var EXEMPT = '.sat,.sun,.hol,.has,.td,.out,.pa,.sw,.rhc,.th,.ctp,.sbh button,.spi .m,.pjdh,.aseg button,.seg button,.lnk,.lk,.acts button,.pcell,[class*=cell],.grid>button,.dtabs button,.rpi .rpt';   /* 2026-12-14: 할 일 한 줄의 글자 영역(한·두 줄로 높이가 달라지는 본문)은 단추 높이 기준에서 제외 */
  var H = [52, 46, 40, 36, 32, 44, 28], RAD = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 50, 999];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var res = [];
  function scan(doc, ox, label) {
    var w = doc.defaultView, v = [], seenH = {}, rad = {}, emoji = 0, ul = 0, tight = 0;
    var EMO = /[←-⇿☀-➿⭐\uD83C-\uDBFF]/;
    doc.querySelectorAll('button,a,input,select,textarea,.card,[class*=chip],[class*=btn]').forEach(function (e) {
      var b = e.getBoundingClientRect(), cs = w.getComputedStyle(e);
      if (b.width < 24 || b.height < 20 || cs.display === 'none' || !e.offsetParent) return;
      /* 팝업 열리는 중 transform·투명·화면 밖 요소는 제외 (실제 높이는 offsetHeight로) */
      for (var an = e, hid = false; an && an.nodeType === 1; an = an.parentElement) { var ac = w.getComputedStyle(an); if (ac.visibility === 'hidden' || parseFloat(ac.opacity) < 0.5 || ac.pointerEvents === 'none' && an !== e) { hid = true; break; } }
      if (hid) return;
      var tag = e.tagName;
      if (/^(BUTTON|INPUT|SELECT)$/.test(tag) && !e.matches(EXEMPT) && !(tag === 'BUTTON' && e.offsetHeight >= 60) && !(tag === 'INPUT' && /^(search|text)$/.test(e.type) && e.parentElement && e.parentElement.offsetHeight >= 36)) { var hh = e.offsetHeight; if (H.indexOf(hh) < 0 && b.width > 60 && (e.textContent.trim() || tag !== 'BUTTON')) { var kk = hh + ' ' + tag + '.' + String(e.className).split(' ')[0]; seenH[kk] = (seenH[kk] || 0) + 1; } }
      var r = Math.round(parseFloat(cs.borderTopLeftRadius) || 0);
      if (b.width > 120 && b.height > 60 && RAD.indexOf(r) < 0) rad[r] = (rad[r] || 0) + 1;
      if (tag === 'A' && cs.textDecorationLine.indexOf('underline') >= 0 && e.textContent.trim()) ul++;
      if (/^(BUTTON|A)$/.test(tag) && !e.matches(EXEMPT) && e.offsetHeight < 60 && e.textContent.trim() && e.querySelector('svg')) {
        var pl = parseFloat(cs.paddingLeft); if (pl < 8 && b.width > 40) tight++;
      }
    });
    doc.body.querySelectorAll('button,a,h1,h2,h3,b,span,p,li,td').forEach(function (e) { if (e.children.length === 0 && EMO.test(e.textContent) && e.offsetParent) emoji++; });
    /* 04번 문서 추가 검사 (2026-12-14): 점선 · 떠 있는 검정 라벨 · 박스 안의 박스 · 부모 폭 넘침 */
    var dash = 0, blk = 0, nest = 0, clip = 0;
    doc.querySelectorAll('body *').forEach(function (e) {
      if (!e.offsetParent && e.tagName !== 'BODY') return;
      var cs = w.getComputedStyle(e), b = e.getBoundingClientRect();
      if (b.width < 8 || b.height < 2) return;
      if (/dashed|dotted/.test(cs.borderTopStyle + cs.borderBottomStyle + cs.borderLeftStyle + cs.borderRightStyle) || /dasharray/.test(cs.backgroundImage) && !e.closest('svg,.gph,[class*=graph],[class*=chart]')) { if (!e.closest('svg,.gph,[class*=graph],[class*=chart]')) dash++; }
      if (e.id === 'qtip' && e.classList.contains('on')) blk++;
      if (cs.position === 'fixed' && b.width < 200 && b.height < 40 && cs.backgroundColor === 'rgb(25, 31, 40)' && e.textContent.trim() && !/toast|tip|bs|sheet|dim/i.test(e.id + e.className)) blk++;
      var par = e.parentElement;
      if (par && /(^|\s)card(\s|$)/.test(e.className) && /(^|\s)card(\s|$)/.test(par.className)) nest++;
      if (cs.position !== 'fixed' && cs.position !== 'absolute' && par && par !== doc.body && b.width > 40 && b.right - par.getBoundingClientRect().right > 2) { var po = w.getComputedStyle(par).overflowX; if (po === 'hidden' && !par.matches('.tw,.tbl,[class*=scroll],table')) clip++; }
    });
    /* 항목 5: 나란한 카드 맨 위 선(1px 오차) · 항목 6: 한 줄 안 버튼·입력 높이 혼합 */
    var topx = 0, mixh = 0;
    doc.querySelectorAll('body *').forEach(function (par) {
      if (!par.offsetParent || par.children.length < 2 || par.children.length > 12) return;
      var kids = [].slice.call(par.children).filter(function (c) { var b = c.getBoundingClientRect(), cs = w.getComputedStyle(c); return c.offsetParent && b.width > 120 && b.height > 60 && cs.position !== 'absolute' && cs.position !== 'fixed' && /(^|\s)card(\s|$)/.test(c.className); });
      if (kids.length >= 2) { var row = kids.filter(function (c) { return Math.abs(c.getBoundingClientRect().top - kids[0].getBoundingClientRect().top) < 40; }); if (row.length >= 2) { var t0 = row[0].getBoundingClientRect().top; if (row.some(function (c) { var d = Math.abs(c.getBoundingClientRect().top - t0); return d > 1 && d < 40 })) topx++; } }
      var ctl = [].slice.call(par.children).filter(function (c) { return c.offsetParent && /^(BUTTON|INPUT|SELECT)$/.test(c.tagName) && !c.matches(EXEMPT) && c.offsetWidth > 60 && c.offsetHeight < 60 && (c.tagName !== 'BUTTON' || c.textContent.trim()); });
      if (ctl.length >= 2) { var hs = {}; ctl.forEach(function (c) { hs[c.offsetHeight] = 1; }); if (Object.keys(hs).length > 1 && Math.abs(ctl[0].getBoundingClientRect().top - ctl[ctl.length - 1].getBoundingClientRect().top) < 20) mixh++; }
    });
    if (topx) v.push('나란한 카드 위 선 어긋남 ' + topx + '곳');
    if (mixh) v.push('한 줄 안 높이 혼합 ' + mixh + '곳');
    if (dash) v.push('점선 ' + dash + '개');
    if (blk) v.push('떠 있는 검정 라벨 ' + blk + '개');
    if (nest) v.push('박스 안의 박스 ' + nest + '개');
    if (clip) v.push('부모 폭 넘어 잘림 ' + clip + '개');
    if (Object.keys(seenH).length) v.push('버튼·입력 높이 기준 밖 ' + JSON.stringify(seenH));
    if (Object.keys(rad).length) v.push('박스 모서리 기준 밖 ' + JSON.stringify(rad));
    if (emoji) v.push('기호·이모지 글자 ' + emoji + '개');
    if (ul) v.push('밑줄 링크 ' + ul + '개');
    if (tight) v.push('좌우 여백 8 미만 버튼 ' + tight + '개');
    return v;
  }
  for (var i = 0; i < KEYS.length; i++) {
    var k = KEYS[i], row = { k: k, issues: [] };
    try { navGo(k); } catch (e) { row.issues.push('열기 실패'); res.push(row); continue; }
    await wait(1800);
    window.scrollTo(0, 0);
    var n = document.querySelector('#npg'), h1 = n && n.querySelector('h1');
    if (!h1 || !h1.offsetHeight) row.issues.push('제목 없음'); else { row.title = h1.textContent; var hc = getComputedStyle(h1); row.h1 = hc.fontSize + '/' + hc.fontWeight + '/' + hc.color; if (Math.round(h1.getBoundingClientRect().left) !== Math.round(document.querySelector('#npg h1').getBoundingClientRect().left)) row.issues.push('제목 좌측선 다름'); }
    var f = [].slice.call(document.querySelectorAll('#tkWrap iframe,#rvF,#imF')).filter(function (x) { return x.getBoundingClientRect().width > 300; })[0];
    var left = h1 ? Math.round(h1.getBoundingClientRect().left) : 0, content = null;
    try {
      var d = f ? f.contentDocument : document, ox = f ? f.getBoundingClientRect().left : 0;
      var first = [].slice.call(d.querySelectorAll('.card,.wrap>*,main>*,section,.tg,.dsl')).filter(function (e) { var b = e.getBoundingClientRect(); return b.width > 200 && b.height > 40; }).sort(function (x, y) { return x.getBoundingClientRect().left - y.getBoundingClientRect().left; })[0];
      if (first) { var fb = first.getBoundingClientRect(); content = Math.round(ox + fb.left); if (Math.abs(content - left) > 2 && Math.abs(content - (left - 16)) > 2) row.issues.push('본문 왼쪽 ' + content + ' ≠ 제목 ' + left); }
      scan(d, ox, k).forEach(function (m) { row.issues.push(m); });
    } catch (e) { row.issues.push('내부 검사 불가'); }
    try {
      var tt = row.title ? row.title.trim() : '';
      if (tt) { var cnt = 0; document.querySelectorAll('#npg h1, #main h1, #main h2').forEach(function (e) { if (e.offsetParent && e.textContent.trim() === tt) cnt++; }); if (cnt > 1) row.dupTitle = cnt; }
      var nx = h1 && h1.nextElementSibling; if (nx && nx.offsetParent && /^(P|DIV|SPAN)$/.test(nx.tagName) && nx.textContent.trim().length > 4 && !nx.querySelector('button,input,select') && nx.getBoundingClientRect().height < 60) row.sub = nx.textContent.trim().slice(0, 24);
      var mw = f || [].slice.call(document.querySelectorAll('#main,#rvWrap,#imWrap,#tkWrap')).filter(function (e) { return e.offsetParent && e.getBoundingClientRect().width > 300; })[0]; if (mw) row.right = Math.round(mw.getBoundingClientRect().right - (f ? 16 : parseFloat(getComputedStyle(mw).paddingRight) || 0));  /* 본문 안쪽 끝: 도구 iframe은 안쪽 여백 16, 앱 화면은 #main 오른쪽 여백 */
    } catch (e) {}
    res.push(row);
  }
  var hs = {}; res.forEach(function (r) { if (r.h1) hs[r.h1] = (hs[r.h1] || 0) + 1; });
  if (Object.keys(hs).length > 1) { var main = Object.keys(hs).sort(function (x, y) { return hs[y] - hs[x]; })[0]; res.forEach(function (r) { if (r.h1 && r.h1 !== main) r.issues.push('제목 글자 ' + r.h1 + ' ≠ 기준 ' + main); }); }
  /* 항목 1·2·4 (04번 문서): 제목 중복 · 제목 아래 설명 줄 · 본문 오른쪽 끝 폭 */
  var rights = {};
  res.forEach(function (r) { if (r.right) rights[r.right] = (rights[r.right] || 0) + 1; });
  var mainR = Object.keys(rights).sort(function (x, y) { return rights[y] - rights[x]; })[0];
  res.forEach(function (r) {
    if (r.dupTitle) r.issues.push('같은 화면에 제목 글자 ' + r.dupTitle + '회 반복');
    if (r.sub) r.issues.push('제목 아래 설명 줄: ' + r.sub);
    if (r.right && mainR && Math.abs(r.right - mainR) > 2 && !/^(gcheck|doc|review)$/.test(r.k)) r.issues.push('본문 오른쪽 끝 ' + r.right + ' ≠ 기준 ' + mainR);
  });
  var bad = res.filter(function (r) { return r.issues.length; });
  return { 검사: res.length + '개 화면', 문제있음: bad.length, 상세: bad.map(function (r) { return r.k + ' · ' + (r.title || '') + ' → ' + r.issues.join(' / '); }) };
})();
