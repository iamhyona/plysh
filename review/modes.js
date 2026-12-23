/* PLYSH 검수기 종류별 동작 (2026-12-23)
   통합 = 전부 / 문자 = 글자만 / 인쇄 = 파일의 인쇄 문제만 / 이미지 = 사진 · 얼굴 · 해상도만
   결과 화면 · 체크리스트 · 결과지 · 기록이 모두 같은 기준을 쓰도록 여기 한 곳에서 정한다. */
(function () {
'use strict';
var BC = 'bcfail bcok bcload isbnsum isbnbar bcsize bcink markink markok fscsize bcbwr bcquiet bctrunc'.split(' ');   // 글자 묶음에 있지만 인쇄 파일 문제
var IMGC = 'lowppi rgbimg imgread safeface gutterface gutteradv bleedbox imgsize photobox photoboxpos grayimg grayimgcast memorder'.split(' ');   // 다른 묶음에 있지만 이미지 문제
var NOPASTE = 'nocopy copyyear copyok pagenum toc toc2 tocorder notext nouni'.split(' ');   // 붙여 넣은 글자엔 해당 없는 항목
var has = function (L, c) { return L.indexOf(c) > -1; };
var M = {
  '': { t: '통합 검수', face: 1, text: 1, code: 1, photo: 1, rule: 1, ok: function () { return true; } },
  text: { t: '문자 검수', text: 1,
    drop: ['글자를 검수할 파일을 여기에 끌어다 놓기', 'PDF · AI · TXT. 글자를 깨기 전 파일로 넣어 주세요.'],
    ok: function (x) { return (x.cat === 'text' || x.cat === 'cal') && !has(BC, x.code); } },
  print: { t: '인쇄 파일 검수', code: 1, photo: 0, rule: 0,
    set: ['ppi', 'bleed', 'safe', 'minText', 'smallText', 'small4c', 'tacWarn', 'tacErr', 'hair', 'thin4c', 'blackArea', 'whiteText', 'glue', 'gutterSaddle'],
    drop: ['인쇄소에 넘길 파일을 여기에 끌어다 놓기', 'PDF · AI · JPG · PNG. 여러 개를 한 번에 넣어도 돼요.'],
    ok: function (x) { return x.cat === 'print' && !/^(safeface)$/.test(x.code) || x.cat === 'img' || x.cat === 'bind' && !/^(gutterface|gutteradv)$/.test(x.code) || has(BC, x.code) || /^box/.test(x.code); } },
  img: { t: '이미지 파일 검수', face: 1, photo: 1, rule: 1, set: ['ppi', 'bleed', 'safe', 'glue', 'gutterSaddle'],
    drop: ['사진이나 이미지를 여기에 끌어다 놓기', 'JPG · PNG · PDF. 같은 품목 사진은 한 번에 넣으면 서로 비교해요.'],
    ok: function (x) { return x.cat === 'img' || x.cat === 'photo' || x.cat === 'face' || has(IMGC, x.code); } }
};
var cur = '';
window.RVM = {
  M: M, get cur() { return cur; }, set: function (m) { cur = M[m] ? m : ''; document.documentElement.setAttribute('data-rvm', cur || 'all'); },
  // 좁은 검수로 돌린 결과는 그 범위로만, 통합 결과는 지금 메뉴 범위로 보여 줌
  eff: function (r) { return r && r.mode || cur; }, of: function (r) { return M[this.eff(r)] || M['']; },
  apply: function (r) { if (!r || !r.issues) return r; var m = this.of(r); r.issues.forEach(function (x) { if (x._h0 === undefined) x._h0 = !!x.hidden; x.modeOut = !m.ok(x) || !!r.paste && has(NOPASTE, x.code); x.hidden = x._h0 || x.modeOut; }); return r; },
  okCode: function (r, c) { return !(r && r.paste && has(NOPASTE, c)); }
};
window.RVM.set('');
})();
