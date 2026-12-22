/* 2026-12-22 자료 메뉴 공통 화면 (가공 · 제품 소재 · 부자재 · 포장재)
   첫 화면 = 구획마다 6칸 카드(그림 + 이름 + 한 줄), 구획을 누르면 그 구획 첫 항목 상세,
   상세 = 같은 구획 밑줄 탭 + 한 줄 표(종류 · 특징 · 주의) + 쓰는 소재 · 아이템. 데이터는 각 폴더 data.js 의 BOOK */
(function () {
var B = window.BOOK, P = B.P, STAGES = B.STAGES;
var BY = {}, ST = {}, STOF = {};
P.forEach(function (x) { BY[x[0]] = x; });
STAGES.forEach(function (s) { ST[s[0]] = s; s[3].forEach(function (k) { STOF[k] = s; }); });
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
function card(k) { var x = BY[k]; return '<button type="button" class="pc" data-go="' + k + '"><span class="pi">' + ic(x[3]) + '</span><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></button>'; }
function stageSec(s) { return '<section class="sec"><div class="sh"><b>' + esc(s[1]) + '</b><span>' + esc(s[2]) + '</span></div><div class="gr">' + s[3].map(card).join('') + '</div></section>'; }
function detail(k) {
  var x = BY[k], s = STOF[k];
  /* 2026-12-22 실장님: 위 경로 줄 · 밑줄 탭은 없애고, 같은 구획 항목 · 이 화면 색인은 오른쪽 네비게이션으로 */
  var h = '<section class="sec">' +
    '<div class="hd"><span class="pi">' + ic(x[3]) + '</span><div><h1>' + esc(x[1]) + '</h1><p>' + esc(x[4]) + '</p></div></div>' +
    '<div class="tb th"><div>종류</div><div>특징</div><div>주의 · 기재</div></div>' +
    x[5].map(function (g, gi) { return '<div class="tb" id="g' + gi + '"><div class="tg">' + esc(g[0]) + '</div>' + g[1].map(function (r) { var full = r[3] && r[3].replace(/\.$/, '') !== r[1] ? r[3] : '';
      /* 칸이 넘치면 한 줄로 줄이고, 누르면 아래에 전체 설명 · 주의를 펼침 (넘치는지는 그린 뒤 markMore 가 잼) */
      return '<div class="a" title="' + esc(r[0]) + '">' + esc(r[0]) + '</div><div class="b" title="' + esc(full || r[1]) + '"><span class="bt">' + esc(r[1]) + '</span><i class="cv"></i></div><div class="c" title="' + esc(r[2] || '') + '"><span class="bt">' + esc(r[2] || '-') + '</span></div>' +
        '<div class="f" hidden' + (full ? ' data-full="1"' : '') + '><b>' + esc(r[0]) + '</b>' + esc(full || r[1]) + (r[2] ? '<em>' + esc(r[2]) + '</em>' : '') + '</div>'; }).join('') + '</div>'; }).join('') + '</section>';
  /* 2026-12-22 실장님: 처음 약속대로 실제 색 견본(군번줄 · 자수실 · 지퍼 등)을 상세 안에서 바로 */
  var sw = swKeys(k);
  sw.forEach(function (sk, si) { var d = window.SWT[sk];
    h += '<section class="sec" id="sw' + si + '"><div class="st">견본 · ' + esc(d.t) + '</div><p class="sd">' + esc(d.d) + '</p><div class="spec">' + d.spec.map(function (q) { return '<span><b>' + esc(q[0]) + '</b>' + esc(q[1]) + '</span>'; }).join('') + '</div>' +
      d.g.map(function (g) { return '<div class="gt">' + esc(g[0]) + (g[1] ? '<em>' + esc(g[1]) + '</em>' : '') + '</div><div class="sw">' + g[2].map(function (c) { return '<button type="button" data-n="' + esc(d.t + ' ' + c[0]) + '">' + chip(c) + '<span class="nm">' + esc(c[0]) + '</span>' + (c[2] ? '<span class="ds">' + esc(c[2]) + '</span>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
      '<p class="nt">화면 색은 참고용이에요. 발주는 업체 실물 견본(색 번호)으로 확정하세요. 색을 누르면 이름이 복사돼요.</p></section>'; });
  if (x[6] && x[6].length) h += '<section class="sec" id="gu"><div class="st">' + esc(B.uses) + '</div><div class="it">' + x[6].map(function (i) { return '<div><b>' + esc(i[0]) + '</b><span>' + esc(i[1]) + '</span></div>'; }).join('') + '</div></section>';
  var nav = '<nav class="rn"><div class="rt">' + esc(s[1]) + '</div>' + s[3].map(function (n) {
    var on = n === k, y = BY[n];
    return '<button type="button" class="r1' + (on ? ' on' : '') + '" data-go="' + n + '">' + esc(y[1]) + '</button>' +
      (on ? '<div class="r2">' + y[5].map(function (g, gi) { return '<button type="button" data-to="g' + gi + '">' + esc(g[0]) + '</button>'; }).join('') + swKeys(n).map(function (sk, si) { return '<button type="button" data-to="sw' + si + '">견본 · ' + esc(window.SWT[sk].t) + '</button>'; }).join('') + (y[6] && y[6].length ? '<button type="button" data-to="gu">' + (B.navUses || '쓰는 아이템') + '</button>' : '') + '</div>' : '');
  }).join('') + '</nav>';
  return '<div class="dl"><div class="dm">' + h + '</div>' + nav + '</div>';
}
function swKeys(k) { return (B.SW && B.SW[k] && window.SWT) ? B.SW[k].filter(function (sk) { return window.SWT[sk]; }) : []; }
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
  if (!BY[k] && !ST[k]) k = 'all';
  /* 2026-12-22 실장님: 구획(찍기 등)을 누르면 카드 목록 말고 그 구획 첫 항목 상세가 기본 */
  if (ST[k]) k = ST[k][3][0];
  cur = k; try { history.replaceState(null, '', '#' + k); } catch (e) {}
  document.getElementById('app').innerHTML = BY[k] ? detail(k) : STAGES.map(stageSec).join('');
  markMore(); window.scrollTo(0, 0);
  /* 왼쪽 메뉴는 구획만: 상세를 열면 그 구획을 켬 */
  if (!quiet) try { if (window.parent !== window && window.parent.plyshSync) window.parent.plyshSync(B.file, BY[k] ? STOF[k][0] : 'all'); } catch (e) {}
}
window.plyshGo = function (k) { go(k, true); };
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-go]'); if (t) { go(t.dataset.go); return; }
  var cp = e.target.closest('[data-n]'); if (cp) { try { navigator.clipboard.writeText(cp.dataset.n); } catch (er) {} var o = document.getElementById('toast'); if (!o) { o = document.createElement('div'); o.id = 'toast'; o.className = 'toast'; document.body.appendChild(o); } o.textContent = cp.dataset.n + ' 복사했어요'; o.classList.add('on'); clearTimeout(o._t); o._t = setTimeout(function () { o.classList.remove('on'); }, 1400); return; }
  var to = e.target.closest('[data-to]'); if (to) { var el = document.getElementById(to.dataset.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  var m = e.target.closest('[data-mo]'); if (m) { var f = m; while (f && !(f.classList && f.classList.contains('f'))) f = f.nextElementSibling; if (f) { f.hidden = !f.hidden; var on = !f.hidden, a = m.classList.contains('a') ? m : m.classList.contains('b') ? m.previousElementSibling : m.previousElementSibling.previousElementSibling; [a, a.nextElementSibling, a.nextElementSibling.nextElementSibling].forEach(function (x) { x.classList.toggle('op', on); }); } }
});
window.addEventListener('hashchange', function () { var k = location.hash.slice(1); if (k && k !== cur) go(k, true); });
go((location.hash || '').slice(1) || 'all', true);
})();
