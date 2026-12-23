/* 2026-12-22 자료 메뉴 공통 화면 (가공 · 제품 소재 · 부자재 · 포장재)
   첫 화면 = 구획마다 6칸 카드(그림 + 이름 + 한 줄), 구획을 누르면 그 구획 첫 항목 상세,
   구획 = 그 구획 항목을 한 화면에 이어 붙임(오른쪽 네비) + 한 줄 표(종류 · 특징 · 주의) + 쓰는 소재 · 아이템. 데이터는 각 폴더 data.js 의 BOOK */
(function () {
/* 12-23 실장님 '책 부속 · 링 나누지 말고 하나로': B.JOIN = {받는 항목: [합칠 항목]} → 합칠 항목의 표 · 용어 · 접힌 칸 · 견본 · 구조(종류 목록)를 받는 항목 뒤에 붙이고 메뉴 · 구획에서 뺌. 옛 주소(#bookring)는 B.ALIAS로 받는 항목에 */
(function (B) { var J = B.JOIN || {}, AL = B.ALIAS = B.ALIAS || {}, PC = (window.PIC || {})[(String(B.file).match(/tools\/(\w+)/) || [])[1]] || {};
  var re = function (o, fr, to) { if (!o) return; Object.keys(o).forEach(function (z) { var i = z.lastIndexOf('|'); if (i > 0 && z.slice(i + 1) === fr && !o[z.slice(0, i) + '|' + to]) o[z.slice(0, i) + '|' + to] = o[z]; }); };
  Object.keys(J).forEach(function (to) { var t = B.P.filter(function (x) { return x[0] === to; })[0]; if (!t) return;
    J[to].forEach(function (fr) { var i = -1; B.P.forEach(function (x, j) { if (x[0] === fr) i = j; }); if (i < 0) return; var f = B.P[i];
      t[5] = t[5].concat(f[5]);
      ['ADD', 'CX', 'TREE'].forEach(function (n) { if (B[n] && B[n][fr]) B[n][to] = (B[n][to] || []).concat(B[n][fr]); });
      if (B.SW && B.SW[fr]) B.SW[to] = (B.SW[to] || []).concat(B.SW[fr].filter(function (q) { return (B.SW[to] || []).indexOf(q) < 0; }));
      if (B.MERGE && B.MERGE[fr]) B.MERGE[to] = Object.assign({}, B.MERGE[fr], B.MERGE[to] || {});
      re(B.RW, fr, to); re(B.MX, fr, to); re(PC, fr, to);
      B.P.splice(i, 1); B.STAGES.forEach(function (st) { st[3] = st[3].filter(function (k) { return k !== fr; }); }); AL[fr] = to; }); });
})(window.BOOK);
var B = window.BOOK, P = B.P, STAGES = B.STAGES;
window.BKV = ((document.currentScript || {}).src || '').split('v=')[1] || '';
var BY = {}, ST = {}, STOF = {};
P.forEach(function (x) { BY[x[0]] = x; if (B.ADD && B.ADD[x[0]]) x[5] = x[5].concat(B.ADD[x[0]]); });   /* 2026-12-22 실장님: 용어(인쇄소 현장 용어 등)도 해당 항목 표 안에 */
STAGES.forEach(function (s) { ST[s[0]] = s; s[3].forEach(function (k) { STOF[k] = s; }); });
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
var BKN = (String(B.file).match(/tools\/(\w+)/) || [])[1];
var ico = function (x) { var g = (window.ICO || {})[BKN + '-' + x[0]]; return g ? ic('').replace(/<path[^>]*>/, g) : ic(x[3]); };   /* 픽토그램 97종(icons.js), 없는 항목은 예전 그림 */
function card(k) { var x = BY[k]; return '<button type="button" class="pc" data-go="' + k + '"><span class="pi">' + ico(x) + '</span><b>' + esc(x[1]) + '</b></button>'; }   /* 12-22 23:01 실장님: 카드는 이름만 (한 줄 설명 안 씀) */
function stageSec(s) { return '<section class="sec"><div class="cmsh"><b>' + esc(s[1]) + '</b></div><div class="gr">' + s[3].map(card).join('') + '</div></section>'; }
/* 2026-12-22 실장님: 구획(합성 소재 등)은 아크릴 · 플라스틱 … 을 한 화면에 이어 붙여 스크롤로 쭉 보기. 오른쪽 네비 = 항목 바로가기 + 지금 보는 항목의 색인 */
/* 2026-12-22 실장님: 소재 하나 = 큰 박스, 안에 박스 3개(종류 · 가공 방식 · 작업 용어). 섞여 있던 '가공 · 용어' 줄은 하나씩 나눔 */
var RC = { /* 줄 이름 → k 종류 · p 가공 · t 용어 (묶음 기본값보다 우선) */
  'T (두께)': 't', '보호 필름': 't', '아크릴 스탠드': 'k', '아크릴 셰이커': 'k', '아크릴 블록': 'k', '키링 구멍': 't',
  '파팅 라인': 't', '게이트 자국': 't', '버': 't', '스크래치 가공': 'p', '카드 넘버링': 'p', '엠보싱 · 티핑': 'p',
  '축광': 'k', '마블': 'k', '소성': 'p', '유약': 't', '금형': 't', '핀 뱃지': 'k', '캔뱃지': 'k', '틴케이스': 'k', '금속 북마크': 'k', '메탈 키링 · 케이스': 'k',
  '뱃지 잠금': 't', '니켈 프리': 't', '도금 색': 'p', '금속 표면 마감': 'p', '비즈 줄 · 와이어': 'k', '비즈 마감 부속': 'k', '비즈 크기': 't', '코드 팁': 'k', '스토퍼': 'k' };
function gKind(n) { return /가공|마감|꿰기/.test(n) ? 'p' : /용어|납품/.test(n) ? 't' : 'k'; }
var BXN = { k: '종류', p: '가공 방식', t: '작업 용어' };
function boxes(k) {
  var x = BY[k], b = { k: [], p: [], t: [] };
  x[5].forEach(function (g, gi) { var d = gKind(g[0]), parts = { k: [], p: [], t: [] };
    g[1].forEach(function (r) { parts[RC[r[0]] || d].push(r); });
    ['k', 'p', 't'].forEach(function (q) { if (parts[q].length) b[q].push({ g: [g[0], parts[q]], id: k + '-g' + gi + q }); }); });
  var o = ['k', 'p', 't'].map(function (q) { return { q: q, t: BXN[q], g: b[q], cx: [], sw: [] }; });
  o[1].xr = ((window.XREF || {})[MYBK] || {})[k] || [];
  cxOf(k).forEach(function (c, ci) { o[/^부위|용어/.test(c[0]) ? 2 : 0].cx.push({ c: c, id: k + '-cx' + ci }); });
  /* 2026-12-22 실장님: 견본을 따로 빼지 않고 해당 줄(면 · 마 …) 옆 '스와치' 버튼으로 → swRow / 줄이 없는 견본은 제목 옆 버튼 */
  return o.filter(function (z) { return z.g.length || z.cx.length || z.sw.length || (z.xr && z.xr.length); });
}
/* 2026-12-22 실장님: 포장재 설명에 해당 규격 찾기가 있으면 버튼으로 연결 */
var PKF = { opp: ['opp', 'OPP 봉투'], slide: ['zip', 'PVC 슬라이드 지퍼백'], padded: ['env', '안전봉투'], mailer: ['mail', '택배봉투'], carton: ['box', '무지 박스'], foldbox: ['box', '무지 박스'], tin: ['tin', '틴케이스'], blister: ['bl', '블리스터'], sheet: ['bl', '블리스터'], clearcase: ['pet', '투명 케이스'] };
function item(k) {
  var x = BY[k];
  var h = '<section class="sec ih" id="i-' + k + '">' +
    '<div class="hd"><span class="pi">' + ico(x) + '</span><div><h1>' + esc(x[1]) + '</h1><p>' + esc(x[4]) + '</p>' +
    ((B.ORIG || {})[k] && LAY === 'card' ? '<p class="orig"><b>원판</b>' + esc(B.ORIG[k].t) + '</p>' : '') +
    swHead(k) +
    (MYBK === 'pkg' && PKF[k] ? '<button type="button" class="pkb" data-pk="' + PKF[k][0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>포장재 규격 찾기 · ' + PKF[k][1] + '</button>' : '') + '</div></div>';
  h += swHeadP(k);
  boxes(k).forEach(function (z) {
    h += '<div class="bx" id="' + k + '-b' + z.q + '"><h2 class="bxh">' + z.t + '</h2>';
    if (z.g.length && LAY === 'card') h += (/종류/.test(z.t) ? cmpBtn(k) : '') + z.g.map(function (y) { return cards(y.g, y.id, k); }).join('');
    else if (z.g.length) h += '<div class="tb th"><div>' + '이름' + '</div><div>특징</div><div>주의 · 기재</div></div>' + z.g.map(function (y, yi) { return tbl(y.g, y.id, yi === 0 && (y.g[0] === '종류' || y.g[0] === z.t || (z.g.length === 1 && /용어/.test(y.g[0]) && z.q === 't'))); }).join('')  /* 2026-12-22 실장님: 열 머리 '종류'와 묶음 띠 '종류'가 두 번 나오지 않게 */;
    /* 가공 메뉴에서 이 소재에 쓰는 가공 (누르면 가공 메뉴 그 항목으로) */
    if (z.xr && z.xr.length) h += '<p class="xrh">가공 메뉴에서 이 소재에 쓰는 가공</p><div class="xr">' + z.xr.map(function (r) { return '<button type="button" data-xp="proc|' + r[0] + '"><b>' + esc(r[1]) + '</b><span>' + esc(r[2]) + '</span><i class="ar"></i></button>'; }).join('') + '</div>';
    /* 2026-12-22 실장님: 길거나 따로 보는 용어(부위 명칭 · 박 품번 · 용지 도감)는 견본처럼 접어 두고 눌러야 펼침 */
    z.cx.forEach(function (y) { var c = y.c;
      h += '<div class="swb" id="' + y.id + '"><button type="button" class="swh" data-sw="1"><b>' + esc(c[0]) + '</b><span class="swo">펼치기</span><i class="cv"></i></button><div class="swc" hidden>' +
        (c[2] ? '<button type="button" class="cxl" data-ref="' + esc(c[2]) + '">사진으로 부위 보기</button>' : '') +
        '<div class="tb th"><div>' + (/^부위/.test(c[0]) ? '부위' : '종류') + '</div><div>설명</div><div>' + (/^부위/.test(c[0]) ? '다른 이름' : '주의 · 기재') + '</div></div>' + c[1].map(function (g, gi) { var pp = (MD.PARTS_PH || {})[g[0]]; return (pp ? fig(pp[1], 'https://tse1.mm.bing.net/th/id/' + pp[0], g[0], esc(g[0]) + ' · 출처 ' + esc(pp[2]) + ' · 참고용', 'pp') : '') + tbl(g, y.id + '-' + gi); }).join('') + '</div></div>'; });
    /* 2026-12-22 실장님: 실제 색 견본은 접어 두고 눌러야 펼침 (종류 박스 안) */
    z.sw.forEach(function (y) { var d = y.d;
      h += '<div class="swb" id="' + y.id + '"><button type="button" class="swh" data-sw="1"><b>견본 · ' + esc(d.t) + '</b><span class="swo">견본 보기</span><i class="cv"></i></button><div class="swc" hidden><p class="sd">' + esc(d.d) + '</p><div class="spec">' + d.spec.map(function (q) { return '<span><b>' + esc(q[0]) + '</b>' + esc(q[1]) + '</span>'; }).join('') + '</div>' +
        d.g.map(function (g) { return '<div class="gt">' + esc(g[0]) + (g[1] ? '<em>' + esc(g[1]) + '</em>' : '') + '</div><div class="sw">' + g[2].map(function (c) { return '<button type="button" data-n="' + esc(d.t + ' ' + c[0]) + '">' + chip(c) + '<span class="nm">' + esc(c[0]) + '</span>' + (c[2] ? '<span class="ds">' + esc(c[2]) + '</span>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
        '<p class="nt"><b class="unv">화면 참고색 · 공식 색 코드 아님</b> 실제 소재 색은 모니터와 달라요. 발주는 업체 실물 견본 · 공식 색 번호로 확정하세요. 색을 누르면 이름이 복사돼요.</p></div></div>'; });
    h += '</div>';
  });
  /* 2026-12-22 실장님: '쓰는 아이템' 칸은 눌러도 연결되는 곳이 없어 뺌 */
  return h + '</section>';
}
/* 12-22 23:00 실장님: 구획 항목을 이어 붙여 스크롤로 넘기지 말고, 항목은 왼쪽 메뉴에서 하나씩 고름.
   중메뉴(구획) = 구조도 한 화면, 항목 = 그 항목만. 오른쪽 사이드바 = 그 항목의 내용 구분(종류 · 가공 방식 · 작업 용어 > 묶음) */
function cardView(s, k) {
  if (!BY[k]) {
    var nv = '<div class="rw"><nav class="rn"><div class="rt">' + esc(s[1]) + '</div>' + s[3].map(function (n) { return '<button type="button" class="r1" data-go="' + n + '">' + esc(BY[n][1]) + '</button>'; }).join('') + '</nav></div>';
    var tr = secTree(s);
    return tr ? '<div class="stw">' + tr + '</div>' : '<div class="dl"><div class="dm"><section class="sec"><div class="gr">' + s[3].map(card).join('') + '</div></section></div>' + nv + '</div>';   /* 구조도는 넓게: 오른쪽 사이드바 없이 (항목은 왼쪽 메뉴) */
  }
  var nav = '<div class="rw"><nav class="rn"><div class="rt">' + esc(BY[k][1]) + '</div>' + boxes(k).map(function (z) {
    var sub = z.g.filter(function (y) { return y.g[0] && y.g[0] !== z.t && (LAY !== 'card' || cards(y.g, y.id, k)); });
    return '<button type="button" class="r1" data-to="' + k + '-b' + z.q + '">' + z.t + '</button>' + (sub.length > 1 ? '<div class="r2 op">' + sub.map(function (y) { return '<button type="button" data-to="' + y.id + '">' + esc(y.g[0]) + '</button>'; }).join('') + '</div>' : '');
  }).join('') + '</nav></div>';
  return '<div class="dl"><div class="dm">' + item(k) + '</div>' + nav + '</div>';
}
function stageView(s) {
  var nav = '<div class="rw"><nav class="rn"><div class="rt">' + esc(s[1]) + '</div>' + (LAY === 'card' && s[3].some(function (n) { return (B.TREE || {})[n]; }) ? '<button type="button" class="r1" data-to="st-' + s[0] + '">구조</button>' : '') + s[3].map(function (n) {
    var y = BY[n];
    return '<button type="button" class="r1" data-to="i-' + n + '" data-k="' + n + '">' + esc(y[1]) + '</button>' +
      '<div class="r2" data-k="' + n + '">' + boxes(n).map(function (z) { return '<button type="button" data-to="' + n + '-b' + z.q + '">' + z.t + '</button>'; }).join('') + '</div>';
  }).join('') + '</nav></div>';
  return '<div class="dl"><div class="dm">' + (LAY === 'card' ? secTree(s) : '') + s[3].map(item).join('') + '</div>' + nav + '</div>';
}
/* 스크롤 위치에 맞춰 오른쪽 네비의 지금 항목을 켬 */
function spy() {
  if (LAY === 'card') { var bs = document.querySelectorAll('.rn [data-to]'), on = null; bs.forEach(function (b) { var el = document.getElementById(b.dataset.to); if (el && el.getBoundingClientRect().top <= 90) on = b; }); if (!on && bs.length) on = bs[0]; bs.forEach(function (b) { b.classList.toggle('on', b === on); }); return; }
  var hs = document.querySelectorAll('.ih'); if (!hs.length) return;
  if (!document.documentElement.clientHeight || !hs[0].getBoundingClientRect().height) return;   /* 2026-12-22 실장님: 숨은 화면에서 잘못 잰 항목(플라스틱 → 아크릴)으로 메뉴가 바뀌지 않게 */
  var k = hs[0].id.slice(2), y = 90;
  hs.forEach(function (h) { if (h.getBoundingClientRect().top <= y) k = h.id.slice(2); });
  if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 2) k = hs[hs.length - 1].id.slice(2);
  if (spy.want && BY[spy.want] && document.getElementById('i-' + spy.want)) k = spy.want;   /* 메뉴에서 고른 항목은 직접 스크롤하기 전까지 그대로 */
  if (k === spy.k) return; spy.k = k;
  document.querySelectorAll('.rn .r1').forEach(function (b) { b.classList.toggle('on', b.dataset.k === k); });
  document.querySelectorAll('.rn .r2').forEach(function (b) { b.classList.toggle('op', b.dataset.k === k); });
  cur = k; try { history.replaceState(null, '', '#' + k); } catch (e) {}
  /* 2026-12-22 실장님: 왼쪽 메뉴에 항목까지 → 보고 있는 항목을 왼쪽 메뉴에 켬 */
  clearTimeout(spy.ps); spy.ps = setTimeout(function () { try { if (spy.s && window.parent !== window && window.parent.plyshSync) window.parent.plyshSync(B.file, spy.k); } catch (e) {} }, 120);
}
window.addEventListener('scroll', function () { if (!spy.t) spy.t = requestAnimationFrame(function () { spy.t = 0; spy(); }); }, { passive: true });
/* 2026-12-22 실장님: 예전처럼 설명에 사진 · 색 견본. 줄을 펼칠 때 그림 (media.js) */
var MD = window.MEDIA || {}, PH = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/></svg>';
var SIP = {}; Object.keys(MD.GL_SI || {}).forEach(function (k) { var p = k.split('|')[0]; (SIP[p] = SIP[p] || []).push(k); });
function hasMedia(v) { return !!((MD.GL_EXT && MD.GL_EXT[v]) || (MD.GL_IMG && MD.GL_IMG[v]) || (MD.GL_SW && MD.GL_SW[v]) || SIP[v]); }
function fig(href, src, alt, cap, cls) { return '<figure class="mph' + (cls ? ' ' + cls : '') + '"><a href="' + esc(href) + '" target="_blank" rel="noopener"><img loading="lazy" referrerpolicy="no-referrer" src="' + esc(src) + '" alt="' + esc(alt) + '" onerror="this.closest(\'figure\').remove()"></a><figcaption>' + cap + '</figcaption></figure>'; }
function photo(v) {
  var x = (!(MD.GL_IMG || {})[v] || (MD.GL_BAD || {})[v]) && (MD.GL_EXT || {})[v];
  if (x) return fig(x[1], 'https://tse1.mm.bing.net/th/id/' + x[0], v + ' 예시', '출처 ' + esc(x[2]) + ' · 참고용');
  var g = (MD.GL_IMG || {})[v]; if (!g) return '';
  var f = encodeURIComponent(g[0].replace(/ /g, '_'));
  return fig('https://commons.wikimedia.org/wiki/File:' + f, 'https://commons.wikimedia.org/wiki/Special:FilePath/' + f + '?width=640', v + ' 예시', '사진 ' + esc(g[1]) + ' · ' + esc(g[2]) + ' · 위키미디어 커먼즈');
}
function mediaHtml(v, md) {   /* md: 'nosw' = 줄 펼침(색은 스와치 창으로) · 'sw' = 스와치 창(색만) */
  var h = '<div class="mdx">' + (md === 'sw' ? '' : photo(v)), sw = md === 'nosw' ? null : (MD.GL_SW || {})[v], sp = md === 'sw' ? null : (MD.GL_SPEC || {})[v];
  if (sp && sp.length) h += '<div class="spec">' + sp.map(function (q) { return '<span><b>' + esc(q[0]) + '</b>' + esc(q[1]) + '</span>'; }).join('') + '</div>';
  if (sw && sw.length) { var open = false; h += '<div class="msw">'; sw.forEach(function (c) {
      if (/^§/.test(c[0])) { if (open) h += '</div>'; h += '<div class="gt">' + esc(c[0].replace(/^§\s*/, '')) + '</div><div class="sw">'; open = true; return; }
      if (!open) { h += '<div class="sw">'; open = true; }
      h += '<button type="button" data-n="' + esc(v + ' ' + c[0]) + '"><i class="chip" style="background:' + esc(c[1]) + '"></i><span class="nm">' + esc(c[0]) + '</span>' + (c[2] ? '<span class="ds">' + esc(c[2]) + '</span>' : '') + '</button>'; });
    if (open) h += '</div>'; h += '<p class="nt"><b class="unv">' + ((window.SWNOTE || {})[v] ? esc(window.SWNOTE[v]) : /마라톤|MARATHON/i.test(v) ? '번호 · 이름: 마라톤 공식 · 화면 색: 참고 근사치' : '화면 참고색 · 공식 색 코드 아님') + '</b> 실제 색은 모니터와 달라요. 발주는 공식 색표 번호로 확정하세요. 색을 누르면 이름이 복사돼요.</p></div>'; }
  var si = md === 'sw' ? null : SIP[v]; if (si) h += '<div class="msi">' + si.map(function (k) { var e = MD.GL_SI[k], a = e[1] || []; return a.length ? fig('https://www.bing.com/images/search?q=' + encodeURIComponent(e[0]), 'https://tse1.mm.bing.net/th/id/' + a[0][0] + '?w=240&h=240&c=7', k.split('|')[1], '<b>' + esc(k.split('|').slice(1).join('|')) + '</b>출처 ' + esc((a[0][1] || '').replace(/^www\./, ''))) : ''; }).join('') + '</div>';
  return h + '</div>';
}
/* ===== 2026-12-22 실장님: 실무형 라이브러리 1단계 — 출처 링크 아이콘 5종 · 미확인 표시 · 통합 검색과 필터 ===== */
var LK = window.LINKS || {};   /* 2단계부터 채움: { 이름: { buy: [[주소, 판매처]], src: [[주소, 이름]], chart: [[주소, 이름]], spec: [[주소, 이름]], sup: [[주소, 이름]] } } */
var LKI = [
  ['buy', 'PURCHASE', '구매', '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6"/>'],
  ['src', 'SOURCE', '출처', '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'],
  ['chart', 'COLOR CHART', '공식 컬러 차트', '<path d="M4 4h6v16H4z"/><path d="M10 7l5-2 4 13-5 2"/><path d="M7 16h0"/>'],
  ['spec', 'SPEC SHEET', '사양서 · 카탈로그', '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>'],
  ['sup', 'SUPPLIER', '제조사 · 제작 업체', '<path d="M3 21V10l6 4V10l6 4V6l6 3v12z"/><path d="M7 18h2M12 18h2M17 18h2"/>']];
function srcOf(v) {
  var x = (!(MD.GL_IMG || {})[v] || (MD.GL_BAD || {})[v]) && (MD.GL_EXT || {})[v]; if (x) return [[x[1], x[2] + ' (사진 출처)']];
  var g = (MD.GL_IMG || {})[v]; if (g) return [['https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(g[0].replace(/ /g, '_')), '위키미디어 커먼즈 (' + g[2] + ')']];
  return [];
}
function links(v) { var o = LK[v] || {}, s = (o.src || []).concat(srcOf(v)); return { buy: o.buy || [], src: s, chart: o.chart || [], spec: o.spec || [], sup: o.sup || [] }; }
/* 아이콘 5개는 늘 같은 자리. 없는 것은 흐리게(누를 수 없음) */
function lkBar(v) {
  var L = links(v), any = false;
  var h = '<div class="lkb">' + LKI.map(function (d) { var a = L[d[0]]; if (a.length) any = true;
    return a.length ? '<a class="lk" href="' + esc(a[0][0]) + '" target="_blank" rel="noopener" title="' + d[1] + ' · ' + esc(a[0][1]) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d[3] + '</svg><span>' + d[1] + '</span></a>'
      : '<span class="lk off" title="' + d[1] + ' · ' + d[2] + ' 아직 없음"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d[3] + '</svg><span>' + d[1] + '</span></span>'; }).join('') + '</div>';
  return h + (any ? '' : '<p class="unv">출처 없음 · 추후 보완</p>');
}
/* 통합 검색 (네 메뉴 전체 · 국문 · 영문 · 색 이름 · 색 번호). 색인은 처음 입력할 때 불러옴 */
var SQ = { q: '', bk: '', ph: 0, sw: 0, no: 0 }, NMB = { mat: '제품 소재', sub: '부자재', pkg: '포장재', proc: '가공' }, MYBK = (B.file.match(/tools\/(\w+)\//) || [])[1];
function sbar() {
  document.body.classList.add('bk-' + MYBK); var d = document.createElement('div'); d.id = 'sbar';
  d.innerHTML = '<div class="sbi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="sq" type="search" placeholder="소재 · 부자재 · 포장재 · 가공 전체 검색 (국문 · 영문 · 색 이름 · 색 번호)" autocomplete="off"></div>' +
    (LAY === 'card' ? '' : '<div class="sfl">' + [['', '전체']].concat(Object.keys(NMB).map(function (k) { return [k, NMB[k]]; })).map(function (x) { return '<button type="button" data-sbk="' + x[0] + '"' + (x[0] === '' ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') +
    '<i class="sdv"></i>' + [['ph', '사진 있음'], ['sw', '색 견본'], ['no', '출처 없음']].map(function (x) { return '<button type="button" class="tg2" data-stg="' + x[0] + '"><i class="ck"></i>' + x[1] + '</button>'; }).join('') + '</div>') + (LAY === 'card' ? '' : '<div id="sres" hidden></div>');
  var app = document.getElementById('app'); app.parentNode.insertBefore(d, app);
  if (LAY === 'card') { document.documentElement.classList.add('lay-card'); d.querySelector('#sq').placeholder = '전체 검색'; var rs = document.createElement('div'); rs.id = 'sres'; rs.hidden = true; app.parentNode.insertBefore(rs, app); }
  var t; document.getElementById('sq').addEventListener('input', function (e) { SQ.q = e.target.value.trim(); clearTimeout(t); t = setTimeout(sRun, 120); });
}
function sLoad(cb) { if (window.SIDX) return cb(); if (sLoad.w) return sLoad.w.push(cb); sLoad.w = [cb]; var s = document.createElement('script'); s.src = '../book/search.js?v=' + (window.BKV || ''); s.onload = function () { sLoad.w.forEach(function (f) { f(); }); }; document.head.appendChild(s); }
function sRun() {
  var R = document.getElementById('sres'), app = document.getElementById('app'), act = SQ.q || SQ.ph || SQ.sw || SQ.no;
  if (!act) { R.hidden = true; app.hidden = false; placeS(); spy.k = ''; spy(); return; }
  placeS(1);
  sLoad(function () {
    var q = SQ.q.toLowerCase().replace(/\s+/g, ''), hits = [], seen = {};
    window.SIDX.forEach(function (r) {
      if (SQ.bk && r[0] !== SQ.bk) return;
      var nm = r[6] === 'c' ? r[3].split(' ')[0] : r[3];
      if (SQ.ph && !(MD.GL_EXT[r[3]] || MD.GL_IMG[r[3]])) return;
      if (SQ.sw && !(r[6] === 'c' || MD.GL_SW[r[3]])) return;
      if (SQ.no && (r[6] === 'c' || links(r[3]).src.length || (LK[r[3]] && LK[r[3]].buy))) return;
      if (q && (r[3] + r[4] + r[5] + r[2]).toLowerCase().replace(/\s+/g, '').indexOf(q) < 0) return;
      var key = r[0] + r[1] + r[3]; if (seen[key]) return; seen[key] = 1; hits.push(r);
    });
    /* 2026-12-22 실장님: 결과는 경로별로 묶고(경로 한 번만), 색은 색 칩 격자로 — 가독성 */
    var G = [], GI = {}, sh = hits.slice(0, 300);
    sh.forEach(function (r) { var k = r[2]; if (!(k in GI)) { GI[k] = G.length; G.push({ p: k, c: r[6] === 'c', h: [] }); } G[GI[k]].h.push(r); });
    var hit = function (r) { return esc(r[0] + '|' + r[1] + '|' + (r[6] === 'c' ? r[2].split(' › ').pop() : r[3])); };
    R.innerHTML = '<div class="sh2"><b>' + hits.length + '건</b>' + (hits.length > 300 ? '<span>앞 300건만 보여요. 검색어를 더 넣어 주세요.</span>' : '') + '</div>' + (hits.length ? G.map(function (g) {
      var head = '<div class="sgh"><span>' + esc(g.p) + '</span><em>' + g.h.length + '</em></div>';
      if (g.c) { var row = g.p.split(' › ').pop(), L = MD.GL_SW[row] || [], HX = {}; L.forEach(function (c) { HX[c[0]] = c[1]; });
        return '<div class="sgp">' + head + '<div class="sgc">' + g.h.map(function (r) { var code = r[3].slice(row.length + 1); return '<button type="button" class="sc" data-hit="' + hit(r) + '"><i style="background:' + esc(HX[code] || '#fff') + '"></i><b>' + esc(code) + '</b>' + (r[4] ? '<span>' + esc(r[4]) + '</span>' : '') + '</button>'; }).join('') + '</div></div>'; }
      return '<div class="sgp">' + head + '<div class="srl">' + g.h.map(function (r) { return '<button type="button" class="sr" data-hit="' + hit(r) + '"><b>' + esc(r[3]) + '</b>' + (r[4] ? '<span class="sd2">' + esc(r[4]) + '</span>' : '') + '</button>'; }).join('') + '</div></div>';
    }).join('') : '<p class="nt">찾는 자료가 없어요.</p>');
    R.hidden = false; app.hidden = true;
  });
}
/* 검색 결과 → 그 줄로 이동해 펼침 (다른 메뉴면 왼쪽 메뉴까지 옮겨 감) */
function hitGo(bk, k, n) {
  if (bk !== MYBK) { try { localStorage.setItem('book:go', JSON.stringify({ bk: bk, k: k, n: n })); } catch (e) {}
    var stk = (window.STK[bk] || {})[(window.ITS[bk] || {})[k]];
    if (window.parent !== window && window.parent.plyshOpenTool && stk) window.parent.plyshOpenTool(stk); else location.href = '../' + bk + '/#' + k; return; }
  document.getElementById('sq').value = ''; SQ.q = ''; SQ.ph = SQ.sw = SQ.no = 0; document.querySelectorAll('.sfl .tg2').forEach(function (b) { b.classList.remove('on'); }); sRun();
  go(k); openRow(k, n);
}
function openRow(k, n) {
  var it = document.getElementById('i-' + k); if (!it) return;
  var cells = [], e = it; while (e && (e === it || !e.classList.contains('ih'))) { [].push.apply(cells, e.querySelectorAll('.tb > div.a')); e = e.nextElementSibling; }
  var a = cells.filter(function (c) { return c.title === n; })[0]; if (!a) { it.scrollIntoView({ block: 'start' }); return; }
  var sec = a.closest('.swb'); if (sec && sec.querySelector('.swc').hidden) swOpen(sec, true);
  var f = a; while (f && !f.classList.contains('f')) f = f.nextElementSibling;
  if (f && f.hidden) a.click();
  a.scrollIntoView({ block: 'center' }); a.classList.add('hi'); setTimeout(function () { a.classList.remove('hi'); }, 1800);
}
function pendingGo() { try { var g = JSON.parse(localStorage.getItem('book:go') || 'null'); if (!g || g.bk !== MYBK) return; localStorage.removeItem('book:go'); setTimeout(function () { go(g.k, true); openRow(g.k, g.n); }, 60); } catch (e) {} }
function cxOf(k) { return (B.CX && B.CX[k]) || []; }
/* 2026-12-22 실장님: 표 글은 잘리지 않게(줄바꿈) + 칸마다 비슷한 길이로. 긴 특징 · 주의는 앞부분만 칸에, 나머지는 펼침에.
   펼침에는 칸에 이미 보인 글을 되풀이하지 않고 더 있는 내용 · 사진 · 링크만. 색은 '스와치' 버튼 창으로 */
function cut(t, n) { t = t || ''; if (t.length <= n) return [t, ''];
  var best = -1, re = /( · |, |\. |; | — )/g, m; while ((m = re.exec(t))) { if (m.index <= n && m.index >= 8) best = m.index; }
  if (best < 0) { re.lastIndex = 0; while ((m = re.exec(t))) { if (m.index >= 8) { best = m.index; break; } } }
  if (best > n * 1.6) best = -1;
  return best < 0 ? [t, ''] : [t.slice(0, best), t.slice(best).replace(/^( · |, |\. |; | — )/, '')]; }
function rest(full, shown) { if (!full) return ''; var f = full.replace(/\.$/, ''), s0 = (shown || '').replace(/\.$/, ''); if (!s0 || f === s0) return f === s0 ? '' : full;
  if (f.indexOf(s0) === 0) return f.slice(s0.length).replace(/^[\s.·,]+/, ''); return full; }
function hasSw(v) { return !!(((MD.GL_SW || {})[v] || []).length || swRow(v)); }
function tbl(g, id, nob) { var shp = /^구매 가능 상품/.test(g[0]); return '<div class="tb' + (shp ? ' shp' : '') + '" id="' + id + '">' + (nob ? '' : '<div class="tg">' + esc(g[0]) + '</div>') + g[1].map(function (r) {
  var b1 = shp ? [r[1], ''] : cut(r[1], 34), c1 = shp ? [r[2] || '', ''] : cut(r[2] || '', 34), more = [];
  var fr = rest(r[3], r[1]); if (fr && fr === r[3]) more.push(fr); else { if (b1[1]) more.push(b1[1]); if (fr) more.push(fr); }
  if (c1[1]) more.push('주의 · ' + c1[1]);
  var ph = !!((MD.GL_EXT || {})[r[0]] || (MD.GL_IMG || {})[r[0]] || SIP[r[0]]), sw = hasSw(r[0]);
  return '<div class="a" title="' + esc(r[0]) + '"><span class="an">' + esc(r[0]) + (ph ? '<i class="ph" title="사진 있음">' + PH + '</i>' : '') + '</span>' + (sw ? '<button type="button" class="swr" data-swm="' + esc(r[0]) + '">' + SWI + '스와치</button>' : '') + '</div><div class="b"><span class="bt">' + esc(b1[0]) + '</span><i class="cv"></i></div><div class="c"><span class="bt">' + esc(c1[0] || '-') + '</span></div>' +
    '<div class="f" hidden data-full="1" data-m="' + esc(r[0]) + '">' + (more.length ? '<p class="fx">' + more.map(esc).join('<br>') + '</p>' : '') + '</div>'; }).join('') + '</div>'; }
function swOpen(sec, on) { var c = sec.querySelector('.swc'); c.hidden = !on; if (on) markMore(); sec.classList.toggle('op', on); var o = sec.querySelector('.swo'); o.textContent = on ? '접기' : (o.dataset.t || (o.dataset.t = o.textContent)); if (!on) o.textContent = o.dataset.t; }
/* 2026-12-22 실장님: 줄 이름 → 견본 세트[:묶음]. 책마다 따로 */
var ROWSW = {
  mat: { '면 (코튼)': 'sew', '캔버스': 'sew', '린넨': 'sew', '저지': 'sew', '쭈리': 'sew', '옥스포드': 'sew', '폴리에스터': 'sew', '립 (시보리 원단)': 'rib', '데님': 'cap:데님 · 나일론 · 메쉬', '코듀로이': 'cap:코듀로이', '능직': 'cap:면 트윌 (치노)',
    '투명 아크릴': 'acryl:투명 · 기본', '아스텔 아크릴': 'acryl:아스텔 (파스텔 반투명)', '스리 아스텔': 'acryl:아스텔 (파스텔 반투명)', '투명 컬러 아크릴': 'acryl:투명 컬러 · 형광 · 야광', '불투명 컬러 아크릴': 'acryl:투명 · 기본', '형광 아크릴': 'acryl:투명 컬러 · 형광 · 야광', '야광 아크릴': 'acryl:투명 컬러 · 형광 · 야광', '미러 아크릴': 'acryl:미러 · 반짝이', '글리터 아크릴': 'acryl:미러 · 반짝이', '오로라 아크릴': 'acryl:미러 · 반짝이',
    '도금 색': 'metal', '금속 표면 마감': 'metal:무광 · 앤틱', '금도금': 'metal:유광',
    '크리스탈 컷 비즈': 'jewel:투명 · 무채색|컬러 스톤', '큐빅 (CZ)': 'jewel:투명 · 무채색|컬러 스톤', '라인스톤': 'jewel:투명 · 무채색|컬러 스톤', '담수 진주': 'jewel:진주', '해수 진주 (아코야)': 'jewel:진주', '글라스 진주': 'jewel:진주', '플라스틱 진주 (ABS)': 'jewel:진주', '메탈 비즈': 'metal' },
  sub: { '군번줄': 'ball', '볼체인': 'ball', '연결 체인': 'metal', '타원 체인': 'metal', '꼬임 체인': 'metal', '커브 체인': 'metal', '뱀 체인': 'metal', '재봉실': 'thread:기본색', '메탈사': 'thread:메탈릭',
    '지퍼 테이프 컬러': 'ztape', '지퍼 이빨 컬러': 'zip', '지퍼 슬라이더': 'zip', '가름끈': 'ribbon', '헤드밴드': 'hband', '귀걸이 부속': 'metal', '목걸이 · 팔찌 잠금': 'metal', '자수 와펜': 'thread' },
  proc: { '도금': 'metal', '앤틱': 'metal:무광 · 앤틱', '컴퓨터 자수': 'thread', '얼굴 자수': 'thread', '본봉': 'thread:기본색' }
};
var SWI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="18" rx="2"/><path d="M10 8l5-3 3 5-8 5M10 15l8-1v5a2 2 0 0 1-2 2H7"/></svg>';
function swOk(sk) { return window.SWT && window.SWT[sk] && !window.SWT[sk].un; }
function swRow(n) { var v = (ROWSW[MYBK] || {})[n]; if (!v) return null; var p = v.split(':'), q = [[p[0], p[1] ? p[1].split('|') : null]]; return swOk(p[0]) ? q : null; }
function swSet(sk, gs) { var d = window.SWT[sk], G = d.g.filter(function (g) { return !gs || gs.indexOf(g[0]) >= 0; });
  return '<div class="sws"><p class="sd"><b>스와치 · ' + esc(d.t) + '</b>' + esc(d.d) + '</p>' + (d.spec && d.spec.length ? '<div class="spec">' + d.spec.map(function (q) { return '<span><b>' + esc(q[0]) + '</b>' + esc(q[1]) + '</span>'; }).join('') + '</div>' : '') +
    G.map(function (g) { return '<div class="gt">' + esc(g[0]) + (g[1] ? '<em>' + esc(g[1]) + '</em>' : '') + '</div><div class="sw">' + g[2].map(function (c) { return '<button type="button" data-n="' + esc(d.t + ' ' + c[0]) + '">' + chip(c) + '<span class="nm">' + esc(c[0]) + '</span>' + (c[2] ? '<span class="ds">' + esc(c[2]) + '</span>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
    '<p class="nt"><b class="unv">화면 참고색 · 공식 색 코드 아님</b> 실제 소재 색은 모니터와 달라요. 발주는 업체 실물 견본 · 공식 색 번호로 확정하세요. 색을 누르면 이름이 복사돼요.</p></div>'; }
/* 줄에 붙지 않은 견본 세트 (예: 오링 = 메탈 도금) → 제목 옆 버튼 */
function swLeft(k) { var x = BY[k], used = {}; x[5].concat(((B.ADD || {})[k]) || []).forEach(function (g) { g[1].forEach(function (r) { var q = swRow(r[0]); if (q) used[q[0][0]] = 1; }); }); return swKeys(k).filter(function (sk) { return !used[sk]; }); }
function swHead(k) { return swLeft(k).map(function (sk) { return '<button type="button" class="pkb swhb" data-sws="' + sk + '" data-swk="' + k + '">' + SWI + '스와치 · ' + esc(window.SWT[sk].t) + '</button>'; }).join(''); }
function swHeadP(k) { return ''; }
/* ===== 2026-12-22 실장님: 스와치 창 — 색 + 그 소재를 살 수 있는 구매처 ===== */
function shopAll() { if (shopAll.c) return shopAll.c; var L = [], seen = {}; B.P.forEach(function (x) { ((B.ADD || {})[x[0]] || []).forEach(function (g) { if (/^구매 가능 상품/.test(g[0])) g[1].forEach(function (r) { seen[r[0]] = 1; L.push({ k: x[0], r: r }); }); }); });
  /* 다른 메뉴(부자재 등)의 구매 상품도 이름으로 찾음 */ Object.keys(LK).forEach(function (n) { var b = (LK[n].buy || [])[0]; if (!seen[n] && b && /aliceddm|tingklu/.test(b[0])) L.push({ k: '', r: [n, b[1].replace(/ 상품 상세$/, ''), ''] }); }); return (shopAll.c = L); }
var SHOP_STOP = { '비즈': 1, '종류': 1, '기본': 1, '원단': 1, '컬러': 1, '고리': 1, '실': 1, '끈': 1 };
function shopFor(v, k) { var keys = []; var m = v.match(/^(.*?)\s*\((.*)\)\s*$/), main = (m ? m[1] : v), par = m ? m[2] : '';
  [main].concat(par.split(/[·,]/)).forEach(function (t) { t = t.replace(/\s+/g, ''); if (t.length >= 2 && !SHOP_STOP[t] && !/^\d+[a-z]*$/i.test(t)) keys.push(t); });
  if (!keys.length) return []; var hit = shopAll().filter(function (o) { var n = o.r[0].replace(/\s+/g, ''); return keys.some(function (q) { return n.indexOf(q) >= 0; }); });
  hit.sort(function (a, b) { return (a.k === k ? 0 : 1) - (b.k === k ? 0 : 1); }); return hit.slice(0, 12); }
function swModal(v, sk, k, pre) {
  var body = pre || '', ttl;
  if (sk) { ttl = window.SWT[sk].t; body = swSet(sk); }
  else if (pre) ttl = v;
  else { ttl = v; if (((MD.GL_SW || {})[v] || []).length) body += mediaHtml(v, 'sw'); (swRow(v) || []).forEach(function (q) { body += swSet(q[0], q[1]); }); }
  var L = sk ? { buy: [], chart: [], sup: [], spec: [], src: [] } : links(v), sh = sk ? [] : shopFor(v, k), lk = [];
  [['buy', '구매'], ['chart', '공식 색표'], ['spec', '사양서'], ['sup', '제조사']].forEach(function (d) { (L[d[0]] || []).forEach(function (a) { lk.push('<a class="sml" href="' + esc(a[0]) + '" target="_blank" rel="noopener"><b>' + d[1] + '</b><span>' + esc(a[1]) + '</span><i class="ar"></i></a>'); }); });
  sh.forEach(function (o) { var b2 = (LK[o.r[0]] || {}).buy; if (b2 && b2.length) lk.push('<a class="sml" href="' + esc(b2[0][0]) + '" target="_blank" rel="noopener"><b>' + esc(o.r[1]) + '</b><span>' + esc(o.r[0]) + '</span>' + (o.r[2] && o.r[2] !== '옵션 없음' ? '<em>' + esc(o.r[2]) + '</em>' : '') + '<i class="ar"></i></a>'); });
  var h = '<div class="swm-h"><b>' + esc(ttl) + '</b><span>' + (pre ? esc((B.EN || {})[v] || (BY[k] ? BY[k][1] : '')) : '스와치') + '</span><button type="button" class="swm-x" data-swx="1" aria-label="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="swm-b">' + body +
    '<div class="swm-buy"><h3>' + (pre ? '구매처 · 링크' : '구매처') + '</h3>' + (lk.length ? '<div class="smls">' + lk.join('') + '</div>' : '<p class="nt"><b class="unv">연결된 구매처 없음</b> 판매처 상세 페이지를 찾는 대로 채워요. 발주는 생산업체에 색 이름 · 번호로 지정하세요.</p>') + '</div></div>';
  var o = document.getElementById('swm'); if (!o) { o = document.createElement('div'); o.id = 'swm'; o.innerHTML = '<div class="swm-d" data-swx="1"></div><div class="swm-s" role="dialog" aria-modal="true"></div>'; document.body.appendChild(o); }
  o.querySelector('.swm-s').innerHTML = h; o.querySelector('.swm-b').scrollTop = 0; o.classList.add('on'); document.documentElement.classList.add('swmon');
}
function swClose() { var o = document.getElementById('swm'); if (o) o.classList.remove('on'); document.documentElement.classList.remove('swmon'); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') swClose(); });
/* ===== 2026-12-22 시안: 종류를 카드로 (?lay=card) — 카드 = 사진 + 이름 + 한 줄 + 표시, 누르면 상세 창 ===== */
var LAY = (location.search.match(/lay=(\w+)/) || [])[1] || 'card';
function thumb(v) { var x = (!(MD.GL_IMG || {})[v] || (MD.GL_BAD || {})[v]) && (MD.GL_EXT || {})[v]; if (x) return 'https://tse1.mm.bing.net/th/id/' + x[0] + '?w=400&h=400&c=7';
  var g = (MD.GL_IMG || {})[v]; if (g) return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(g[0].replace(/ /g, '_')) + '?width=400'; return ''; }
function swChips(v) { var a = ((MD.GL_SW || {})[v] || []).filter(function (c) { return !/^§/.test(c[0]); }); (swRow(v) || []).forEach(function (q) { var d = window.SWT[q[0]]; d.g.forEach(function (g) { if (!q[1] || q[1].indexOf(g[0]) >= 0) a = a.concat(g[2]); }); }); return a; }
/* 12-22 22:30 겹치는 카드 묶기: B.MERGE[k] = {'묶음|짧은 이름' 또는 '짧은 이름': 긴 이름} → 카드 목록에서 짧은 쪽은 숨기고(데이터는 그대로), 짧은 이름으로 열면 긴 카드로 */
function mto(k, v, g) { var M = (B.MERGE || {})[k]; return M ? (g != null && M[g + '|' + v]) || M[v] || '' : ''; }
/* 12-22 23:22 실장님: 캐스트 · 압출처럼 구조도의 가지(상위 개념) 카드는 종류 카드 목록 · 왼쪽 하위 메뉴에서 빼고 구조도에서 눌렀을 때만 */
function upper(k) { var o = {}, w = function (a) { (a || []).forEach(function (n) { if (typeof n !== 'string') { if (n[2]) o[n[2]] = 1; w(n[1]); } }); }; w((B.TREE || {})[k]); return o; }
/* 12-23 08:20 실장님: GPT 소재 이미지(PLYSH_MD_Drive_v7)를 카드 · 상세 창에. AI 생성은 'AI 생성 참고 이미지'로 표시 (pic.js) */
function picOf(v, k) { var bk = (String(B.file).match(/tools\/(\w+)/) || [])[1], P = (window.PIC || {})[bk] || {}; var p = (k && P[v + '|' + k]) || P[v];
  if (!p && k) { var M = (B.MERGE || {})[k] || {}; Object.keys(M).some(function (z) { if (M[z] !== v) return false; z = z.split('|').pop(); p = P[z + '|' + k] || P[z]; return !!p; }); }   /* 묶인 짧은 이름(유광 → 유광 라미네이팅)의 그림 */
  return p || null; }   /* 이름|항목 먼저: 같은 이름 다른 항목(PET · 서랍 박스 등) */
function picImg(v, cls, k) { var p = picOf(v, k); return p ? '<span class="' + cls + '"><img loading="lazy" src="../book/pic/' + p[0] + '.jpg?v=' + BKV + '" decoding="async" alt="' + esc(v) + '"></span>' : ''; }
function picFig(v, k) { var p = picOf(v, k); if (!p) return ''; var ai = /AI/.test(p[1]);
  return '<figure class="m-pic"><img src="../book/pic/' + p[0] + '.jpg" alt="' + esc(v) + '"><figcaption>' + (ai ? 'AI 생성 참고 이미지 · 실물 사진 아님' : esc(p[1] || '판매처 사진')) + '</figcaption></figure>'; }
function picNote(v, k) { var p = picOf(v, k); if (!p) return ''; return '<p class="m-src">카드 그림: ' + (/AI/.test(p[1]) ? 'AI 생성 참고 이미지 · 실물 사진 아님' : esc(p[1] || '판매처 사진')) + (p[2] ? ' · ' + esc(p[2]) : '') + '</p>'; }
/* 12-23 13:45 실장님 '왜 설명글이 잘리냐': 카드 한 줄 = 정리본 정의(RW d) → 없으면 설명 첫 문장 → 짧은 칸. 중간에서 자르지 않음 */
/* 12-23 실장님 '설명글이 잘리냐': 정의가 '~으로 · ~게'로 끝나 잘린 것처럼 보이는 카드의 카드용 한 줄 (상세 창 글은 그대로) */
var CL = {"mat|ceramic|손잡이": "C형 · D형 · 하트 등 손잡이 모양", "mat|metal|안전 영역": "글자 · 얼굴 등 중요한 것을 넣는 안쪽 영역", "mat|metal|에폭시 (선택)": "소프트 에나멜 위에 투명 수지를 덮어 매끈하게 하는 마감", "sub|strap|인쇄면 (앞 · 뒤)": "승화 · 실크 · 직조로 로고를 넣는 면", "sub|doll|팔": "몸통 솔기에 끼워 박거나 관절로 움직이게 다는 부위", "proc|coat|유광": "필름을 덮어 반짝이게 하는 코팅", "proc|coat|무광": "반사 없이 차분하게 마감하는 코팅", "proc|coat|수성": "물성 코팅을 얇게 입히는 방식", "proc|coat|전면 UV코팅": "UV 경화 코팅을 전면에 두껍게 입히는 방식", "proc|emboss|양각": "볼록 튀어나오게 누르는 형압", "proc|emboss|음각": "오목하게 들어가게 누르는 형압", "proc|emboss|다단": "높이를 여러 단으로 나눠 누르는 형압", "proc|emboss|박 + 형압": "박을 찍으면서 볼록하게 누르는 가공", "proc|thomson|윈도우 컷": "창을 뚫어 안이 보이게 하는 칼선", "proc|cut|재단": "큰 종이를 완성 크기로 자르는 작업", "proc|cut|롤 재단": "롤 원단 · 필름을 필요한 길이로 자르는 작업", "proc|cut|귀도리": "모서리를 둥글게 자르는 가공", "proc|crease|오시 3줄": "세 줄로 넓게 누르는 오시", "proc|perf|지네발": "짧은 칼집을 촘촘하게 넣는 절취선", "proc|fold|더블 평행 접지": "반으로 두 번 평행하게 접는 방식", "proc|bind|떡제본": "한쪽을 풀로 붙여 한 장씩 뜯어 쓰는 제본", "proc|assemble|합지": "두 장을 붙여 두껍게 만드는 가공", "proc|assemble|배접": "판지에 붙여 단단하게 만드는 가공", "proc|assemble|풀칠": "박스 날개를 풀로 붙이는 작업", "proc|assemble|렌티큘러 합지": "렌티큘러 필름을 붙여 입체 · 변환 효과를 내는 가공", "proc|metal|소프트 에나멜": "칸을 채워 살짝 오목하게 남기는 에나멜", "proc|enamel|소프트 에나멜": "칸을 채워 살짝 오목하게 남기는 에나멜", "proc|texture|샌드블라스트": "모래를 쏘아 무광으로 만드는 표면 가공", "proc|metal|샌드블라스트": "모래를 쏘아 무광으로 만드는 표면 가공", "proc|sew|입체 재단": "여러 조각을 이어 입체로 만드는 재단", "proc|sew|되박음질": "박음 시작 · 끝을 되돌려 박아 풀리지 않게 하는 바느질", "proc|sew|옆선 · 바닥선": "옆과 바닥을 잇는 솔기 (오버로크 · 통솔로 마감)", "proc|sew|매듭": "끈 끝을 묶어 빠지지 않게 한 것", "proc|sew|본판 (원단)": "플란넬 · 극세사 · 밍크 · 쉐르파 등 담요 몸판 원단", "proc|jasu|얼굴 자수": "인형 눈 · 코 · 입을 자수로 놓는 것", "proc|jasu|입체(퍼프) 자수": "스펀지를 깔아 도톰하게 놓는 자수", "proc|cut|모서리 라운딩 1R": "모서리를 반지름 1mm로 둥글게 자르는 가공", "proc|cut|모서리 라운딩 3R": "모서리를 반지름 3mm로 둥글게 자르는 가공", "proc|cut|모서리 라운딩 4R": "모서리를 반지름 4mm로 둥글게 자르는 가공", "proc|cut|모서리 라운딩 5R": "모서리를 반지름 5mm로 둥글게 자르는 가공", "proc|cut|모서리 라운딩 8R": "모서리를 반지름 8mm로 둥글게 자르는 가공", "proc|cut|모서리 라운딩 10R": "모서리를 반지름 10mm로 둥글게 자르는 가공"};
function cdLine(r, k) { var cl = CL[MYBK + '|' + k + '|' + r[0]]; if (cl) return cl; var RW = (B.RW || {})[r[0] + '|' + k] || (B.RW || {})[r[0]], d = (RW && RW.d) || '';
  if (!d) { var t = (r[3] || '').trim(), m = t.match(/^(.+?)[.。](\s|$)/); d = m ? m[1] : t; } return (d || r[1] || '').replace(/[.。]\s*$/, ''); }
function cards(g, id, k) {   /* 2026-12-22 실장님 2차: 4단 · 사진 없는 빈 그림 칸 없이 짧게 (대표 사진은 실장님 확인 후 한꺼번에) */
  var cb = '', up = upper(k), gl = g[1].filter(function (r) { return !((B.CD || {})[r[0]] || {}).hide && !mto(k, r[0], g[0]) && !up[r[0]]; }); if (!gl.length) return '';
  return cb + '<div class="cg" id="' + id + '">' + (g[0] && g[0] !== '종류' ? '<div class="cgt">' + esc(g[0]) + '<em>' + gl.length + '</em></div>' : '') + '<div class="cgl">' + gl.map(function (r) {
    var ch = swChips(r[0]), nb = shopFor(r[0], k).length + ((LK[r[0]] || {}).buy || []).length, ph = !!thumb(r[0]);
    return '<button type="button" class="cd" data-cd="' + esc(r[0]) + '" data-cdk="' + k + '">' + picImg(r[0], 'cpic', k) + '<b>' + esc(r[0]) + '</b><span class="cs">' + esc(cdLine(r, k)) + '</span>' +
      (ch.length ? '<span class="cdots">' + ch.slice(0, 10).map(function (c) { return chip(c); }).join('') + (ch.length > 10 ? '<small>+' + (ch.length - 10) + '</small>' : '') + '</span>' : '') +
      '<span class="cb">' + (ch.length ? '<em>스와치 ' + ch.length + '</em>' : '') + (nb ? '<em>구매처 ' + nb + '</em>' : '') + '</span></button>'; }).join('') + '</div></div>'; }
/* 12-22 20:38 실장님: 대메뉴(예: 아크릴)에서 종류끼리 한눈에 비교하는 표 — B.CMP[k] = {t, cols, rows:[[이름, 값…]], note} */
/* 12-22 22:25 실장님 '소재에서 폴더 트리처럼 가지치고 구조화되는 게 있으면 그걸 그리자': B.TREE[k] = 가지 목록. 노드 = '카드 이름'(누르면 상세) | '~글자'(누르지 않는 말) | [가지 이름, [노드…]] */
function treeParts(k, off) { var T = (B.TREE || {})[k]; if (!T) return null;
  /* 12-22 23:10 '카드|항목키' = 다른 항목 카드(예: 유포지|film) */
  var leaf = function (n) { if (n.charAt(0) === '~') return '<span class="tl tx">' + esc(n.slice(1)) + '</span>';
    var q = n.split('|'), kk = q[1] || k; n = q[0];
    return '<button type="button" class="tl" data-cd="' + esc(n) + '" data-cdk="' + kk + '">' + esc(n.replace(/ 아크릴$/, '')) + '</button>'; };
  var node = function (n) { if (typeof n === 'string') return ''; var lv = n[1].filter(function (c) { return typeof c === 'string'; }), br = n[1].filter(function (c) { return typeof c !== 'string'; });
    return '<li>' + (n[3] ? '<button type="button" class="tb2 tbb" data-go="' + n[3] + '">' + esc(n[0]) + '</button>' : n[2] ? '<button type="button" class="tb2 tbb" data-cd="' + esc(n[2]) + '" data-cdk="' + k + '">' + esc(n[0]) + '</button>' : '<span class="tb2">' + esc(n[0]) + '</span>') + (lv.length ? '<div class="tls">' + lv.map(leaf).join('') + '</div>' : '') + (br.length ? '<ul>' + br.map(node).join('') + '</ul>' : '') + '</li>'; };
  /* 12-22 22:58 실장님 '뻗어나가는 형태 · 가지치기로, 톤앤매너는 유지': 왼쪽에서 오른쪽으로 단계마다 가는 선으로 가지가 뻗음. 휴대폰(760 미만)은 같은 가지를 위 → 아래 들여쓰기로 */
  var mm = function (n, d) { if (typeof n === 'string') return '<div class="mr">' + leaf(n) + '</div>';
    var lab = n[3] ? '<button type="button" class="mn d' + d + '" data-go="' + n[3] + '">' + esc(n[0]) + '</button>' : n[2] ? '<button type="button" class="mn d' + d + ' tbb" data-cd="' + esc(n[2]) + '" data-cdk="' + k + '">' + esc(n[0]) + '</button>' : '<span class="mn d' + d + '">' + esc(n[0]) + '</span>';
    return '<div class="mr">' + lab + '<div class="mk">' + n[1].map(function (c) { return mm(c, d + 1); }).join('') + '</div></div>'; };
  return { m: T.map(function (c) { return mm(c, 1 + off); }).join(''), u: T.map(node).join('') }; }
function treeBox(k) { var t = treeParts(k, 0); if (!t) return '';
  return '<div class="bx tree" id="' + k + '-btree"><h2 class="bxh">구조</h2><div class="mmw"><div class="mm"><span class="mn d0">' + esc(BY[k][1]) + '</span><div class="mk">' + t.m + '</div></div></div><div class="tvw"><div class="tr0"><b>' + esc(BY[k][1]) + '</b></div><ul>' + t.u + '</ul></div></div>';
}
/* 12-22 23:00 실장님 '중메뉴를 누르면 구조도가 보이게': 구획(단단한 합성 소재 등) 맨 위 = 구획 → 소재(아크릴 · 플라스틱) → 종류 가지. 소재 이름을 누르면 그 소재 상세로. 같은 구조를 소재마다 또 그리지 않음 */
function secTree(s) { var any = 0;
  /* 12-22 23:10 실장님 '특수지에 색지 · 펄지 · 메탈지 · 유포지': 메뉴 항목과 다른 묶음이 필요한 구획은 B.STREE[구획] = 가지 목록(4번째 값 = 누르면 갈 항목) */
  var ST2 = (B.STREE || {})[s[0]]; if (ST2) { B.TREE['@' + s[0]] = ST2; var t2 = treeParts('@' + s[0], 0); delete B.TREE['@' + s[0]];
    return '<section class="sec bx tree stt" id="st-' + s[0] + '"><h2 class="bxh">구조</h2><div class="mmw"><div class="mm"><span class="mn d0">' + esc(s[1]) + '</span><div class="mk">' + t2.m + '</div></div></div><div class="tvw"><div class="tr0"><b>' + esc(s[1]) + '</b></div><ul>' + t2.u + '</ul></div></section>'; }
  var m = s[3].map(function (k) { var t = treeParts(k, 1); if (t) any = 1;
    var lab = '<button type="button" class="mn d1" data-to="i-' + k + '">' + esc(BY[k][1]) + '</button>';
    return '<div class="mr">' + lab + (t ? '<div class="mk">' + t.m + '</div>' : '') + '</div>'; }).join('');
  var u = s[3].map(function (k) { var t = treeParts(k, 1);
    return '<li><button type="button" class="tb2 tbb" data-to="i-' + k + '">' + esc(BY[k][1]) + '</button>' + (t ? '<ul>' + t.u + '</ul>' : '') + '</li>'; }).join('');
  if (!any) return '';
  return '<section class="sec bx tree stt" id="st-' + s[0] + '"><h2 class="bxh">구조</h2><div class="mmw"><div class="mm"><span class="mn d0">' + esc(s[1]) + '</span><div class="mk">' + m + '</div></div></div><div class="tvw"><div class="tr0"><b>' + esc(s[1]) + '</b></div><ul>' + u + '</ul></div></section>';
}
/* 12-22 22:53 실장님 '판 종류 한눈에 보기는 구조로 볼 수 있어 빼라' → 구조 트리가 있는 항목은 비교 버튼 숨김 (B.CMP 데이터는 그대로) */
function cmpBtn(k) { var c = (B.CMP || {})[k]; return c && !(B.TREE || {})[k] ? '<button type="button" class="cmpb" data-cmp="' + k + '"><i class="ic-t"></i>' + esc(c.t) + '</button>' : ''; }
function cmpModal(k) { var c = B.CMP[k];
  var h = '<div class="cmpw"><table class="cmp"><thead>' + (c.spec ? '<tr><th rowspan="2">종류</th><th colspan="' + c.spec + '" class="cmgh">규격</th>' + c.cols.slice(c.spec).map(function (x) { return '<th rowspan="2">' + esc(x) + '</th>'; }).join('') + '<th rowspan="2">스와치</th></tr><tr>' + c.cols.slice(0, c.spec).map(function (x) { return '<th class="cmsh">' + esc(x) + '</th>'; }).join('') + '</tr>' : '<tr><th>종류</th>' + c.cols.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '<th>스와치</th></tr>') + '</thead><tbody>' +
    c.rows.map(function (r) { var n = swChips(r[0]).length; return '<tr><th><button type="button" data-cd="' + esc(r[0]) + '" data-cdk="' + k + '">' + esc(r[0].replace(/ 아크릴$/, '')) + '</button></th>' + r.slice(1).map(function (v) { return '<td' + (v && v !== '견적' ? '' : ' class="na"') + '>' + (v ? esc(v) : '—') + '</td>'; }).join('') + '<td>' + (n ? n + '색' : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' + (c.note ? '<p class="m-src">' + esc(c.note) + (c.src ? ' · 출처 ' + c.src.map(function (u) { return '<a href="' + esc(u[1]) + '" target="_blank" rel="noopener">' + esc(u[0]) + '</a>'; }).join(' · ') : '') + '</p>' : '');
  swModal(c.t, '', k, '<section class="m-sec">' + h + '</section>'); var bx = document.querySelector('#swm .swm-buy'); if (bx) bx.remove(); }
function rowOf(k, v) { var x = BY[k], o = null; x[5].concat((B.ADD || {})[k] || []).forEach(function (g) { g[1].forEach(function (r) { if (r[0] === v) o = r; }); }); return o; }
function dotSplit(t) { var o = [], d = 0, b = ''; t = String(t); for (var i = 0; i < t.length; i++) { var c = t[i]; if (c === '(') d++; if (c === ')') d = Math.max(0, d - 1); if (!d && t.substr(i, 3) === ' · ') { o.push(b); b = ''; i += 2; continue; } b += c; } o.push(b); return o; }
function grpOf(k, v) { var x = BY[k], o = ''; if (!x) return ''; x[5].concat((B.ADD || {})[k] || []).forEach(function (g) { g[1].forEach(function (r) { if (r[0] === v) o = g[0]; }); }); return o; }
function shopModal(v, k, r) {   /* 12-22: 구매 상품 = 상품 정보(판매처 · 판매가 · 옵션 · 확인일)만 — 정의 · 특징 · 주의 칸에 넣지 않음 */
  var p = String(r[1] || '').split(' · '), m = String(r[3] || '').match(/([^.:]+):\s*(.+?)\s*\(가격 · 옵션은 (\S+) 확인/), rows = [];
  if (p[0]) rows.push(['판매처', p[0]]); if (p[1]) rows.push(['판매가', p[1]]); if (r[2]) rows.push(['옵션 수', r[2]]);
  var body = '<section class="m-sec"><h3 class="cdh">상품 정보</h3><dl class="m-tbl">' + rows.map(function (q) { return '<div><dt>' + esc(q[0]) + '</dt><dd>' + esc(q[1]) + '</dd></div>'; }).join('') + '</dl></section>';
  if (m) body += '<section class="m-sec"><h3 class="cdh">옵션<em>' + esc(m[1].trim()) + '</em></h3><p class="m-use">' + esc(m[2]).split(/,\s*/).join('<i class="vb"></i>') + '</p><p class="m-note">가격 · 옵션은 ' + esc(m[3]) + ' 확인, 바뀔 수 있음</p></section>';
  swModal(v, '', k, body); }
function cdModal(v, k) {   /* 2026-12-22 실장님 5차: 설명(정의 · 특징 · 주의) → 규격 → 소재 작업 기준 → 스와치 → 구매처. 얇은 구분선 */
  var mt = mto(k, v); if (mt) v = mt;
  if (/^구매 가능 상품/.test(grpOf(k, v))) return shopModal(v, k, rowOf(k, v) || [v, '', '', '']);
  var r = rowOf(k, v) || [v, '', '', ''], sets = swRow(v) || [], gs = ((MD.GL_SPEC || {})[v] || []), seen = {};
  var cl = function (t) { return String(t || '').replace(/\s*\.\s*$/, '').trim(); };
  var feat = gs.filter(function (q) { return q[0] === '특징'; }).map(function (q) { return q[1]; })[0] || rest(r[3], r[1]);
  var warn = [r[2]].concat(gs.filter(function (q) { return q[0] === '주의'; }).map(function (q) { return q[1]; })).filter(Boolean).map(cl).join(' · ').split(' · ').filter(function (t, i, A) { t = t.trim(); return t && A.findIndex(function (u) { return u.trim() === t; }) === i && !A.some(function (u, j) { return j !== i && u.trim().length > t.length && u.indexOf(t) >= 0; }); }).join(' · ');
  var o = (B.CD || {})[v];   /* 상세 창용 정리본(정의 · 특징 · 주의 + 다른 칸)이 있으면 그것을 씀 — 원문 줄은 그대로 */
  var desc = o ? [['정의', o.d], ['특징', o.f], ['주의', o.w]] : [['정의', cl(r[1])], ['특징', cl(feat)], ['주의', warn]]; desc = desc.filter(function (q) { return q[1]; });
  /* 12-22 20:32 실장님 '고정 칸이 비면 찾아서 채움' → BOOK.FILL(출처 있는 것만, 원문 칸이 있으면 원문 우선) */
  var FL = (B.FILL || {})[v];
  if (FL) { if (FL.f && !desc.some(function (q) { return q[0] === '특징'; })) desc.splice(1, 0, ['특징', FL.f]); if (FL.w && !desc.some(function (q) { return q[0] === '주의'; })) desc.push(['주의', FL.w]); }
  var dfn = String((desc.filter(function (q) { return q[0] === '정의'; })[0] || [0, ''])[1]);
  desc = desc.map(function (q) { if (q[0] !== '특징' || typeof q[1] !== 'string') return q; var f = q[1].split(/\.\s+/).filter(function (t) { t = cl(t); return t && dfn.indexOf(t) < 0 && t.indexOf(dfn) < 0; }).join('. '); return ['특징', f]; }).filter(function (q) { return q[1] && q[1].length; });
  /* 12-22 실장님: 긴 특징 · 주의는 항목별 블릿 — ' / ' 또는 문장 끝(. )으로 나눔 */
  var splitL = function (q, lim) { if (typeof q[1] !== 'string' || q[1].length <= lim) return; var p = q[1].split(/\.\s+(?:\/\s+)?/); if (p.length < 2) { var d = [], bf = ''; dotSplit(q[1]).forEach(function (t) { t = t.trim(); bf = bf ? bf + ' · ' + t : t; if (bf.replace(/\s/g, '').length >= 5 && !/^[^ ]{1,3}$/.test(t)) { d.push(bf); bf = ''; } }); if (bf) { if (d.length) d[d.length - 1] += ' · ' + bf; else d.push(bf); } if (d.length > 1) p = d; } p = p.map(cl).filter(Boolean); if (p.length > 1) q[1] = p; };
  /* 괄호만 있는 문장 = 다른 이름 → '별칭' 줄 */
  desc.forEach(function (q) { if (q[0] !== '특징' || typeof q[1] !== 'string') return; var m = q[1].match(/^(.*?)\.?\s*\(([^()]+)\)\s*$/); if (m && m[1] && / · /.test(m[2]) && !/[다요음함]$/.test(m[2])) { q[1] = cl(m[1]); desc.splice(desc.indexOf(q) + 1, 0, ['별칭', m[2]]); } });
  desc.forEach(function (q) { splitL(q, 34); });
  var spec = (o && o.x ? o.x : []).concat(gs.filter(function (q) { return q[0] !== '특징' && q[0] !== '주의'; }).map(function (q) { return [q[0], cl(q[1])]; }));
  var OG = (B.ORIG || {})[k]; if (OG && !/^구매 가능/.test(grpOf(k, v)) && (!OG.g || OG.g.test(grpOf(k, v)))) { spec.unshift(['원판', OG.t]); FL = FL ? Object.assign({}, FL, { s: (FL.s || []).concat([OG.s]) }) : { s: [OG.s] }; }
  if (FL && FL.x) FL.x.forEach(function (z) { if (!spec.some(function (q) { return q[0] === z[0]; })) spec.push(z); });
  spec.forEach(function (q) { seen[q[0] + q[1]] = 1; });
  var com = []; sets.forEach(function (q) { ((window.SWT[q[0]] || {}).spec || []).forEach(function (z) { if (!seen[z[0] + z[1]]) { seen[z[0] + z[1]] = 1; com.push([z[0], cl(z[1])]); } }); });
  /* 소제목 작은 표: 짧은 값이 많으면(번호 · 호수 등) 여러 칸으로 */
  var subV = function (v) { return Array.isArray(v) ? (v.length > 1 ? '<ul class="m-ul">' + v.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : esc(v[0])) : (dotSplit(v).length > 1 && dotSplit(v).every(function (t) { return t.length <= 20; }) ? dotSplit(v).map(function (t) { return '<span class="sg">' + esc(t) + '</span>'; }).join('<i class="vb"></i>') : esc(v)); };
  /* 같은 머리말로 나뉘는 값(안지름 · 안둘레 · US …)이 4줄 이상이면 머리줄 있는 표로 */
  var subTab = function (a) { if (a.length < 4) return ''; var hd = null, rows = []; var ok = a.every(function (q) { if (typeof q[1] !== 'string' || !q[0]) return false; var p = dotSplit(q[1]).map(function (t) { return /^(\D+?)\s+(\S.*)$/.exec(t.trim()); }); if (p.some(function (m) { return !m; })) return false; var h = p.map(function (m) { return m[1]; }); if (!hd) hd = h; else if (h.join('|') !== hd.join('|')) return false; rows.push([q[0]].concat(p.map(function (m) { return m[2]; }))); return true; }); if (!ok || !hd || hd.length < 2) return ''; return '<table class="m-tab"><thead><tr><th></th>' + hd.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return (i ? '<td>' : '<th>') + esc(c) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</tbody></table>'; };
  var subT = function (a) { var tb = subTab(a); if (tb) return tb; var g = a.length >= 6 && a.every(function (q) { return typeof q[1] === 'string' && q[1].length <= 14 && q[0].length <= 8; }); return '<dl class="m-sub' + (g ? ' g' : '') + '">' + a.map(function (q) { return '<div>' + (q[0] ? '<dt>' + esc(q[0]) + '</dt>' : '') + '<dd>' + subV(q[1]) + '</dd></div>'; }).join('') + '</dl>'; };
  var tbl = function (a, bar) { return '<dl class="m-tbl">' + a.map(function (q) { return '<div' + (q[0] === '주의' ? ' class="w"' : '') + '><dt>' + esc(q[0]) + '</dt><dd>' + (q[1] && Array.isArray(q[1].sub) ? subT(q[1].sub) : Array.isArray(q[1]) ? (q[1].length > 1 ? '<ul class="m-ul">' + q[1].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : esc(q[1][0])) : ((bar || q[2]) && typeof q[1] === 'string' && dotSplit(q[1]).length > 1 && dotSplit(q[1]).every(function (t) { return t.length <= (q[2] ? 20 : 12); }) ? dotSplit(q[1]).map(function (t) { return '<span class="sg">' + esc(t) + '</span>'; }).join('<i class="vb"></i>') : esc(q[1]))) + (q[3] ? '<small class="m-al">별칭 ' + q[3].map(esc).join(' / ') + '</small>' : '') + '</dd></div>'; }).join('') + '</dl>'; };
  var sec = function (t, h) { return '<section class="m-sec"><h3 class="cdh">' + t + '</h3>' + h + '</section>'; };
  var body = '';
  /* 12-22 실장님 '위계 통일': 칸을 성격대로 모음 — 쓰임 → 용도 구획, 피부 · 알레르기 · 주의 → 설명의 주의, 나머지는 규격 · 작업 기준 */
  var USE = { '쓰이는 MD': '용도', '쓰임': '용도', '용도': '용도', '기성 예': '기성품', '굿즈 기준': '굿즈', '많이 쓰는 조합': '조합', '예': '예' }, WRN = { '주의': 1, '피부': 1, '알레르기': 1 };
  var use = [], wadd = [], pick = function (a) { return a.filter(function (q) { if (USE[q[0]]) { use.push([USE[q[0]], q[1]]); return false; } if (WRN[q[0]]) { wadd.push(cl(q[1])); return false; } return true; }); };
  spec = pick(spec); com = pick(com);
  /* 겹침 정리: 작업 기준에 이미 있는 내용(항목이 모두 들어 있는 줄)은 규격에서 뺌 · 작업 기준 '표기'는 발주 표기 */
  var comTxt = com.map(function (q) { return String(q[1]); }).join(' | ');
  spec = spec.filter(function (q) { var p = String(q[1]).split(' · ').map(function (t) { return t.trim(); }); return !(p.length > 1 && p.every(function (t) { return comTxt.indexOf(t) >= 0; })); });
  com = com.map(function (q) { return q[0] === '표기' ? ['발주 표기', q[1]] : q; });
  var RN = { '확인': '확인 사항', '지정': '지정 방법', '참고': '참고', '앤틱': '앤틱 도금', '유광 · 무광': '광택', '최소': '최소 수량', '같이 정할 것': '함께 정할 것', '같이 볼 것': '함께 볼 것', '보임': '보이는 모습', '느낌': '촉감' };
  spec = spec.map(function (q) { return [RN[q[0]] || q[0], q[1]]; }); com = com.map(function (q) { return [RN[q[0]] || q[0], q[1]]; });
  var sl = {}; spec.forEach(function (q) { sl[q[0]] = 1; }); com = com.map(function (q) { return sl[q[0]] ? [q[0] + ' 기준', q[1]] : q; });
  var ORD = ['원판', '소재', '종류', '구조', '조직', '혼용', '두께', '평량', '굵기', '지름', '크기', '길이', '폭', '높이', '색', '촉감', '신축', '표면', '인쇄', '단위', '재고', '별칭'];
  var oi = function (l) { var i = ORD.indexOf(l); return i < 0 ? 99 : i; };
  spec = spec.map(function (q, i) { return [q, i]; }).sort(function (a, b) { return oi(a[0][0]) - oi(b[0][0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  if (wadd.length) { var wq = desc.filter(function (q) { return q[0] === '주의'; })[0]; if (!wq) { wq = ['주의', []]; desc.push(wq); } wq[1] = [].concat(wq[1]).concat(wadd).filter(Boolean); if (wq[1].length === 1) wq[1] = wq[1][0]; }
  /* 12-22 실장님: 용도는 설명 안에(특징 다음, 주의 앞) */
  if (use.length) { var wi = desc.findIndex(function (q) { return q[0] === '주의'; }); if (wi < 0) wi = desc.length; desc.splice.apply(desc, [wi, 0].concat(use.map(function (q) { return [q[0] === '용도' ? '추천' : q[0], q[1], 1]; }))); use = []; }
  if (desc.length) body += sec('설명', tbl(desc));
  spec.forEach(function (q) { splitL(q, 50); }); com.forEach(function (q) { splitL(q, 50); });
  /* 12-22 20:30 실장님 '위계 · 카테고리 맞게': 칸 이름 고정 — 설명 = 정의(밑에 별칭) · 특징 · 규격 · 주의 / 작업 = 추천 · 실무 · 인쇄 · 지정 방법 · 발주 표기.
     그 밖의 칸 이름은 '규격'(설명) · '실무'(작업) 안 작은 표의 소제목으로 들어감. 원문 값은 그대로 */
  if (use.length) { desc = desc.concat(use.map(function (q) { return [q[0] === '용도' ? '추천' : q[0], q[1], 1]; })); use = []; }
  var al = [], UL = { '추천': 1, '기성품': 1, '굿즈': 1, '조합': 1, '예': 1 }, mv = [];
  var isAl = function (l) { return /^(?:(.+) )?(?:별칭|다른 이름)$/.exec(l); };
  spec = spec.filter(function (q) { var m = isAl(q[0]); if (m) { al.push((m[1] ? m[1] + ': ' : '') + [].concat(q[1]).join(' · ')); return false; } return true; });
  desc = desc.filter(function (q) { var m = isAl(q[0]); if (m) { al.push((m[1] ? m[1] + ': ' : '') + [].concat(q[1]).join(' · ')); return false; } if (UL[q[0]]) { mv.push(q); return false; } return true; });
  /* 12-22 20:46 실장님 '특징에 추천 제품이 섞임 — 정보 구조대로': 특징 줄을 한 줄씩 읽어 나눈 표(F2). r = 추천(만드는 것), x = 규격(종류 · 색 · 가공 등), a = 별칭, s = 추천 | 특징으로 나눔 */
  var F2 = {"불투명 컬러 아크릴\u0001파스텔 · 원색 · 검정 등": ["x", "색"], "열 절곡\u0001스탠드 · 거치대": ["r"], "아크릴 접착\u0001블록 · 셰이커": ["r"], "PET\u0001투명 포토카드 · 케이스 · 병": ["r"], "PP\u0001파일 · 커버 · 포장": ["r"], "ABS\u0001피규어 · 응원봉 몸체": ["r"], "PC\u0001응원봉 헤드 · 커버": ["r"], "아세테이트\u0001투명 커버 · 안경테 · 헤어핀": ["r"], "PLA\u0001친환경 포장 · 3D 프린팅": ["r"], "LDPE\u0001지퍼백 · 폴리백 · 뽁뽁이": ["r"], "CPP\u0001식품 포장 · 봉투 안쪽 층": ["r"], "고주파 융착\u0001파우치 · 커버": ["r"], "패드 인쇄\u0001펜 · 응원봉 로고": ["r"], "소프트 PVC\u0001러버 키링 · 자석": ["r"], "PVC 카드\u0001멤버십 · 회원증의 기본": ["r", "멤버십 · 회원증"], "종이 카드\u0001일회성 이벤트 · 친환경 대체": ["s", "일회성 이벤트", "친환경 대체"], "우드 카드\u0001레이저 각인 · UV 인쇄": ["x", "가공"], "열전사 카드 프린터\u0001사원증 · 개인화 카드": ["r"], "스크래치 가공\u0001기프트 · 이벤트 카드": ["r"], "IC칩\u0001결제 · 보안 출입": ["r"], "실리콘\u0001손목밴드 · 코스터 · 키캡 · 몰드": ["r"], "TPR\u0001말랑한 손잡이 · 스퀴시 · 키링": ["r"], "EVA\u0001파우치 · 완충재 · 키링": ["r"], "러버 몰딩\u0001러버 키링 · 러버 마그넷 · 러버 패치": ["r"], "인조 가죽\u0001파우치 · 키링 · 커버": ["r"], "소다석회 유리\u0001컵 · 병": ["r"], "내열 유리\u0001뜨거운 음료 컵 · 이중 유리컵": ["r"], "크리스탈 유리\u0001트로피 · 문진": ["r"], "기모 (기모 가공)\u0001피치 스킨 · 인조 스웨이드 · 융 · 기모 쭈리 · 플리스": ["x", "종류"], "천연 가죽\u0001지갑 · 키링 · 태그": ["r"], "철\u0001프레스 뱃지 · 캔뱃지 · 틴케이스": ["r"], "스테인리스\u0001텀블러 · 식기 · 책갈피": ["r"], "써지컬 스틸 (316L)\u0001팔찌 · 반지 · 귀걸이 침": ["r"], "티타늄\u0001귀걸이 침 · 반지": ["r"], "유리 라운드 비즈\u0001투명 · 불투명 · 펄 코팅": ["x", "종류"], "크리스탈 컷 비즈\u0001바이콘(마름모) · 론델(납작 원) · 라운드": ["x", "모양"], "알파벳 · 레터 비즈\u0001이름 · 문구 스트랩": ["r"], "젤리 · 캔디 비즈\u0001폰 스트랩 · 키링": ["r"], "메탈 비즈\u0001골드 · 실버 볼, 스페이서": ["x", "종류"], "폐쇄 링 (용접 링)\u0001무거운 굿즈 · 가방 장식": ["r"], "다이아 컷 링\u0001팔찌 · 체인 끝 · 키링 고리": ["r"], "D링\u0001가방 · 스트랩 연결": ["r"], "사각 링 (각고리)\u0001가방 끈 · 스트랩": ["r"], "삼각 링\u0001키링 끈 · 스트랩": ["r"], "회전 고리 (스위블)\u0001랜야드 · 인형 고리": ["r"], "볼체인\u0001키링 · 인형 · 군번줄": ["r"], "커브 체인\u0001목걸이 · 가방 장식": ["r"], "토글 고리 (T바 클래스프)\u0001팔찌 · 목걸이 · 장식 체인": ["r"], "S자 고리 (S 훅)\u0001체인 연결 · 디스플레이 걸이": ["r"], "개고리 (스냅훅)\u0001랜야드 끝 · 가방 끈 끝 · 인형 고리": ["r"], "볼트 스냅\u0001리드 줄 · 가방 끈": ["r"], "마라톤 폴리 자수실\u0001세탁 잦은 옷 · 유니폼": ["r"], "메탈사\u0001금 · 은 · 홀로그램": ["x", "색"], "우동끈\u0001가방 손잡이 · 쇼핑백 손잡이 · 조임끈": ["r"], "웨빙\u0001가방 어깨끈 · 손잡이 · 스트랩": ["r"], "마끈\u0001크라프트 포장 · 태그": ["r"], "고무줄\u0001다이어리 밴드 · 택 · 포장": ["r"], "나일론 낚싯줄\u0001모빌 · 전시 걸이 · 비즈": ["r"], "면끈\u0001행택 · 포장 · 스트링백 · 핸드메이드 굿즈": ["r"], "가죽끈\u0001키링 · 팔찌 · 행택 · 북마크": ["r"], "스토퍼\u0001스트링백 · 후드": ["r"], "공단 리본\u0001양면 · 단면 공단": ["x", "종류"], "인쇄 리본\u0001승화 · 실크 · 박": ["x", "인쇄"], "랜야드\u0001명찰 · 티켓 홀더": ["r"], "콘솔 지퍼\u0001원피스 · 쿠션 커버 · 깔끔한 파우치": ["r"], "플라스틱 스냅\u0001파우치 · 아기 용품 · 턱받이": ["r"], "자석 스냅\u0001가방 · 지갑 뚜껑 · 패키지": ["r"], "사이드 릴리즈 버클\u0001가방 · 목줄 · 랜야드": ["r"], "자석 (네오디뮴)\u0001자석 뱃지 · 케이스 여밈": ["r"], "가죽 패치\u0001박 · 형압 · 레이저": ["x", "가공"], "쭈리 · 실리콘 라벨\u0001스포츠 · 가방": ["r"], "아일렛 (실버)\u0001(하도메 · Eyelet)": ["a"], "태슬\u0001키링 · 책갈피 · 파우치 장식": ["r"], "방울 (징글벨)\u0001키링 · 인형": ["r"], "OPP 봉투\u0001카드 · 엽서 · 굿즈 개별 포장": ["r"], "스탠드 지퍼백\u0001투명 · 크라프트 · 은박": ["x", "종류"], "PVC 슬라이드 지퍼백\u0001굿즈 세트 · 파우치형 패키지": ["r"], "LDPE 슬라이드 지퍼백\u0001의류 · 양말 · 다회용 보관": ["r"], "EVA 슬라이드 지퍼백\u0001의류 · 화장품 파우치": ["r"], "알루미늄 · 은박 봉투\u0001지퍼형 · 열 봉합형": ["x", "종류"], "정전기 방지 봉투\u0001은회색 · 분홍": ["x", "색"], "수축 필름 (슈링크)\u0001앨범 · 박스 · 세트": ["r"], "싸바리 박스\u0001앨범 · 시즌그리팅 · 고급 세트": ["r"], "틴케이스\u0001캔디 · 뱃지 · 스티커": ["r"], "쇼핑백\u0001팝업 · 매장": ["r"], "블리스터 포장\u0001키링 · 캔뱃지 · 스마트톡 · 문구 · 피규어": ["r"], "성형 트레이\u0001화장품 · 세트 굿즈 · 피규어 · 앰플": ["r"], "PET 투명 박스\u0001피규어 · 인형 · 아크릴 굿즈 · 디저트": ["r"], "손잡이 투명 케이스\u0001답례품 · 드립백 · 디저트 · 소품": ["r"], "투명 원통 케이스\u0001양말 · 손수건 · 캔디 · 롤 굿즈": ["r"], "PC 투명관\u0001볼펜 · 응원봉 소품 · 긴 소품": ["r"], "종이 슬리브\u0001(슬리브 · 겉싸개)": ["a"], "종이 띠지 (밴드)\u0001(띠지 · 벨리 밴드)": ["a"], "플라스틱 행거 (후크)\u0001슬리퍼 · 양말 · 장갑 · 속옷": ["r"], "칸막이 · 트레이\u0001머그 · 유리컵 · 세트": ["r"], "행택\u0001브랜드 · 가격 · 바코드": ["x", "들어가는 것"], "봉인 스티커\u0001투명 · 로고 원형": ["x", "종류"], "열 봉합 (실링)\u0001무접착 OPP · PE 봉투": ["r"], "복합재질 표시 (OTHER)\u0001전투후은 · 은박 봉투": ["x", "해당 예"], "넘버링 (일련번호)\u0001한정판 번호 · 티켓 · 쿠폰": ["r"], "랜덤 구성\u0001포토카드 · 뱃지 · 키링": ["r"], "무광 라미네이팅\u0001엽서 · 표지의 기본": ["r", "엽서 · 표지"], "벨벳 라미네이팅\u0001고급 패키지 · 커버": ["r"], "부분 유광 실크 (영역 지정)\u0001사진 · 로고 강조": ["r", "사진 · 로고 강조"], "형압 (양각)\u0001(엠보싱 · Emboss)": ["a"], "형압 (음각)\u0001(디보싱 · Deboss)": ["a"], "톰슨 (완칼)\u0001(도무송 · Die Cut)": ["a"], "다이아몬드 컷\u0001체인 · 반지": ["r"], "해머링 (망치 질감)\u0001반지 · 팔찌 · 펜던트": ["r"], "PS\u0001투명 케이스 · 일회용 컵. 스티로폼(EPS)도 PS": ["s", "투명 케이스 · 일회용 컵", "스티로폼(EPS)도 PS"], "OPP\u0001굿즈 포장 봉투의 기본": ["r", "굿즈 포장 봉투"], "PVC\u0001카드 · 케이스 · 소프트 러버 키링": ["r"], "EVA 폼\u0001코스터 · 슬리퍼 · 케이스 안 완충재": ["r"], "TPU\u0001폰 케이스": ["r"], "세라믹 머그\u0001굿즈 머그 기본": ["r", "굿즈 머그"], "저지\u0001티셔츠의 기본 원단": ["r", "티셔츠"], "아크릴 비즈\u0001색 · 모양이 다양해 키링 · 스트랩에 흔함": ["s", "키링 · 스트랩", "색 · 모양이 다양하다"], "큐빅 (CZ)\u0001반지 · 귀걸이 · 참에 물려 쓴다": ["r", "반지 · 귀걸이 · 참"], "꼬임 링 (트위스트 링)\u0001빛을 받으면 반짝여 팔찌": ["s", "팔찌", "빛을 받으면 반짝인다"], "꼬임 링 (트위스트 링)\u0001목걸이 · 키링 연결 고리를 장식처럼 쓸 때": ["r", "목걸이 · 키링 장식 연결 고리"], "해머링 링\u0001수제 느낌의 팔찌 · 귀걸이": ["s", "팔찌 · 귀걸이", "수제 느낌이 난다"], "뱀 체인\u0001목걸이": ["r"], "랍스터 고리\u0001키링 · 목걸이 · 가방 고리에 빠르게 건다": ["s", "키링 · 목걸이 · 가방 고리", "빠르게 걸 수 있다"], "스프링 링 (원형 개폐 고리)\u0001키링 여러 개를 한 번에 묶는다": ["r", "키링 여러 개 묶기"], "자석 고리 (마그넷 클래스프)\u0001손으로 떼고 붙인다. 목걸이 · 팔찌 · 가방 장식": ["s", "목걸이 · 팔찌 · 가방 장식", "손으로 떼고 붙인다"], "잠금 카라비너 (스크류 게이트)\u0001키링이 저절로 빠지지 않게 할 때": ["s", "빠지면 안 되는 키링", "잠가서 저절로 빠지지 않는다"], "와이어 게이트 카라비너\u0001가볍고 얼어도 잘 열린다. 키링용 미니에도 있다": ["s", "키링용 미니", "가볍고 얼어도 잘 열린다"], "회전 · 이중 카라비너\u0001가방과 열쇠를 따로 건다": ["r", "가방 · 열쇠 따로 걸기"], "납작끈\u0001쇼핑백 리본 손잡이 · 가방 끈 · 랜야드": ["r"], "왁스끈\u0001빳빳하고 매듭이 잘 안 풀린다. 행택 · 비즈 · 팔찌": ["s", "행택 · 비즈 · 팔찌", "빳빳하고 매듭이 잘 안 풀린다"], "코일 지퍼\u0001부드럽고 곡선에 강해 파우치 기본": ["s", "파우치", "부드럽고 곡선에 강하다"], "직조 라벨 (우븐 라벨)\u0001봉제 굿즈 옆선 · 목 뒤에 박는다": ["r", "봉제 굿즈 옆선 · 목 뒤"], "참 (장식 펜던트)\u0001키링 · 스트랩 · 지퍼 풀러에 단다": ["r", "키링 · 스트랩 · 지퍼 풀러"], "CPP 봉투\u0001부드럽고 덜 바스락거리는 투명 봉투. 의류 · 원단 굿즈": ["s", "의류 · 원단 굿즈", "부드럽고 덜 바스락거린다"], "지퍼백\u0001반투명하고 부드러움. 스티커 세트 · 작은 부속": ["s", "스티커 세트 · 작은 부속", "반투명하고 부드럽다"], "PVC 슬라이드 지퍼백\u0001다이어리 · 문구 세트 고급 포장. (슬라이더 지퍼백)": ["s", "다이어리 · 문구 세트 고급 포장", ""], "TPU 슬라이드 지퍼백\u0001화장품 · 고급 굿즈 파우치": ["r"], "비닐 안전봉투\u0001포토카드 · 앨범 · 액세서리처럼 눌리면 안 되는 굿즈를 박스 없이 보낼 때 써요": ["r", "포토카드 · 앨범 · 액세서리 (박스 없이 보낼 때)"], "종이 안전봉투\u0001종이 느낌이 나고 로고 1도 인쇄가 쉬워 굿즈 쇼핑몰에서 많이 써요": ["s", "굿즈 쇼핑몰 배송", "종이 느낌이 나고 로고 1도 인쇄가 쉽다"], "HD 택배봉투\u0001의류 · 패브릭 · 쿠션처럼 눌려도 되는 것에 써요": ["r", "의류 · 패브릭 · 쿠션"], "종이 택배봉투 (PE 합지)\u0001완충은 없고 책 · 의류 · 종이 굿즈 배송에 써요": ["s", "책 · 의류 · 종이 굿즈 배송", "완충은 없다"], "박엽지 (티슈 페이퍼)\u0001박스 안 감싸기": ["r"], "종이 완충재\u0001선물 박스 속 채움": ["r"], "수축포장\u0001앨범 · 책 · 세트 미개봉 표시": ["r"], "진공 포장\u0001부피를 줄이고 습기를 막음. 봉제 인형 · 의류 · 담요": ["s", "봉제 인형 · 의류 · 담요", "부피를 줄이고 습기를 막는다"], "단상자\u0001굿즈 개별 포장": ["r"], "G형 박스 (날개 꽂이)\u0001시즌그리팅 아웃박스": ["r"], "납작 박스 (C형 · G형)\u0001열면 뚜껑이 위로 열려 언박싱이 깔끔해 굿즈 · 의류 · 책 배송에 많이 써요": ["s", "굿즈 · 의류 · 책 배송", "뚜껑이 위로 열려 언박싱이 깔끔하다"], "뚜껑형 골판지 박스 (B형)\u0001테이프 없이 열고 닫을 수 있어 낱개 제품 · 머그 · 텀블러 같은 세로로 긴 제품에 맞아요": ["s", "낱개 제품 · 머그 · 텀블러 (세로로 긴 것)", "테이프 없이 열고 닫을 수 있다"], "슬라이드 블리스터\u0001접착 · 열 봉합이 필요 없어 소량 굿즈에 가장 많이 써요": ["s", "소량 굿즈", "접착 · 열 봉합이 필요 없다"], "걸이형 접이 블리스터\u0001스마트톡 · 키링 · 소품을 매장 후크에 걸어 진열": ["s", "스마트톡 · 키링 · 소품", "매장 후크에 걸어 진열한다"], "부직포 파우치\u0001굿즈 보관 · 선물 포장. (부직포 봉투)": ["s", "굿즈 보관 · 선물 포장", ""], "PET-G\u0001깊은 성형 · 접는 케이스에 써요. 일반 PET보다 비싸요": ["s", "깊은 성형 · 접는 케이스", "일반 PET보다 비싸다"], "골판지 · 판지 걸이 카드\u0001슬리퍼 · 실내화 · 양말 묶음": ["r"], "DTF\u0001의류. (Direct To Film)": ["s", "의류", ""], "난수 번호\u0001다르게 인쇄. 이벤트 응모 · 쿠폰 · 정품 등록": ["s", "이벤트 응모 · 쿠폰 · 정품 등록", "장마다 다르게 인쇄한다"], "유광 라미네이팅\u0001포토카드의 기본": ["r", "포토카드"], "돔 에폭시\u0001스티커 · 배지. (Dome)": ["s", "스티커 · 배지", ""], "톰슨 (반칼)\u0001판 스티커": ["r"], "디지털 커팅\u0001소량 스티커. (플로터)": ["s", "소량 스티커", ""], "모서리 라운딩 3R\u0001포토카드 기본. (귀도리)": ["s", "포토카드", ""], "미싱선 1줄\u0001손으로 뜯어 떼어내게 함. 티켓 · 쿠폰 · 박스 개봉": ["s", "티켓 · 쿠폰 · 박스 개봉", "손으로 뜯어 떼어낸다"], "이중 미싱\u0001과자 박스 뚜껑 개봉. (Double Perforation)": ["s", "과자 박스 뚜껑 개봉", ""], "십자 접지\u0001포스터. (Cross Fold)": ["s", "포스터", ""], "노트형 양장 (몰스킨형)\u0001몰스킨 · 로이텀 같은 노트 · 다이어리 형태": ["r", "노트 · 다이어리 (몰스킨 · 로이텀 형태)"], "O링\u0001아크릴 키링 구멍과 이중링 · 체인을 잇는 데 가장 많이 쓴다": ["r", "아크릴 키링 구멍 ↔ 이중링 · 체인 연결"], "이중링 (스플릿링)\u0001벌어진 틈으로 열쇠 · 키링 구멍을 돌려 끼우고, 잘 빠지지 않아 열쇠고리의 기본": ["s", "열쇠고리", "벌어진 틈으로 돌려 끼우고 잘 빠지지 않는다"], "바코드\u0001유통 상품(EAN-13), 책(ISBN), 음반 바코드": ["x", "종류"]}, n2 = function (t) { return String(t).replace(/\s*·\s*/g, ' · ').trim(); };
  desc = desc.map(function (q) { if (q[0] !== '특징') return q; var keep = []; [].concat(q[1]).forEach(function (t) { var c = F2[v + '\u0001' + n2(t)]; if (!c) { keep.push(t); return; }
    if (c[0] === 'r') mv.push(['추천', c[1] || n2(t)]); else if (c[0] === 'x') spec.push([c[1], n2(t)]); else if (c[0] === 'a') al.push(n2(t).replace(/^\(|\)$/g, '')); else if (c[0] === 's') { mv.push(['추천', c[1]]); if (c[2]) keep.push(c[2]); var am = /\(([^()]+)\)\s*$/.exec(String(t)); if (am) al.push(am[1]); } });
    return keep.length ? ['특징', keep.length > 1 ? keep : keep[0]] : null; }).filter(Boolean);
  /* 12-22 20:43 실장님: 특징 안에 섞인 쓰임(…에 쓴다 · 적합 · 자주 씀)은 추천으로 모음 */
  var USE_RE = /((에|으로|로|용)\s*(도\s*)?(모두\s*|가장\s*|많이\s*|자주\s*)*(쓴다|쓰인다|씀)|에 적합|용으로도)\s*\.?$/;
  desc = desc.map(function (q) { if (q[0] !== '특징') return q; var a = [].concat(q[1]), keep = [], go = []; a.forEach(function (t) { (USE_RE.test(String(t).replace(/\s*\([^()]*\)\s*$/, '')) ? go : keep).push(t); }); if (go.length) mv.push(['추천', go, 0, 's']); return keep.length ? ['특징', keep.length > 1 ? keep : keep[0]] : null; }).filter(Boolean);
  /* 12-22 20:55 실장님 '정보 구조대로': 주의 칸에 섞인 줄을 한 줄씩 읽어 나눈 표(W2). o = 발주, x = 규격, p = 실무, i = 인쇄, r = 추천, f = 특징. 표에 없는 줄은 주의 그대로 */
  var W2 = {"야광 아크릴\u0001판 전체가 빛난다": "f", "야광 아크릴\u0001부분만 빛나게 하려면 축광 인쇄": "p", "UV 인쇄\u0001앞면 인쇄 / 뒷면(이면) 인쇄 구분": "o", "UV 인쇄\u0001뒷면 인쇄는 좌우 반전": "i", "UV 인쇄\u0001화이트 판 함께": "i", "화이트 인쇄\u0001화이트 판은 별도 레이어 · 별색으로": "i", "화이트 인쇄\u0001범위를 그림보다 0.1~0.2mm 안쪽으로": "p", "이중 인쇄\u0001양면에서 보는 키링 · 스탠드": "r", "야광 인쇄 (축광 인쇄)\u0001야광 판은 별도 레이어": "i", "야광 인쇄 (축광 인쇄)\u0001연두 발광이 가장 밝음": "f", "레이저 커팅\u0001칼선은 그림에서 1~2mm 띄워서": "p", "T (두께)\u00013T = 3mm": "x", "보호 필름\u0001받는 사람이 떼도록 안내 문구": "p", "아크릴 스탠드\u0001받침 홈 폭 = 본체 두께 · 끼우는 탭 위치를 무게중심에": "p", "아크릴 셰이커\u0001안쪽 파츠 크기 · 개수, 테두리 폭 기재": "o", "아크릴 블록\u0001뒷면 인쇄가 두께만큼 깊게 보임 · 엣지 연마 포함": "f", "PET\u0001PVC보다 친환경 · 렌티큘러 시트도 PET": "f", "ABS\u0001도장 · 도금이 잘 받음": "f", "LDPE\u0001OPP보다 덜 투명하고 말랑함 · 열 접착 쉬움": "f", "OPP\u0001접착 테이프 OPP 봉투가 흔함": "r", "패드 인쇄\u0001작은 면적 · 색마다 판": "f", "버\u0001검품 기준에 포함": "p", "PVC 카드\u00010.76mm(신용카드 두께)가 기본": "x", "PVC 카드\u0001유광 / 무광 오버레이": "x", "PVC 카드\u0001재단 86×54": "x", "PVC 카드\u0001작업 90×58 (사방 2mm, 업체 템플릿)": "p", "투명 카드\u0001화이트 판 따로": "i", "투명 카드\u0001화이트는 색보다 0.2~0.3mm 안쪽": "i", "PET 카드\u00010.76mm 두께도 있음": "x", "카드 소재 고르기\u0001기본 = 백색 PVC 0.76mm 유광 → 고급스러울수록 무광 · 펄 · 반투명 · 메탈": "x", "시트 옵셋 인쇄\u0001500장 단위가 유리 (라인프린팅) · 별색 가능": "i", "열전사 카드 프린터\u0001색이 부드러움": "f", "열전사 카드 프린터\u0001글자 · 바코드는 레진 K판": "i", "투명 카드 화이트 인쇄\u0001화이트 파일 따로(흰 곳을 K100으로) 또는 별색 레이어": "i", "투명 카드 화이트 인쇄\u0001색보다 0.2~0.3mm 안쪽": "p", "카드 라미네이팅\u0001마그네틱 띠 · NFC 안테나도 이때 함께 들어감": "f", "CR80 규격\u0001작업 사이즈는 업체 템플릿 (보통 90 × 58)": "p", "마그네틱 띠\u0001위에서 약 5mm 아래, 폭 약 12.7mm(3트랙)": "x", "마그네틱 띠\u0001정확한 위치는 업체 템플릿": "p", "사인판\u0001뒷면 마그네틱 아래가 흔함": "x", "스크래치 가공\u0001가릴 글자보다 사방 여유 · 밑 글자 진하게": "p", "카드 넘버링\u0001글꼴 · 위치를 엑셀과 견본으로 전달": "p", "IC칩\u0001위치 고정 (ISO 7816, 왼쪽 약 10mm · 위 약 19mm)": "x", "RFID · NFC 카드\u0001125kHz": "x", "RFID · NFC 카드\u000113.56MHz(NFC) 구분": "x", "카드 홀로그램\u0001부분 박은 K100 레이어로 자리 표시": "i", "슬롯 펀치\u0001원형 5mm (모닝프린트 투명 카드)": "x", "슬롯 펀치\u0001주변 3mm 비우기": "p", "실리콘\u0001팬톤 색 조색 가능 · 먼지가 잘 붙음": "f", "EVA 폼\u0001두께(mm) 기재 · 레이저 커팅 · 인쇄 가능": "o", "인조 가죽\u0001PU가 PVC보다 부드러움": "f", "인조 가죽\u0001박 · 형압 가능": "f", "PU 레더\u0001PVC 레더보다 부드러움": "f", "PU 펄 · 홀로그램\u0001박 · 형압 대신 소재로 반짝임": "f", "PU 폼\u0001쿠션 · 스퀴시 굿즈": "r", "메모리 폼\u0001목 쿠션 · 손목 받침": "r", "PU\u0001PVC 가죽보다 부드럽고 환경 부담이 적음": "f", "리무버블 스티커\u0001다이어리 꾸미기용": "r", "PET 스티커\u0001UV 인쇄 + 화이트 밑색": "i", "유포지\u0001일반 옵셋보다 UV 인쇄 권장": "i", "인화지\u0001인쇄가 아니라 인화": "f", "화지\u0001그라비아 인쇄": "f", "내열 유리\u0001이중 유리컵은 인쇄를 바깥 면에": "f", "유리 전사\u0001소성 후 색이 조금 변함 · 식기세척기 내구성 좋음": "i", "인쇄 가능 영역\u0001업체 템플릿으로 · 테이퍼 컵은 부채꼴 도안": "p", "세라믹 머그\u0001용량(ml) · 높이 · 지름 기재": "o", "도기\u0001유약 마감 필수": "f", "법랑\u0001빈티지 머그 · 캠핑컵": "r", "도자기 전사\u0001유리 전사와 같은 원리 · 고온 소성일수록 단단": "f", "유약\u0001유광 · 무광 유약 구분": "o", "테리\u0001고리 때문에 프린트보다 자수 · 나염이 깔끔하다": "i", "코듀로이\u0001인쇄보다 자수가 잘 어울린다": "i", "쉐르파\u0001와펜 · 직조 라벨로 대신한다": "p", "장모 보아\u0001재봉 후 털을 빗어 정리한다": "p", "플리스\u0001인쇄보다 자수 · 와펜": "i", "립 (시보리 원단)\u0001링거 배색은 몸판과 따로 염색 → 랩딥으로 색 맞춤": "p", "시접\u0001인쇄 원단은 시접 영역까지 배경 연장 (지류 도련과 같음)": "i", "원단 폭\u0001도안이 원단 폭 안에 몇 개 앉는지 = 요척": "p", "혼용률\u0001케어라벨 필수 표기 항목": "o", "케어라벨\u0001의류 · 봉제 굿즈 필수 · 세탁 기호는 KS 기준": "o", "패턴\u0001인쇄 도안은 패턴 조각마다 시접 포함으로": "i", "솜인형\u0001크기는 서 있는 키(cm) 기준": "o", "솜인형\u000110cm · 15cm · 20cm가 흔함": "x", "인형 옷\u0001인형 크기(cm)와 체형(통통 · 슬림)을 반드시 함께 기재": "o", "털 방향\u0001얼굴은 보통 털이 아래로 눕게 · 패턴 조각마다 화살표 표시": "p", "천연 가죽\u0001두께 0.8~2mm · 박 · 형압 · 레이저 각인": "o", "소가죽\u0001두께 1~2mm": "x", "베지터블 가죽\u0001쓸수록 색이 짙어짐": "f", "레이저 각인\u0001그을린 색": "f", "엣지 마감\u0001코바 색 기재": "o", "아연합금\u0001두께 · 입체 표현 자유 · 무게감 있음": "f", "스테인리스\u0001SUS304가 일반적 · 식품용은 재질 표기": "o", "핀 뱃지\u0001침 개수(1~2개)와 잠금 종류 기재": "o", "캔뱃지\u0001도련은 둘레를 감싸는 만큼 넉넉히 (업체 템플릿 기준)": "i", "뱃지 잠금\u0001아동 · 의류용은 자석 · 고무 · 분실 적은 건 잠금형": "r", "니켈 프리\u0001액세서리 · 몸에 닿는 굿즈": "r", "도금 색\u0001부자재 전체를 같은 도금으로 맞추기": "p", "금속 표면 마감\u0001사양서에 표면 마감과 도금 색을 함께 기재": "o", "금속 북마크\u0001두께(0.3~0.5mm) · 표면 마감 · 도금 색 · 끈(태슬) 유무 기재": "o", "메탈 키링 · 케이스\u0001프레임 소재 · 도금 색 · 끼우는 재료 기재": "o", "14K · 18K 금\u0001각인 · 함량 표기": "o", "은 (925 실버)\u0001각인 \"925\"": "o", "팔찌 길이\u0001손목 둘레 + 1~2cm (체인)": "x", "팔찌 길이\u0001+ 0.5~1cm (뱅글 안둘레)": "x", "시드비즈\u0001일본산(미유키 · 토호)은 크기가 고르고, 체코산은 약간 불규칙": "f", "파이어 폴리시 비즈\u00013 · 4 · 6 · 8mm": "x", "크리스탈 컷 비즈\u00014 · 6 · 8mm가 흔함": "x", "큐빅 (CZ)\u0001물림 방식(발 · 베젤) · 크기 · 색": "o", "천연석 비즈 (원석)\u0001크기 = 지름(mm)": "o", "천연 · 염색 · 합성 구분\u0001판매 문구에 처리 여부 표기 권장": "o", "담수 진주\u0001모양 · 크기 · 광택 등급": "o", "쉘 진주\u0001진짜 진주와 구분해 표기": "o", "아크릴 비즈\u0001젤리 · 불투명 · 펄 · 야광": "x", "알파벳 · 레터 비즈\u00014 · 6 · 7mm · 하트 · 별 같은 기호 포함": "x", "나무 비즈\u0001염색 · 원목": "x", "비즈 꿰기\u0001줄 굵기와 비즈 구멍 크기를 맞추기": "p", "비즈 줄 · 와이어\u0001스트랩은 코팅 와이어 0.3~0.5mm · 팔찌는 탄성줄": "x", "비즈 마감 부속\u0001크림프는 플라이어로 눌러 고정": "p", "자작 합판\u0001레이저 커팅 기본 · 3~6mm": "x", "UV 인쇄\u0001화이트 밑색 권장": "i", "스노우지\u0001제지사는 비워두고 업체 재고로": "o", "아트지\u0001손자국 · 빛 반사가 생겨 고급스러운 느낌은 스노우보다 덜함": "f", "매직칼라\u0001인스퍼 공식 평량 120g": "x", "칼라풀터치\u0001(양면) = 양면 같은 색": "x", "스펙트라\u0001Cyber = 형광 색 (75g)": "x", "금지\u0001UV 옵셋 권장": "i", "홀로그램지\u0001패턴명 지정 · UV 인쇄": "o", "크라프트 보드\u0001인쇄 색이 어둡게 나옴 · 화이트 밑색 고려": "i", "갱판지\u0001업체에 두께(mm)로 주문하는 경우가 많음 (1.5 / 2 / 2.5mm)": "o", "타원 고리\u0001긴 쪽 × 짧은 쪽 · 굵기 · 도금 색": "o", "이중링 (스플릿링)\u0001지름(바깥) × 판 폭(두께)": "o", "이중링 (스플릿링)\u0001철사 모양 · 도금 색 · 체인 유무": "o", "폐쇄 링 (용접 링)\u0001지름 · 굵기 · 미리 끼울 부속 기재": "o", "꼬임 링 (트위스트 링)\u0001지름 × 굵기 · 도금 색 · 개방형 / 폐쇄형": "o", "다이아 컷 링\u0001지름 × 굵기 · 도금 색": "o", "해머링 링\u0001지름 × 굵기": "o", "로프 링 (꼰 링)\u0001지름 × 굵기": "o", "D링\u0001안쪽 폭은 끈 폭과 같게": "p", "사각 링 (각고리)\u0001안쪽 폭 = 웨빙 폭": "p", "삼각 링\u0001안쪽 폭 = 끈 폭": "p", "볼체인\u0001볼 지름 · 길이 · 도금 색": "o", "연결 체인\u0001고리 크기 · 굵기 · 길이 · 도금 색": "o", "군번줄\u0001키링용: 볼 지름": "o", "군번줄\u0001수량 / 인식표: 태그 크기": "o", "군번줄\u0001두께 · 각인 · 인쇄 방식, 체인 길이": "o", "군번줄\u0001고무링 유무": "o", "키링 고리\u0001고리 지름 · 체인 길이 · 도금 색 기재": "o", "랍스터 고리\u0001길이 · 도금 색": "o", "자석 고리 (마그넷 클래스프)\u0001자석 세기 · 지름 · 도금 색": "o", "개고리 (스냅훅)\u0001연결 구멍 폭 = 끈 폭": "p", "회전 개고리 (스위블 스냅훅)\u0001연결 구멍 폭 = 끈 폭": "p", "D형 카라비너\u0001길이 · 색 · 장식용 표기": "o", "마라톤 레이온 자수실\u0001사양서에는 '마라톤 레이온 1234'처럼 회사": "o", "재봉실\u0001원단 색에 맞춰 실 색 지정 · 스티치가 보이는 곳은 대비색": "o", "우동끈\u0001지름 · 길이 · 색 · 끝 마감": "o", "웨빙\u0001두께 · 소재 · 색 · 버클 폭과 맞추기": "o", "고무줄\u0001둥근 · 납작 · 금사 고무줄 중 고르기": "o", "면끈\u0001굵기(mm) · 길이 · 색 · 끝 마감 기재": "o", "나일론끈\u0001끝은 열처리(지짐)로 풀림 방지": "p", "가죽끈\u0001둥근 · 납작 단면, 폭(지름) · 색 · 천연/인조 기재": "o", "끈 (용도별)\u0001사양서에는 소재": "o", "끈 (용도별)\u0001굵기(mm)": "o", "끈 (용도별)\u0001길이 · 색 · 끝마감을 함께": "o", "코드 팁\u0001끈 지름에 맞춰 안지름 선택": "p", "공단 리본\u0001폭 · 색 · 끝 마감(사선 컷 · 열처리)": "o", "휴대폰 스트랩\u0001고리 종류(실 고리 · 링) 기재": "o", "랜야드\u0001끈 폭 · 길이 · 인쇄 방식 · 끝 고리": "o", "코일 지퍼\u0001호수 · 길이 · 테이프 색 · 풀러": "o", "메탈 지퍼\u0001이빨 도금 색도 기재": "o", "콘솔 지퍼\u0001전용 노루발로 박음": "p", "콘솔 지퍼\u0001호수 #3 위주": "x", "콘솔 지퍼\u0001테이프 색을 원단과 맞춤": "p", "방수 지퍼\u0001아웃도어 · 방수 파우치": "r", "레인보우 지퍼\u0001굿즈 · 키즈 파우치 포인트": "r", "지퍼 호수\u0001슬라이더 · 풀러도 같은 호수로 맞춤": "p", "지퍼 부위 명칭\u0001작업지시서에는 테이프 색": "o", "지퍼 부위 명칭\u0001이빨 색 · 슬라이더 도금 색": "o", "지퍼 부위 명칭\u0001풀러 모양을 따로 적으면 정확하다": "o", "지퍼 이빨 컬러\u0001메탈은 슬라이더": "p", "지퍼 이빨 컬러\u0001풀러 도금과 맞춤": "p", "지퍼 풀러\u0001모양 · 소재 · 도금 색 · 연결 방식(고리 · 끈) 기재": "o", "지퍼 슬라이더\u0001지퍼와 같은 호수": "p", "지퍼 끝 마감\u0001파우치는 엔드 탭을 달면 여닫기 편함": "p", "YKK 지퍼 테이프 컬러 (Global Color Card)\u0001이빨 · 슬라이더 색은 따로": "o", "스냅 단추\u0001종류 · 지름 · 색": "o", "단추\u0001지름(mm) 또는 라인(L) 단위로 기재": "o", "단추\u000118L ≈ 11.5mm": "x", "단추\u0001단추 구멍(단춧구멍) 크기도 맞춤": "p", "사이드 릴리즈 버클\u0001웨빙 폭과 같게": "p", "벨크로\u0001폭 · 색 · 박음 / 접착식": "o", "자석 (네오디뮴)\u0001지름 · 두께 · N극 S극 방향": "o", "아일렛 (하도메)\u0001안지름 · 색": "o", "리벳\u0001머리 지름 · 다리 길이 · 도금 색 · 단면/양면 머리 기재": "o", "후크\u0001크기 · 소재 · 도금 색 기재": "o", "펜 홀더\u0001고정 방식 · 지름(펜 굵기) · 색 기재": "o", "스트레이트 컷 (접지 않음)\u0001그대로 박거나 뒷면에 열접착 가공": "p", "엔드 폴드 (좌우 접기)\u0001접힌 양쪽을 박아 붙임 · 가로형 디자인": "p", "엔드 폴드 (위아래 접기)\u0001위아래를 박아 붙임 · 정사각 · 세로형 디자인": "p", "센터 폴드 (반접기)\u0001열린 쪽 두 겹을 솔기에 끼워 박음 · 시접 약 7mm": "p", "맨해튼 폴드\u0001솔기 · 소매 끝단에 끼움": "p", "북커버 폴드\u0001끝단 · 커프스를 감싸 박음 · 반접기보다 두꺼움": "p", "행거 루프 (미터 폴드)\u0001목 뒤 솔기에 양 끝을 끼워 박음": "p", "겉박음 (Sew-on)\u0001엔드 폴드 · 스트레이트 컷": "x", "자수 와펜\u0001부착 방식 · 테두리 마감": "o", "가름끈\u0001길이 = 책 높이 + 여유": "p", "고무밴드\u0001폭 · 색 · 위치": "o", "제본실\u0001노출 사철은 실 색이 보이므로 색 · 굵기 지정": "o", "가름끈 1줄 (3mm · 색 지정)\u0001길이 = 책 높이 + 여유": "p", "링 바인더\u0001링 개수 · 지름": "o", "캘린더 고리\u0001트윈링 가운데": "p", "아일렛\u0001안지름 · 색": "o", "인형 솜\u0001솜 종류와 충전량(g) 기재": "o", "태슬\u0001길이 · 실 소재 · 색 · 고리": "o", "OPP 봉투\u0001규격 · 구매처는 OPP 봉투 찾기 도구": "p", "헤더 OPP 봉투\u0001헤더 높이 · 구멍 모양(유로 · 원형) · 접착 위치": "o", "OPP 커버\u0001책 크기 · 날개 길이 · 두께(μm) 기재": "o", "접착 OPP 봉투\u0001접착 띠 위치(본체 · 덮개) 기재": "o", "헤더 OPP\u0001헤더 높이 · 구멍 모양(유로 · 원형)": "o", "지퍼백\u0001크기 · 두께 · 기입란 유무": "o", "PVC 슬라이드 지퍼백\u0001두께 · 슬라이더 색 · 바닥 마치 유무": "o", "은박 봉투 (스티커 마감)\u0001유광 · 무광 은박": "o", "은박 봉투 (스티커 마감)\u0001봉인 스티커 크기": "o", "은박 봉투 (스티커 마감)\u0001인쇄 따로 기재": "o", "전투후은 (앞 투명 · 뒤 은박)\u0001지퍼 · 접착 · 실링 마감 중 고르기": "o", "안전봉투 (에어캡 봉투)\u0001크기 · 겉 소재": "o", "안전봉투 (에어캡 봉투)\u0001접착 띠 기재": "o", "택배봉투\u0001HD = 얇고 바스락 · LD = 두껍고 부드러움": "f", "비닐 쇼핑백 (손구멍)\u0001두께 · 크기 · 인쇄 도수": "o", "PVC 슬라이드 지퍼백\u0001두께 · 크기 · 슬라이더 색 · 마치 유무 · 인쇄(실크)": "o", "LDPE 슬라이드 지퍼백\u0001두께 · 크기 · 슬라이더 색 · 흰 띠 유무": "o", "전투후은 (앞 투명 · 뒤 은박)\u0001앞(투명)": "o", "전투후은 (앞 투명 · 뒤 은박)\u0001뒤(은박) 재질 구성": "o", "전투후은 (앞 투명 · 뒤 은박)\u0001크기 · 지퍼 유무": "o", "전투후은 (앞 투명 · 뒤 은박)\u0001분리배출 표시는 비닐류 OTHER": "o", "알루미늄 · 은박 봉투\u0001복합재질 → 분리배출 표시 비닐류 OTHER": "o", "비닐 안전봉투\u0001크기 = 가로 × 세로 + 접착 날개(+40mm)": "x", "비닐 안전봉투\u0001넣을 수 있는 안쪽은 에어캡 두께만큼 작아요(가로 약 -30 · 세로 -5mm)": "p", "비닐 안전봉투\u0001규격은 도구 > MD > 포장재 규격 찾기": "p", "종이 안전봉투\u0001완전 종이 완충(허니콤 · 종이 쿠션) 봉투는 따로 있어요": "f", "HD 택배봉투\u0001진회색 · 검정 · 파스텔 색": "x", "HD 택배봉투\u0001크기 = 가로 × 세로 + 접착 40mm": "x", "종이 택배봉투 (PE 합지)\u0001크라프트 · 화이트 · 1도 로고 인쇄 맞춤 가능": "x", "수축 필름 (슈링크)\u0001POF · PVC · PE 중 선택": "o", "박엽지 (티슈 페이퍼)\u0001로고 인쇄 가능": "f", "수축포장\u0001POF · PVC 필름": "x", "수축포장 + 원형 라벨\u0001라벨 크기 · 위치 기재": "o", "열 봉합 (실링)\u0001봉합 폭 · 위치 · 뜯는 칼집(노치) 유무": "o", "스킨 포장\u0001대지 인쇄 · 걸이 구멍 함께 기재": "o", "싸바리 박스\u0001판지 두께 · 싸개 종이": "o", "싸바리 박스\u0001후가공 · 구조(천지 · 자석 · 서랍 · 북케이스)": "o", "단상자\u0001종이 평량 300~400g · 칼선은 도구 > 종이연수 · 칼선": "p", "우편 박스 (크라프트)\u0001골 종류(E골 · B골) · 크기": "o", "개별 박스\u0001형태는 아래 박스 중 고르기": "p", "싸바리 박스 (상중하짝)\u0001중짝 색 · 종이와 드러나는 높이 따로 기재": "o", "싸바리 박스 (상중하짝)\u0001칼선은 상짝 · 하짝 3개": "p", "하도메 박스\u0001단추 크기 · 색": "o", "하도메 봉투\u0001단추 · 끈 색과 위치 기재": "o", "하도메 봉투\u0001칼선은 종이연수 · 칼선 > 하도메 봉투": "p", "골판지 택배박스 (A형)\u0001골은 E · B · A · DW": "x", "골판지 택배박스 (A형)\u0001규격은 도구 > MD > 포장재 규격 찾기": "p", "납작 박스 (C형 · G형)\u0001높이 30~170mm": "x", "뚜껑형 골판지 박스 (B형)\u0001라로박스 B형 = E골 KLB(크라프트 라이너)": "x", "뚜껑형 골판지 박스 (B형)\u0001세로 긴 상자는 위아래 꽂음 날개 쪽이 높이예요": "p", "우체국 택배상자\u00011호 220×190×90 · 2-1호 350×250×100 · 3호 340×250×210 · 4호 410×310×280 · 5호 480×380×340mm": "x", "골판지 골 (E · B · A · DW)\u0001겉지는 KLB(크라프트) · SC(흰 마닐라) 등": "x", "틴케이스\u0001인쇄 · 엠보 · 크기": "o", "쇼핑백\u0001종이 · 손잡이 끈 종류(용어 · 견본 > MD 부자재 > 끈) · 크기": "o", "블리스터 포장\u0001형태 = 대지를 끼우는 슬라이드 · 열로 붙이는 열접착(페이스 실 · 풀 페이스 실 · 트랩) · 플라스틱끼리 닫는 클램쉘 · 접이식": "x", "블리스터 포장\u0001기성 규격은 도구 > MD > 포장재 규격 찾기": "p", "슬라이드 블리스터\u0001대지 = 레일 안쪽 폭에 맞춘 크기(판매처 지정)": "o", "슬라이드 블리스터\u0001대지 두께 0.4~0.6mm(350~400g)": "x", "풀 페이스 실 블리스터\u0001대지 앞면 전체가 플라스틱 아래 → 광택": "f", "풀 페이스 실 블리스터\u0001바코드는 뒷면": "i", "트랩 블리스터\u0001두 장의 칼선": "p", "트랩 블리스터\u0001접는 선 맞춤": "p", "트랩 블리스터\u0001대지 안쪽 면 모두 히트실 코팅": "p", "삼면 접이 블리스터\u0001대지는 플라스틱 안쪽 크기보다 사방 1~2mm 작게": "p", "삼면 접이 블리스터\u0001걸이 머리 높이 20~30mm": "x", "클램쉘\u0001깊이는 제품 두께 + 2~5mm": "x", "걸이형 접이 블리스터\u0001안쪽 크기 기준으로 고르기": "p", "걸이형 접이 블리스터\u0001속지(대지)를 함께 넣으면 덮개 쪽 크기에 맞춤": "p", "걸이형 접이 블리스터\u0001걸이 구멍 모양 = 유로홀 · 원형": "x", "성형 트레이\u0001소재 = 투명 PET": "x", "성형 트레이\u0001백색 · 흑색 PS": "o", "성형 트레이\u0001금 · 은 PET": "x", "성형 트레이\u0001박스 안치수보다 사방 1mm 작게": "x", "후로킹 트레이\u0001색 = 흑 · 백 · 회 · 와인 등": "x", "PET 투명 박스\u0001두께 0.2": "x", "PET 투명 박스\u00010.3 · 0.4 · 0.5mm (크면 두껍게)": "x", "PET 투명 박스\u0001흠집 방지 보호 필름": "f", "PET 투명 박스\u0001실크 · UV 인쇄 가능": "f", "PET 투명 박스\u0001기성 규격은 도구 > MD > 포장재 규격 찾기": "p", "PP 반투명 케이스\u0001사선(엠보)": "x", "PP 반투명 케이스\u0001무광 · 고투명 원단": "x", "손잡이 투명 케이스\u0001손잡이 높이를 빼고 안쪽 높이로 고르기": "p", "손잡이 투명 케이스\u0001기성 5.7~10.5cm 각": "x", "걸이형 투명 케이스\u0001걸이 머리 높이 20~30mm 별도 · 유로홀 위치 가운데": "x", "투명 원통 케이스\u0001규격 = 지름 × 높이(mm)": "x", "투명 원통 케이스\u0001뚜껑 색 · 재질 선택": "o", "PC 투명관\u0001관 지름 · 두께 · 길이 주문 · 캡 색 선택": "o", "PET 케이스\u0001두께 · 인쇄 유무": "o", "종이 슬리브\u0001크기는 내용물보다": "p", "종이 띠지 (밴드)\u0001폭 · 접착 위치": "o", "부직포 파우치\u0001색 · 끈 조임 여부": "o", "A-PET 시트\u0001두께 0.25~0.6mm (성형하면 원래 두께보다 얇아짐)": "x", "A-PET 시트\u0001클램쉘 0.4~0.6": "x", "PS 트레이 시트\u0001고급은 후로킹": "r", "PS 트레이 시트\u0001전자제품은 대전 방지 PS": "r", "블리스터 대지\u0001아트 300~400g": "x", "블리스터 대지\u0001열접착이면 앞면 히트실 코팅": "p", "유로홀 (걸이 구멍)\u0001모양 · 크기 · 위치(가운데)": "o", "헤더 카드\u0001접는 방식(반접 · 스테이플 · 열봉합) · 유로홀": "o", "플라스틱 행거 (후크)\u0001제품 형태별 모양 · 색": "o", "골판지 · 판지 걸이 카드\u0001판지 두께 · 둘레 길이 · 인쇄": "o", "종이 속지 (형태 유지)\u0001종이 두께 · 제품 안쪽 모양대로 자르기": "p", "받침 대지 (백보드)\u0001봉투보다 약간 작게": "p", "포스터 튜브 · 지관\u0001지름 · 길이 · 마개": "o", "행택\u0001택 끈 · 택 핀 종류 함께 기재": "o", "택 핀\u0001길이 기재": "o", "바코드 · 품질 표시 스티커\u0001바코드 크기는 작업 기초 지침 > 바코드": "p", "실리카겔\u0001봉제 · 가죽 · 금속 굿즈 장기 보관": "r", "복합재질 표시 (OTHER)\u0001예: 전투후은 지퍼백 = 비닐류 · OTHER": "x", "슬리퍼 · 실내화\u0001종이 속지 + OPP 봉투, 또는 플라스틱 슬리퍼 행거": "r", "슬리퍼 · 실내화\u0001골판지 걸이 카드": "r", "의류 (티셔츠 · 후드)\u0001접어서 셔츠 보드 + OPP": "r", "의류 (티셔츠 · 후드)\u0001LDPE 슬라이드 지퍼백, 행택": "r", "양말 · 장갑\u0001양말 후크 (S후크) 또는 띠형 걸이 카드": "r", "인형 · 봉제 굿즈\u0001OPP · PE 봉투 (헤더) 또는 PET 투명 박스, 행택 볼체인": "r", "캔뱃지 · 핀 뱃지\u0001받침 대지(백카드) + OPP 봉투": "r", "아크릴 스탠드\u0001부품별 OPP + 단상자 또는 PVC 슬라이드 지퍼백": "r", "포토카드 · 엽서 · 스티커\u0001OPP 봉투 (+ 받침 대지), 세트는 크라프트": "r", "포토카드 · 엽서 · 스티커\u0001글라신 봉투": "r", "담요 · 쿠션 · 에코백\u0001LDPE · EVA 슬라이드 지퍼백 또는 PE 봉투, 띠지": "r", "시즌그리팅 · 세트\u0001티슈, 띠지": "r", "시즌그리팅 · 세트\u0001봉인 스티커": "r", "n종 정합 (1세트)\u0001실제 종 수로 기재": "o", "UV 옵셋\u0001건조가 빨라 후가공 바로": "f", "그라비아\u0001동판비가 커서 대량일 때": "r", "플렉소\u0001롤 라벨 · 골판지": "r", "레터프레스\u0001두꺼운 면지 · 코튼지": "r", "UV 인쇄\u0001화이트 · 이중 인쇄 지정": "o", "패드 인쇄\u0001볼펜 · 곡면 굿즈": "r", "렌티큘러\u0001변환 · 입체 · 줌 효과": "f", "컬러 인화\u0001인쇄 아님 · 도수 표기 X": "o", "K\u0001검정 한 가지 잉크": "f", "별색1\u0001팬톤 등 지정 색 잉크 한 가지": "o", "별색2\u0001지정 색 잉크 두 가지": "o", "K+별색1\u0001먹 + 지정 색 1": "o", "CMYK+별색1\u0001원색 4도 + 지정 색 1": "o", "CMYK+별색2\u0001원색 4도 + 지정 색 2": "o", "CMYK+White\u0001투명 · 메탈 소재에 흰색을 먼저 깔고 원색 인쇄": "f", "White\u0001흰 잉크 한 가지": "f", "Pantone (번호 기재)\u0001팬톤 메뉴에서 찾아 복사": "p", "넘버링 (일련번호)\u0001한정판은 \"001/500\"처럼 총수량 표기": "o", "QR 코드\u0001여백 4칸 · 진한 색 위 흰 바탕": "i", "QR 코드\u0001인쇄 후 실제 인식 테스트": "p", "바코드\u0001K100 단색": "i", "바코드\u0001배율 80~120% 안에서": "i", "바코드\u0001흰 여백 확보": "i", "랜덤 구성\u0001종류별 수량 비율표": "o", "랜덤 구성\u0001불투명 봉투나 은박 봉투": "r", "메탈릭\u0001871~877 C · 박보다 은은함": "f", "화이트\u0001화이트 판 따로 만들기": "i", "냉온 변색\u0001유리컵 · 머그": "r", "UV 반응\u0001숨은 그림 · 보안": "r", "시온 잉크\u0001사라짐형과 발색형": "x", "시온 잉크\u0001반응 온도 지정": "o", "UV 형광 잉크\u0001숨은 메시지 · 보안용": "r", "메탈릭 잉크\u0001Pantone 871~877 C": "x", "DTF\u0001면 · 진한 원단 가능": "f", "실크 나염\u0001색 수만큼 판 · 대량": "f", "DTP 디지털 날염\u0001사진 · 그라데이션 가능": "f", "얼굴 프린트\u0001자수보다 세밀한 표정": "f", "벨벳\u0001부분 지정 가능": "o", "스크래치 방지\u0001진한 바탕에 추천": "r", "홀로그램\u0001패턴 이름 기재": "o", "엠보\u0001린넨 · 가죽 결": "x", "수성\u0001친환경 · 얇음": "f", "부분 UV\u0001부분 UV 판 따로": "i", "릴리프 UV\u0001두께 기재": "o", "샌드\u0001부분 지정 가능": "o", "에칭\u0001은은한 패턴": "f", "글리터\u0001가루 크기 기재": "o", "향기\u0001향 종류 기재": "o", "홀로그램 라미네이팅 (패턴 지정)\u0001패턴명 지정": "o", "기계 코팅 (OP)\u0001광택 · 보호력은 라미네이팅보다": "f", "부분 유광 실크 (영역 지정)\u0001별도 판 파일": "i", "은박\u0001무광 은 따로 지정": "o", "홀로그램박\u0001패턴 이름 기재": "o", "스크래치박\u0001복권 · 이벤트 카드": "r", "투명 유광박\u0001무광 코팅 위에": "r", "투명 무광박\u0001유광 코팅 위에": "r", "콤비\u0001금형 2개": "f", "블라인드\u0001두꺼운 종이에 잘 보임": "r", "전면\u0001가장자리까지 둥글게": "f", "돔\u0001스티커 · 뱃지": "r", "컬러\u0001메탈 칸 채우기": "f", "글리터\u0001반짝이 색 기재": "o", "반칼\u0001스티커 · 라벨": "r", "완칼 + 반칼\u0001스티커 시트 · 키스컷": "r", "금형 펀칭\u0001대량 · 두꺼운 소재": "r", "윈도우 컷\u0001PET 창 부착과 함께": "p", "부식 목형 (부식칼)\u0001스티커 · 라벨 등 작은 반칼에 주로 씀": "r", "부식 목형 (부식칼)\u0001큰 모양 · 두꺼운 판지는 일반 목형": "p", "레이저 버닝\u0001우드 · 가죽 · 종이": "r", "재단\u0001도련 3mm": "i", "사방 재단\u0001책 · 낱장": "r", "슬리팅\u0001롤 스티커 · 테이프": "r", "롤 재단\u0001길이 · 수량 기재": "o", "귀도리\u0001R값 기재 (1R~10R)": "o", "원형 컷\u0001지름 기재": "o", "사선 컷\u0001자르는 길이 기재": "o", "오시 2줄\u0001두꺼운 표지 · 책등": "r", "오시 3줄\u0001박스 · 두꺼운 보드": "r", "오시 n줄\u0001위치 mm 기재": "o", "비딩\u0001장식 선": "r", "미싱선\u0001간격 mm 기재": "o", "톱니 칼선\u0001깔끔하게 뜯김": "f", "지네발\u0001우표처럼 뜯기": "f", "절취선\u0001티켓 · 쿠폰": "r", "눈물선\u0001박스 · 필름 포장": "r", "지네발 칼선\u0001보통 약 10mm 폭 띠를 손으로 잡고 뜯게 만듦": "f", "원형 타공\u0001지름 mm 기재": "o", "1~6공\u0001간격 기재": "o", "걸이용\u0001헤더 · 택": "r", "행택홀\u0001아일렛과 함께": "p", "반접지\u00014쪽": "x", "3단\u0001안쪽 면 2mm 작게": "p", "Z 접지\u0001면 크기 같게": "p", "대문\u0001가운데 면 넓게": "x", "4단\u0001면 크기 기재": "o", "병풍\u0001면 수 기재": "o", "십자\u00018쪽": "x", "지도\u0001펼침 크기 기재": "o", "더블 평행\u00018쪽": "x", "3단 접지 (두루마리)\u0001안쪽 면은 2~3mm 작게": "p", "병풍 접지 (n단)\u0001결 방향 = 접는 선 방향": "p", "무선\u0001책등 두께 계산": "p", "PUR\u0001잘 펼쳐짐": "f", "떡제본\u0001메모지": "r", "사철\u0001활짝 펼쳐짐": "f", "양장\u0001헤드밴드 · 가름끈": "x", "반양장\u0001날개 폭 기재": "o", "스위스\u0001실 · 등 노출": "f", "스프링\u0001지름 기재": "o", "코일\u0001색 지정": "o", "플라스틱 링\u0001두께 기재": "o", "바인더\u0001링 개수 · 지름": "o", "볼트\u0001견본첩 · 스와치북": "r", "무선 제본\u0001가운데가 들리거나 안쪽 여백이 말려 들어간다": "f", "스위스 바인딩\u0001앞표지가 독립적으로 열리고 내지 책등이 드러난다": "f", "노트형 양장 (몰스킨형)\u0001일반 양장보다": "f", "노출 양장\u0001책등 구조가 그대로 보인다": "f", "중철 제본\u0001중심 접힘을 따라 넓게 열린다": "f", "루프 중철\u0001펼침은 일반 중철과 비슷하다": "f", "팸플릿 실 제본\u0001가운데를 펼치면 접지 안쪽의 실이 보인다": "f", "실 중철 (미싱 제본)\u0001중철처럼 넓게 열리고 가운데 실이 보인다": "f", "사철 제본\u0001묶음별로 유연하게 열리며 최종 펼침은 표지와 책등 마감에도 좌우된다": "f", "드럼리프 제본\u0001펼침면 하나가 한 장의 접힌 종이로 이어진다": "f", "노출 사철 제본\u0001접지 사이와 실의 움직임이 보인다": "f", "콥틱 제본\u0001평평하게 열리는 편이고 책등 바깥의 사슬이 보인다": "f", "프렌치 링크 스티치\u0001열린 책등에서 교차하는 실이 드러난다": "f", "롱스티치 제본\u0001접지 안쪽의 실과 표지 바깥의 긴 땀이 이어진다": "f", "테이프 지지 사철\u0001접지가 띠를 중심으로 움직이며": "f", "브라델 제본\u0001표지판과 책등판 사이의 경첩이 움직인다": "f", "도자도 제본\u0001책을 뒤집어 두 본문을 각각 연다": "f", "코일 제본\u0001평평하게 열리고 뒤로 접을 수 있다": "f", "콤 제본\u0001평평하게 펼칠 수 있으며 빗살을 벌려 내지를 교체한다": "f", "디스크 제본\u0001뒤로 접을 수 있고 낱장을 빼거나 다시 끼울 수 있다": "f", "클립 제본\u0001집게를 빼면 낱장을 교체할 수 있다": "f", "고무줄 제본\u0001중철처럼 가운데가 넓게 열린다": "f", "권자본\u0001두루마리를 풀어 길이 방향으로 읽는다": "f", "선풍엽\u0001겉장 안에서 접힌 본문이 연속해서 펼쳐진다": "f", "힌지 아코디언\u0001낱장 사이 연결부가 꺾이며 지그재그로 펼쳐진다": "f", "합지\u0001앞뒤 다른 인쇄": "r", "상합\u0001패키지 박스": "r", "배접\u0001표지 · 보드": "r", "싸바리\u0001양장 상자": "r", "풀칠\u0001접착 위치 기재": "o", "양면테이프\u0001봉투 · 접착 날개": "r", "핫멜트\u0001빠르게 굳음": "f", "창 부착\u0001윈도우 컷과 함께": "p", "가변 인쇄\u0001디지털 인쇄": "x", "브이컷 (V컷)\u0001기본 싸바리는 모서리가 살짝 둥글게 감김": "f", "브이컷 (V컷)\u0001각진 모서리를 원하면 가공에 '브이컷' 함께 표기": "o", "고주파 융착\u0001지퍼백 · 파우치": "r", "실리콘 몰딩\u0001색 수 · 경도 기재": "o", "아크릴 열 절곡\u0001스탠드 받침": "r", "CNC\u0001두꺼운 우드 · 아크릴": "r", "다이캐스팅\u0001입체 · 두께 자유": "f", "프레스\u0001철 · 황동 · 얇은 판": "r", "에칭\u0001가는 선 · 북마크": "r", "하드 에나멜\u0001광택 · 고급": "f", "소프트 에나멜\u0001에폭시 덮기 가능": "f", "소프트 에나멜 + 에폭시\u0001하드 에나멜보다 저렴하게 매끈한 느낌": "f", "소프트 에나멜 + 에폭시\u0001전체가 플라스틱처럼 반짝": "f", "도금\u0001도금 색 기재": "o", "헤어라인\u0001결 방향 기재": "o", "앤틱\u0001앤틱 색 기재": "o", "본봉\u0001땀 간격 기재": "o", "오버록\u0001안쪽 마감": "p", "삼봉\u0001티셔츠 밑단": "r", "바이어스\u0001테두리 색 기재": "o", "퀼팅\u0001패턴 · 간격 기재": "o", "공그르기\u0001인형 창구멍": "r", "솜 충전\u0001솜 양 · 무게 기재": "o", "입체 재단\u0001패턴 조각 수": "o", "컴퓨터 자수\u0001실 색 수 · 크기 기재": "o", "입체(퍼프) 자수\u0001모자 · 와펜": "r", "아플리케\u0001넓은 면을 자수 대신": "r", "와펜\u0001다리미 접착 · 봉제": "x", "타타미\u0001넓은 면 채우기": "r", "런닝\u0001외곽선 · 밑실": "r", "크로스\u0001픽셀 느낌": "f", "블랭킷\u0001펠트 테두리": "r"}, wk = [], wf = [], whay = JSON.stringify([desc.filter(function (q) { return q[0] !== '주의'; }), spec, com, mv]), wdup = function (tx) { var tk = (tx.match(/[가-힣A-Za-z]+|\d+(?:\.\d+)?/g) || []).filter(function (w) { return !/^(가능|함께|기재|있음|모두|따로|별도)$/.test(w); }); return tk.length > 0 && tk.every(function (w) { return whay.indexOf(w) >= 0; }); };
  desc = desc.map(function (q) { if (q[0] !== '주의') return q; var keep = []; [].concat(q[1]).forEach(function (t) { var c = W2[v + '\u0001' + n2(t)], tx = n2(t); if (!c) { keep.push(t); return; } if (wdup(tx)) return;
    if (c === 'o') wk.push(['발주 표기', tx]); else if (c === 'p') wk.push(['실무', tx]); else if (c === 'i') wk.push(['인쇄', tx]); else if (c === 'x') { var xl = /두께|\dT\b|μm/.test(tx) ? '두께' : /평량|\dg\b/.test(tx) ? '평량' : /유광|무광|광택|코팅/.test(tx) ? '표면' : /지름|크기|높이|길이|폭|×|cm|mm|호\b|재단/.test(tx) ? '크기' : /색/.test(tx) ? '색' : /소재|재질|PET|PS|PVC/.test(tx) ? '소재' : '종류', xe = spec.find(function (z) { return z[0] === xl; }); if (xe) xe[1] = [].concat(xe[1], tx); else spec.push([xl, tx]); } else if (c === 'r') mv.push(['추천', tx, 0, 's']); else if (c === 'f') wf.push(tx); });
    return keep.length ? ['주의', keep.length > 1 ? keep : keep[0]] : null; }).filter(Boolean);
  if (wf.length) { var fi = desc.findIndex(function (z) { return z[0] === '특징'; }); if (fi < 0) desc.splice(Math.min(1, desc.length), 0, ['특징', wf.length > 1 ? wf : wf[0]]); else desc[fi] = ['특징', [].concat(desc[fi][1], wf)]; }
  /* 12-22 21:00 실장님 '카드를 처음부터 끝까지 읽고 정리': 한 장씩 다시 쓴 정리본(BOOK.RW)이 있으면 칸을 통째로 그것으로 — 공통 작업 줄(OO류 공통)만 그대로 */
  var RW = (B.RW || {})[v + '|' + k] || (B.RW || {})[v];
  if (RW) { if (RW.n) com = []; var og = spec.filter(function (q) { return q[0] === '원판'; });
    desc = [['정의', RW.d]].concat(RW.f && RW.f.length ? [['특징', RW.f.length > 1 ? RW.f : RW.f[0]]] : []).concat(RW.w && RW.w.length ? [['주의', RW.w.length > 1 ? RW.w : RW.w[0]]] : []);
    spec = og.concat(RW.x || []); al = (RW.a || []).slice(); mv = (RW.u || []).map(function (t) { return ['추천', t, 0, 's']; });
    wk = [].concat((RW.p || []).map(function (t) { return Array.isArray(t) ? t : ['실무', t]; }), (RW.i || []).map(function (t) { return ['인쇄', t]; }), (RW.s || []).map(function (t) { return ['지정 방법', t]; }), (RW.o || []).map(function (t) { return ['발주 표기', t]; })); }
  /* 12-22 22:30 묶은 짧은 카드에만 있던 내용 · 짧은 이름 (B.MX[v|k]) */
  var MX = (B.MX || {})[v + '|' + k], sh = Object.keys((B.MERGE || {})[k] || {}).filter(function (z) { return B.MERGE[k][z] === v; }).map(function (z) { return z.split('|').pop(); }).filter(function (z, i, A) { return A.indexOf(z) === i; });
  if (sh.length) al.push(sh.join(' · '));
  if (MX) { var addD = function (lab, a) { if (!a || !a.length) return; var i = desc.findIndex(function (z) { return z[0] === lab; }); if (i < 0) { if (lab === '특징') desc.splice(Math.min(1, desc.length), 0, [lab, a.length > 1 ? a : a[0]]); else desc.push([lab, a.length > 1 ? a : a[0]]); } else desc[i] = [lab, [].concat(desc[i][1], a)]; };
    addD('특징', MX.f); addD('주의', MX.w); (MX.a || []).forEach(function (t) { al.push(t); }); spec = spec.concat(MX.x || []);
    (MX.u || []).forEach(function (t) { mv.push(['추천', t, 0, 's']); }); (MX.p || []).forEach(function (t) { wk.push(['실무', t]); }); (MX.i || []).forEach(function (t) { wk.push(['인쇄', t]); }); (MX.o || []).forEach(function (t) { wk.push(['발주 표기', t]); }); }
  if (al.length) desc = desc.map(function (q) { return q[0] === '정의' ? ['정의', q[1], q[2], al] : q; });
  var nest = function (lab, a) { if (!a.length) return null; if (a.length === 1 && (a[0][0] === lab)) return [lab, a[0][1], 1]; return [lab, { sub: a.map(function (q) { return [q[0] === lab ? '' : q[0], q[1]]; }) }]; };
  /* 12-22 22:11 실장님 '사용 온도는 규격이 아니라 특징 · 특징과 구분하려면 용어를 바꿔': 재질 성질 수치는 '물성' 칸(특징 다음), 말로 된 종류 · 색 · 분리배출은 특징, 공정 조건(성형 · 소성 온도 · 실링 · 코팅)은 실무. 규격 = 치수 · 두께 · 무게 · 원판 · 소재 같은 사양만 */
  var PROP = /^(사용 온도|녹는점|유리전이 온도|열팽창|견디는 온도 차|강도|경도|밀도|빛 투과율|가열 수축|성분|금 함량|면 · 린넨)$/, PTX = /^(종류|색|분리배출|등급|키링용 색)$/, PRC = /^(성형 온도|소성 온도|굽는 온도|실링|코팅)$/, pp = [], pf = [];
  spec = spec.filter(function (q) { if (PROP.test(q[0])) { pp.push(q); return false; } if (PTX.test(q[0])) { pf.push(q[0] + ': ' + [].concat(q[1]).join(' · ')); return false; } if (PRC.test(q[0])) { wk.push([q[0], q[1]]); return false; } if (q[0] === '최소 수량') { wk.push(['발주 표기', '최소 수량: ' + [].concat(q[1]).join(' · ')]); return false; } return true; });
  var fIdx = function () { return desc.findIndex(function (z) { return z[0] === '특징'; }); };
  if (pf.length) { var pi = fIdx(); if (pi < 0) desc.splice(Math.min(1, desc.length), 0, ['특징', pf.length > 1 ? pf : pf[0]]); else desc[pi] = ['특징', [].concat(desc[pi][1], pf)]; }
  if (pp.length) { var mq = ['물성', { sub: pp.map(function (q) { return [q[0], q[1]]; }) }], fi2 = fIdx(); desc.splice(fi2 < 0 ? Math.min(1, desc.length) : fi2 + 1, 0, mq); }
  var gq = nest('규격', spec); spec = [];
  if (gq) { var gi = desc.findIndex(function (q) { return q[0] === '주의'; }); if (gi < 0) gi = desc.length; desc.splice(gi, 0, gq); }
  var CK = { '추천': '추천', '실무': '실무', '자주 쓰는 두께': '실무', '자주 쓰는 원단': '실무', '인쇄': '인쇄', '지정 방법': '지정 방법', '색 지정': '지정 방법', '발주 표기': '발주 표기', '표기': '발주 표기' }, CO = ['추천', '실무', '인쇄', '지정 방법', '발주 표기'], SH = { '지정 방법': '지정', '발주 표기': '발주' };
  var cn = com.length, ct = com.map(function (q) { return [].concat(q[1]).join(' | '); }).join(' | ');
  com = com.concat(wk);
  mv = mv.map(function (q) { if (q[3] === 's') return [q[0], q[1]]; var p = dotSplit([].concat(q[1]).join(' · ')).filter(function (t) { t = t.trim(); return t && ct.indexOf(t) < 0; }); return p.length ? [q[0], p.join(' · ')] : null; }).filter(Boolean);
  var bk = {}; CO.forEach(function (c) { bk[c] = []; });
  mv.forEach(function (q) { bk['추천'].push([q[0] === '추천' ? '추천' : q[0], q[1]]); });
  com.forEach(function (q) { var c = CK[q[0].replace(/ 기준$/, '')] || '실무'; bk[c].push([q[0] === c || q[0] === '표기' ? c : q[0], q[1]]); });
  com = CO.map(function (c) { var r = nest(c, bk[c]); if (r && SH[c]) r[0] = SH[c]; return r; }).filter(Boolean);  /* 12-22 20:34 실장님: 단추 글자 2자 */
  var srcL = FL && FL.s ? '<p class="m-src">찾아 채운 내용 출처 ' + FL.s.map(function (u) { return '<a href="' + esc(u[1]) + '" target="_blank" rel="noopener">' + esc(u[0]) + '</a>'; }).join(' · ') + '</p>' : '';
  body = (desc.length ? sec('설명', tbl(desc) + srcL + picNote(v, k)) : picNote(v, k));   /* 12-23 실장님: 상세 창엔 그림 빼기(카드에만), 출처 종류만 한 줄 */
  if (com.length) body += sec('작업' + (cn ? '<em>(' + esc((BY[k] || [0, ''])[1]) + '류 공통)</em>' : ''), tbl(com, 1));
  var sw = ((MD.GL_SW || {})[v] || []), grp = [], cur0 = null;
  sw.forEach(function (c) { if (/^§/.test(c[0])) { cur0 = { t: c[0].replace(/^§\s*/, ''), c: [] }; grp.push(cur0); return; } if (!cur0) { cur0 = { t: '', c: [] }; grp.push(cur0); } cur0.c.push({ n: v + ' ' + c[0], ch: '<i class="chip" style="background:' + esc(c[1]) + '"></i>', nm: c[0], ds: c[2] }); });
  sets.forEach(function (q) { var d = window.SWT[q[0]]; d.g.filter(function (g) { return !q[1] || q[1].indexOf(g[0]) >= 0; }).forEach(function (g) { grp.push({ t: g[0], c: g[2].map(function (c) { return { n: d.t + ' ' + c[0], ch: chip(c), nm: c[0], ds: c[2] }; }) }); }); });
  if (grp.length) { var one = grp.length === 1, h = '';
    grp.forEach(function (g) { h += (g.t && !one ? '<div class="m-gt">' + esc(g.t) + '</div>' : '') + '<div class="m-sw">' + g.c.map(function (c) { return '<button type="button" data-n="' + esc(c.n) + '"><span class="m-chip">' + c.ch + '</span><b>' + esc(c.nm) + '</b></button>'; }).join('') + '</div>'; });
    body += sec('스와치<em>' + grp.reduce(function (a, g) { return a + g.c.length; }, 0) + '색</em>' + (links(v).chart.length ? '<a class="m-chart" href="' + esc(links(v).chart[0][0]) + '" target="_blank" rel="noopener" title="' + esc(links(v).chart[0][1]) + '">실물 스와치 보기<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>' : '<span class="m-chart off" title="공식 실물 색표 미확보 · 업체 실물 견본 확인 필요">실물 스와치 보기<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></span>'), h); }
  swModal(v, '', k, body); }
function swKeys(k) { return (B.SW && B.SW[k] && window.SWT) ? B.SW[k].filter(function (sk) { return window.SWT[sk] && !window.SWT[sk].un; }) : []; }
function chip(x) {
  var bg = x[1], kk = x[3] || '';
  if (kk === 'stripe') return '<i class="chip stripe" style="--a:' + x[4] + ';--b:' + x[5] + '"></i>';
  if (bg === 'clear') return '<i class="chip clear"></i>';
  if (kk === 'ball') return '<i class="chip" style="background:radial-gradient(circle at 35% 35%, rgba(255,255,255,.6) 0 2px, rgba(0,0,0,.18) 6px, transparent 7.5px) 0 0/16px 16px, ' + bg + '"></i>';
  return '<i class="chip" style="background:' + bg + '"></i>';
}
function markMore() {
  document.querySelectorAll('.tb > div.f').forEach(function (f) {
    var c = f.previousElementSibling, b = c.previousElementSibling, a = b.previousElementSibling, over = f.dataset.full === '1';
    [a, b.firstChild, c.firstChild].forEach(function (x) { if (x.scrollWidth > x.clientWidth + 1) over = true; });
    if (window.innerWidth < 760) over = f.dataset.full === '1';   /* 모바일은 줄바꿈으로 다 보이므로 더 긴 설명이 있을 때만 */
    [a, b, c].forEach(function (x) { x.classList.toggle('mo', over); if (over) x.dataset.mo = '1'; else delete x.dataset.mo; });
  });
}
window.addEventListener('resize', function () { clearTimeout(markMore._t); markMore._t = setTimeout(markMore, 150); });
var cur = '';
function go(k, quiet) {
  /* 12-22 23:07 구획과 항목 키가 같을 때(금속 소재 metal ↔ 메탈 metal) '@키' = 구획 */
  var fs = k && k.charAt(0) === '@'; if (fs) k = k.slice(1);
  if (B.ALIAS && B.ALIAS[k]) k = B.ALIAS[k];
  if (!BY[k] && !ST[k]) k = 'all';
  if (LAY === 'card') { try { swClose(); } catch (e) {} var cs = (fs || !BY[k]) && ST[k] ? ST[k] : STOF[k] || ST[k], ik = BY[k] && !fs ? k : ''; spy.s = cs; spy.k = ''; spy.want = '';
    placeS(1); document.getElementById('app').innerHTML = cs ? cardView(cs, ik) : STAGES.map(stageSec).join(''); markMore(); window.scrollTo(0, 0); spy(); placeS();
    cur = ik || !cs ? k : '@' + k; try { history.replaceState(null, '', '#' + cur); } catch (e) {}
    if (!quiet) try { if (window.parent !== window && window.parent.plyshSync) window.parent.plyshSync(B.file, cur); } catch (e) {}
    /* 12-22 23:05 실장님 '아크릴 밑에 하위메뉴': 왼쪽 메뉴 항목 밑에 그 항목의 내용 구분(종류 · 가공 방식 · 작업 용어)을 알려 줌 */
    try { if (window.parent !== window && window.parent.plyshSubs) window.parent.plyshSubs(B.file, cur, ik ? kinds(k) : []); } catch (e) {}
    return; }
  spy.want = BY[k] ? k : '';
  var s = ST[k] || STOF[k], tgt = BY[k] ? k : (s ? s[3][0] : '');
  if (s && document.querySelector('#i-' + tgt) && spy.s === s) { var el = document.getElementById('i-' + tgt); if (ST[k]) window.scrollTo(0, 0); else el.scrollIntoView({ block: 'start' }); spy.k = ''; spy(); }
  else {
    spy.s = s; spy.k = '';
    placeS(1);
    document.getElementById('app').innerHTML = s ? stageView(s) : STAGES.map(stageSec).join('');
    markMore(); window.scrollTo(0, 0);
    if (s && BY[k] && k !== s[3][0]) { var e2 = document.getElementById('i-' + k); if (e2) e2.scrollIntoView({ block: 'start' }); }
    spy();
  }
  placeS();
  cur = s ? (spy.k || tgt) : 'all'; try { history.replaceState(null, '', '#' + cur); } catch (e) {}
  /* 왼쪽 메뉴: 상세를 열면 그 항목을 켬 */
  if (!quiet) try { if (window.parent !== window && window.parent.plyshSync) window.parent.plyshSync(B.file, s ? (spy.k || tgt) : 'all'); } catch (e) {}
}
/* 2026-12-22 실장님 2차: 카드형에서는 검색창을 오른쪽 사이드바 맨 위로 (PC) */
function placeS(top) { if (LAY !== 'card') return; var q = document.getElementById('sq'), fo = document.activeElement === q; top = top || (SQ.q || SQ.ph || SQ.sw || SQ.no); var sb = document.getElementById('sbar'), rn = document.querySelector('.rw .rn'), app = document.getElementById('app'), rs = document.getElementById('sres');
  if (sb && rn && !top && window.innerWidth >= 760) { if (sb.parentNode !== rn) rn.insertBefore(sb, rn.firstChild); }
  else if (sb && sb.nextElementSibling !== rs) app.parentNode.insertBefore(sb, rs);
  if (fo && document.activeElement !== q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) {} } }
window.addEventListener('resize', function () { clearTimeout(placeS._t); placeS._t = setTimeout(placeS, 150); });
/* 12-22 23:11 실장님: 왼쪽 메뉴 아크릴 밑 = 아크릴 '종류'(구조도 잎 순서, 없으면 종류 박스 카드). 누르면 그 카드 상세 */
function kinds(k) { var o = [], seen = {}, T = (B.TREE || {})[k];
  var add = function (n, kk) { if ((kk || k) !== k || n.charAt(0) === '~' || seen[n]) return; seen[n] = 1; o.push(['cd:' + n, n]); };
  var walk = function (a) { a.forEach(function (n) { if (typeof n === 'string') { var q = n.split('|'); add(q[0], q[1]); } else walk(n[1]); }); };
  if (T) walk(T); else boxes(k).filter(function (z) { return z.q === 'k'; }).forEach(function (z) { z.g.forEach(function (y) { y.g[1].forEach(function (r) { if (!((B.CD || {})[r[0]] || {}).hide && !mto(k, r[0], y.g[0])) add(r[0]); }); }); });
  return o; }
window.plyshTo = function (id) { if (id.indexOf('cd:') === 0) { cdModal(id.slice(3), cur.charAt(0) === '@' ? '' : cur); return; } var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
window.plyshGo = function (k) { spy.want = BY[k] ? k : ''; spy.k = ''; go(k, true); pendingGo(); };
['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { spy.want = ''; }, { passive: true }); });
document.addEventListener('click', function (e) {
  var xl = e.target.closest('a[target="_blank"]'); if (xl && window.parent !== window) { try { if (window.parent.plyshLink) { e.preventDefault(); window.parent.plyshLink(xl.href, xl.title || xl.textContent); return; } } catch (er) {} }
  var t = e.target.closest('[data-go]'); if (t) { go(t.dataset.go); return; }
  var sb = e.target.closest('[data-sbk]'); if (sb) { SQ.bk = sb.dataset.sbk; document.querySelectorAll('[data-sbk]').forEach(function (b) { b.classList.toggle('on', b === sb); }); if (SQ.q || SQ.ph || SQ.sw || SQ.no) sRun(); return; }
  var sg = e.target.closest('[data-stg]'); if (sg) { var kq = sg.dataset.stg; SQ[kq] = SQ[kq] ? 0 : 1; sg.classList.toggle('on', !!SQ[kq]); sRun(); return; }
  var xp = e.target.closest('[data-xp]'); if (xp) { var xq = xp.dataset.xp.split('|'); sLoad(function () { hitGo(xq[0], xq[1], ''); }); return; }
  var ht = e.target.closest('[data-hit]'); if (ht) { var hp = ht.dataset.hit.split('|'); hitGo(hp[0], hp[1], hp.slice(2).join('|')); return; }
  var cp = e.target.closest('[data-n]'); if (cp) { try { navigator.clipboard.writeText(cp.dataset.n); } catch (er) {} var o = document.getElementById('toast'); if (!o) { o = document.createElement('div'); o.id = 'toast'; o.className = 'toast'; document.body.appendChild(o); } o.textContent = cp.dataset.n + ' 복사했어요'; o.classList.add('on'); clearTimeout(o._t); o._t = setTimeout(function () { o.classList.remove('on'); }, 1400); return; }
  var pkb = e.target.closest('[data-pk]'); if (pkb) { var pq = pkb.dataset.pk; try { window.parent.plyshOpenTool(pq === 'opp' ? 'opp' : 'pack', pq); } catch (er) { location.href = '../' + (pq === 'opp' ? 'opp' : 'pack') + '/'; } return; }
  var rf = e.target.closest('[data-ref]'); if (rf) { try { window.parent.plyshOpenTool(rf.dataset.ref); } catch (er) {} return; }
  var sh = e.target.closest('[data-sw]'); if (sh) { swOpen(sh.parentNode, sh.parentNode.querySelector('.swc').hidden); return; }
  var to = e.target.closest('[data-to]'); if (to) { var el = document.getElementById(to.dataset.to); if (el) { if (el.classList.contains('swb')) swOpen(el, true); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
  var sx = e.target.closest('[data-swx]'); if (sx) { swClose(); return; }
  var cpb = e.target.closest('[data-cmp]'); if (cpb) { cmpModal(cpb.dataset.cmp); return; }
  var cdb = e.target.closest('[data-cd]'); if (cdb) { cdModal(cdb.dataset.cd, cdb.dataset.cdk); return; }
  var sm = e.target.closest('[data-swm]'); if (sm) { var it = sm.closest('.ih'); swModal(sm.dataset.swm, '', it ? it.id.slice(2) : ''); return; }
  var ss = e.target.closest('[data-sws]'); if (ss) { swModal('', ss.dataset.sws, ss.dataset.swk); return; }
  var sp = e.target.closest('[data-swp]'); if (sp) { var pn = document.getElementById(sp.dataset.swp); if (pn) { pn.hidden = !pn.hidden; sp.classList.toggle('on', !pn.hidden); } return; }
  var m = e.target.closest('[data-mo]'); if (m) { var f = m; while (f && !(f.classList && f.classList.contains('f'))) f = f.nextElementSibling; if (f) { if (f.dataset.m && !f.dataset.done) { f.insertAdjacentHTML('beforeend', lkBar(f.dataset.m) + (hasMedia(f.dataset.m) ? mediaHtml(f.dataset.m, 'nosw') : '')); f.dataset.done = '1'; } f.hidden = !f.hidden; var on = !f.hidden, a = m.classList.contains('a') ? m : m.classList.contains('b') ? m.previousElementSibling : m.previousElementSibling.previousElementSibling; [a, a.nextElementSibling, a.nextElementSibling.nextElementSibling].forEach(function (x) { x.classList.toggle('op', on); }); } }
});
window.addEventListener('hashchange', function () { var k = location.hash.slice(1); if (k && k !== cur) go(k, true); });
sbar();
go((location.hash || '').slice(1) || 'all', true);
pendingGo(); window.addEventListener('focus', pendingGo);
})();
