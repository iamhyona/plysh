/* PLYSH MD 작업지시서 검수 보탬 (2026-12-23)
   1) 팀 표기 규칙 : 문자 검수와 같은 규칙(팀 시트 · 아티스트 기본 정보)을 읽어 이름 표기를 대조
   2) 사진 읽기    : 사진 · 스캔 · 글자를 깬 파일을 이 기기 안에서 글자로 바꿈 (사진은 밖으로 나가지 않음) */
(function (root) {
'use strict';
function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

/* ── 표기 규칙 대조 (순수 함수) ── rules = { members:[{forms,wrong}], terms:[…] } → [{ kind, form, got, lines:[줄], quote }] */
var SEP = /[\s\-·.'’_]/, HAN = /[가-힣]/, LAT = /[A-Za-z]/;
function key(x) { return x.toLowerCase().replace(/[\s\-·.'’_]/g, ''); }
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  var d = [], i, j; for (i = 0; i <= a.length; i++) d[i] = [i]; for (j = 1; j <= b.length; j++) d[0][j] = j;
  for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function ruleCheck(text, rules) {
  var all = (rules.members || []).concat(rules.terms || []), out = [], by = {}, okForms = [];
  all.forEach(function (r) { r.forms.forEach(function (f) { okForms.push(f); }); });
  var okKeys = {}; okForms.forEach(function (f) { okKeys[key(f)] = 1; });
  function add(kind, form, got, n, line) { var k = kind + '|' + form + '|' + got; if (!by[k]) { by[k] = { kind: kind, form: form, got: got, lines: [], quote: line.trim().slice(0, 60) }; out.push(by[k]); } if (by[k].lines.indexOf(n) < 0) by[k].lines.push(n); }
  String(text || '').replace(/\r/g, '').split('\n').forEach(function (l, li) {
    if (!l.trim()) return;
    var n = li + 1, low = l.toLowerCase(), good = [], used = [];
    function hitIn(L, a, b) { return L.some(function (g) { return g[0] <= a && g[1] >= b; }); }
    function edge(a, b, lat) { return !lat || !LAT.test(l.charAt(a - 1)) && !LAT.test(l.charAt(b)); }
    okForms.forEach(function (f) { for (var i = l.indexOf(f); i > -1; i = l.indexOf(f, i + 1)) if (edge(i, i + f.length, LAT.test(f))) good.push([i, i + f.length]); });
    var nk = '', map = []; for (var c = 0; c < l.length; c++) if (!SEP.test(l.charAt(c))) { nk += low.charAt(c); map.push(c); }
    all.forEach(function (r) {
      // 1) 적어 둔 틀린 표기
      r.wrong.forEach(function (w) { var lat = LAT.test(w), lw = w.toLowerCase(); for (var i = low.indexOf(lw); i > -1; i = low.indexOf(lw, i + 1)) { var e = i + w.length, got = l.slice(i, e); if (!lat && got !== w || !edge(i, e, lat) || r.forms.indexOf(got) > -1 || hitIn(good, i, e) || hitIn(used, i, e)) continue; used.push([i, e]); add('rule', r.forms[0], got, n, l); } });
      // 2) 대소문자 · 띄어쓰기 · 하이픈
      r.forms.forEach(function (f) {
        var k = key(f), lat = LAT.test(f) && !HAN.test(f); if (k.length < (lat ? 3 : 2)) return;
        for (var at = nk.indexOf(k); at > -1; at = nk.indexOf(k, at + 1)) {
          var a = map[at], b = map[at + k.length - 1] + 1, raw = l.slice(a, b);
          if (raw === f || !edge(a, b, lat) || r.forms.indexOf(raw) > -1 || hitIn(good, a, b) || hitIn(used, a, b)) continue;
          if (!lat && /\s/.test(raw) && k.length < 4) continue;   // '하 린' 처럼 짧은 한글은 낱말이 우연히 이어진 것일 수 있음
          used.push([a, b]); add(raw.toLowerCase() === f.toLowerCase() ? 'case' : 'sep', f, raw, n, l);
        }
      });
    });
    // 3) 영문 이름 한두 글자 오타
    all.forEach(function (r) { r.forms.forEach(function (f) {
      var k = key(f); if (HAN.test(f) || !/^[a-z]/.test(k) || k.length < 5) return;
      var ws = [], re = /[A-Za-z][A-Za-z\-·.'’]*/g, m; while ((m = re.exec(l))) ws.push([m.index, m.index + m[0].length]);
      var nW = f.split(/\s+/).length;
      for (var w = 0; w + nW <= ws.length; w++) {
        var a = ws[w][0], b = ws[w + nW - 1][1], raw = l.slice(a, b).replace(/[\-·.'’]+$/, ''), k2 = key(raw); b = a + raw.length;
        if (k2.length < 5 || okKeys[k2] || k2[0] !== k[0] || hitIn(good, a, b) || hitIn(used, a, b)) continue;
        if (nW > 1 && /[^A-Za-z\-·.'’\s]/.test(raw)) continue;
        var ds = lev(k2, k); if (ds < 1 || ds > (k.length >= 9 ? 2 : 1)) continue;
        if (root.PLYSH_ENW && raw.split(/\s+/).every(function (x) { return root.PLYSH_ENW.has(x.toLowerCase()); })) continue;
        used.push([a, b]); add('typo', f, raw, n, l);
      }
    }); });
  });
  return out;
}

/* ── 팀 규칙 · 아티스트 불러오기 (문자 검수와 같은 곳) ── */
var RULES = { '공통': '' }, INFO = {}, NAMES = [], RKEY = 'rv:rules2';
try { var c0 = JSON.parse(root.localStorage.getItem(RKEY) || 'null'); if (c0) RULES = c0; } catch (e) {}
function nm(a) { a = String(a || '').trim(); if (a && a !== '공통' && a.length <= 30 && NAMES.indexOf(a) < 0) NAMES.push(a); }
function api() { try { var P = root.parent; if (P && P !== root && typeof P.call === 'function' && P.S && P.S.pin) return { call: P.call, pin: P.S.pin }; } catch (e) {} return null; }
function load() {   // → '' 정상 · 글 = 못 읽은 까닭
  Object.keys(RULES).forEach(nm);
  if (!root.PLYSH_ENW) fetch(CDN + 'an-array-of-english-words@2.0.0/index.json').then(function (x) { return x.json(); }).then(function (a) { if (!root.PLYSH_ENW) root.PLYSH_ENW = new Set(a); }).catch(function () {});
  var A = api(); if (!A) return Promise.resolve('PLYSH 밖에서 열어서 이 기기에 남은 규칙만 써요');
  var bad = '';
  return Promise.all([
    A.call('appRvRules', A.pin).then(function (o) {
      var by = {}; (o && o.rows || []).forEach(function (r) { var a = r.length >= 4 ? String(r[0] || '').trim() || '공통' : '공통'; (by[a] = by[a] || []).push(r.length >= 4 ? r.slice(1) : r); });
      Object.keys(by).forEach(function (a) { RULES[a] = root.RV2.rowsToRules(by[a]); nm(a); });
    }).catch(function () { bad = '팀 시트를 불러오지 못해서 이 기기에 남은 규칙만 써요'; }),
    A.call('appArtistInfo', A.pin).then(function (o) {
      (o && o.info || []).forEach(function (r) {
        var e = { name: String(r[0]).trim(), terms: uniq([r[3], r[6], r[2], r[5]].map(function (v) { return String(v || '').replace(/[\/=,]/g, ' ').trim(); }).filter(function (v) { return v.length >= 2; })), alias: [], mem: [] };
        e.alias = uniq([e.name, String(r[2] || '').trim(), String(r[3] || '').trim()].concat(String(r[1] || '').split(/[,，]/).map(function (x) { return x.trim(); })).filter(Boolean)); INFO[key(e.name)] = e; nm(e.name);
      });
      (o && o.members || []).forEach(function (r) { var k = key(String(r[0] || '')), e = INFO[k] || Object.keys(INFO).map(function (x) { return INFO[x]; }).filter(function (x) { return x.alias.some(function (y) { return key(y) === k; }); })[0]; if (e) e.mem.push([String(r[1] || '').trim(), String(r[2] || '').trim()].filter(Boolean)); });
    }).catch(function () {})
  ]).then(function () { return bad; });
}
function infoOf(a) { var k = key(a || ''); if (!k) return null; return INFO[k] || Object.keys(INFO).map(function (x) { return INFO[x]; }).filter(function (e) { return e.alias.some(function (y) { return key(y) === k; }); })[0] || null; }
function rulesOf(artist) {
  var P = root.RV2.parseRules, a = P(RULES['공통'] || ''), b = P(artist && RULES[artist] || ''), e = infoOf(artist), o = { members: a.members.concat(b.members), terms: a.terms.concat(b.terms) };
  if (e) {
    var have = {}; o.members.concat(o.terms).forEach(function (r) { r.forms.concat(r.wrong).forEach(function (f) { have[f] = 1; }); });
    e.terms.forEach(function (t) { if (!have[t]) o.terms.push({ forms: [t], wrong: [], name: t }); });
    if (!b.members.length && e.mem.length > 1) e.mem.forEach(function (m) { o.members.push({ forms: m, wrong: [], name: m[0] }); });
  }
  return o;
}
function findArtist(text) {   // 글 · 파일 이름에 나온 아티스트
  var best = '', bl = 0;
  NAMES.forEach(function (a) { var e = infoOf(a); uniq([a].concat(e ? e.alias : [])).forEach(function (x) { if (x.length < 2 || x.length <= bl) return; var i = String(text).toLowerCase().indexOf(x.toLowerCase()); if (i < 0) return; if (LAT.test(x) && (LAT.test(text.charAt(i - 1)) || LAT.test(text.charAt(i + x.length)))) return; best = a; bl = x.length; }); });
  return best;
}

/* ── 사진 → 글자 ── */
var CDN = 'https://cdn.jsdelivr.net/npm/', T = { js: CDN + 'tesseract.js@5.1.1/dist/tesseract.min.js', worker: CDN + 'tesseract.js@5.1.1/dist/worker.min.js', core: CDN + 'tesseract.js-core@5.1.1' };
var WK = {}, onP = null;
function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('글자 읽기 준비 파일을 받지 못했어요')); }; document.head.appendChild(s); }); }
function worker(psm) {
  if (!WK[psm]) { WK[psm] = (async function () {
    if (!root.Tesseract) await (worker.p = worker.p || script(T.js));
    var w = await root.Tesseract.createWorker(['kor', 'eng'], 1, { workerPath: T.worker, corePath: T.core, logger: function (m) { if (onP && m.status === 'recognizing text') onP(m.progress); } });
    await w.setParameters({ tessedit_pageseg_mode: String(psm), preserve_interword_spaces: '1' }); return w;
  })(); WK[psm].catch(function () { delete WK[psm]; worker.p = null; }); }
  return WK[psm];
}
function tilt(src, w, h) {   // 비스듬히 찍은 사진의 기울기(도). 글줄이 가장 가지런해지는 각도
  var W = 600, H = Math.round(h * W / w); if (H > 1600) return 0;
  var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(src, 0, 0, W, H);
  var d = g.getImageData(0, 0, W, H).data, P = [], x, y, i;
  for (y = 1; y < H; y++) for (x = 0; x < W; x++) { i = (y * W + x) * 4; if (Math.abs(d[i + 1] - d[i + 1 - W * 4]) > 45) P.push(x, y); }
  if (P.length < 400) return 0;
  function sc(a) { var t = Math.tan(a * Math.PI / 180), b = new Float64Array(H + 200), v = 0; for (var k = 0; k < P.length; k += 2) b[Math.round(P[k + 1] - (P[k] - W / 2) * t) + 100]++; for (k = 0; k < b.length; k++) v += b[k] * b[k]; return v; }
  var best = 0, bs = sc(0) * 1.05; for (var a = -5; a <= 5.01; a += 0.25) { var v = sc(a); if (v > bs) { bs = v; best = a; } }
  return best;
}
function prep(src, w, h) {   // 작은 사진은 키우고, 표 선은 지움 (선이 있으면 칸 글자를 잘 못 읽음)
  var k = Math.min(3, Math.max(1, 2000 / Math.max(w, 1))); k = Math.min(k, 3600 / Math.max(w, h)); if (Math.max(w, h) > 3600) k = 3600 / Math.max(w, h);
  var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  var g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; var an = tilt(src, w, h); if (an) { g.translate(c.width / 2, c.height / 2); g.rotate(-an * Math.PI / 180); g.translate(-c.width / 2, -c.height / 2); }
  g.drawImage(src, 0, 0, c.width, c.height); g.setTransform(1, 0, 0, 1, 0, 0);
  var im = g.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width, H = c.height, dk = new Uint8Array(W * H), rm = new Uint8Array(W * H), i, x, y, s, sum = 0;
  for (i = 0; i < W * H; i++) { var v = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000; sum += v; dk[i] = v < 190 ? 1 : 0; }
  if (sum / (W * H) > 150) {
    var LH = Math.round(W * 0.08), LV = Math.max(70, Math.round(k * 45)), TH = Math.max(4, Math.round(k * 4));
    for (y = 0; y < H; y++) for (x = 0, s = -1; x <= W; x++) { var on = x < W && dk[y * W + x]; if (on && s < 0) s = x; else if (!on && s >= 0) { if (x - s >= LH) for (i = s; i < x; i++) rm[y * W + i] |= 1; s = -1; } }
    for (x = 0; x < W; x++) for (y = 0, s = -1; y <= H; y++) { var on2 = y < H && dk[y * W + x]; if (on2 && s < 0) s = y; else if (!on2 && s >= 0) { if (y - s >= LV) for (i = s; i < y; i++) rm[i * W + x] |= 2; s = -1; } }
    // 두꺼운 면(검정 바탕 제목 줄 등)은 선이 아니므로 남김
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (!rm[i]) continue; var a, b, t;
      if (rm[i] & 1) { for (a = y; a > 0 && y - a <= TH && dk[(a - 1) * W + x]; a--); for (b = y; b < H - 1 && b - y <= TH && dk[(b + 1) * W + x]; b++); t = b - a + 1; if (t <= TH) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; }
      if (rm[i] & 2) { for (a = x; a > 0 && x - a <= TH && dk[y * W + a - 1]; a--); for (b = x; b < W - 1 && b - x <= TH && dk[y * W + b + 1]; b++); t = b - a + 1; if (t <= TH) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; } }
    g.putImageData(im, 0, 0);
  }
  return c;
}
function words(data) {
  var L = data.words; if (!L || !L.length) { L = []; (data.blocks || []).forEach(function (b) { (b.paragraphs || []).forEach(function (p) { (p.lines || []).forEach(function (l) { L = L.concat(l.words || []); }); }); }); }
  return L.filter(function (w) { return w.text && w.text.trim() && w.confidence >= 25 && (w.text.trim() !== '/' || w.confidence > 50) && !/^[|_\-~.,'"\\=‘’“”\[\]]+$/.test(w.text.trim()); });
}
function merge(A, B) {   // 두 번 읽은 것을 겹치는 자리끼리 묶어, 더 넓고 또렷하게 읽은 쪽을 씀
  var N = A.map(function (w) { return { w: w, s: 0 }; }).concat(B.map(function (w) { return { w: w, s: 1 }; })), out = [];
  function ov(a, b) { var p = a.bbox, q = b.bbox, ix = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0), iy = Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0); return ix > 0 && iy > 0 && ix * iy > 0.25 * Math.min((p.x1 - p.x0) * (p.y1 - p.y0), (q.x1 - q.x0) * (q.y1 - q.y0)); }
  N.forEach(function (n) {
    if (n.done) return; var G = [n], sc = [0, 0]; n.done = 1;
    for (var i = 0; i < G.length; i++) N.forEach(function (m) { if (!m.done && m.s !== G[i].s && ov(m.w, G[i].w)) { m.done = 1; G.push(m); } });
    G.forEach(function (g) { var b = g.w.bbox; sc[g.s] += (b.x1 - b.x0) * Math.max(0, g.w.confidence - 20); });
    var win = sc[1] > sc[0] ? 1 : 0, one = !G.some(function (g) { return g.s !== n.s; });
    var tx = [0, 1].map(function (k) { return G.filter(function (g) { return g.s === k; }).sort(function (a, b) { return a.w.bbox.x0 - b.w.bbox.x0; }).map(function (g) { return g.w.text.trim(); }).join(''); });
    G.forEach(function (g) { if (g.s !== win || one && g.w.confidence < 55 || g.w.confidence < 85 && /^[a-z]{1,3}$/.test(g.w.text.trim()) && !/^(mm|cm|pt|ea|pcs|set|x|t)$/.test(g.w.text.trim())) return; g.w.odd = !one && /[0-9A-Za-z]/.test(g.w.text) && fixW(tx[0]) !== fixW(tx[1]); out.push(g.w); });
  });
  return out;
}
function glue(L) {   // 한글은 낱자로 끊겨 읽히기도 해서 바짝 붙은 것은 한 낱말로
  L.sort(function (a, b) { return a.bbox.x0 - b.bbox.x0; });
  for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
    var a = L[i].bbox, b = L[j].bbox, h = Math.max(a.y1 - a.y0, b.y1 - b.y0), g = b.x0 - a.x1;
    if (Math.abs((a.y0 + a.y1) - (b.y0 + b.y1)) / 2 > h * 0.35 || g < -h * 0.3 || g > h * 0.24) continue;
    if (!/[가-힣]$/.test(L[i].text.trim()) || !/^[가-힣]/.test(L[j].text.trim())) continue;
    L[i] = { text: L[i].text.trim() + L[j].text.trim(), odd: L[i].odd || L[j].odd, confidence: Math.min(L[i].confidence, L[j].confidence), bbox: { x0: a.x0, y0: Math.min(a.y0, b.y0), x1: b.x1, y1: Math.max(a.y1, b.y1) } }; L.splice(j, 1); j = i;
  }
  return L;
}
function fixW(s) {   // 자주 잘못 읽는 모양
  return s.replace(/(\d)\s*(?:[ㅠㅜ]|\[$)(?![가-힣])/gm, '$1T').replace(/(\d)\s*[xX*%]\s*(?=\d)/g, '$1×').replace(/(\d)7H(?=\s|\)|$)/gm, '$1개').replace(/^([^({]*\([^)}]*)}/, '$1)').replace(/\bUv\b/g, 'UV');
}
async function ocr(src, w, h, step) {   // → { items:[{ s, x, y(위로 갈수록 큼), w, fs, c }], h, low:[낱말] }
  var c = prep(src, w, h), p = [0, 0];
  onP = function (v) { step && step(v); };
  var R = await Promise.all([worker(6), worker(11)].map(function (q) { return q.then(function (wk) { return wk.recognize(c, {}, { blocks: true }); }); }));
  onP = null;
  var A = words(R[0].data), B = words(R[1].data), L = glue(merge(A, B));
  var hs = L.map(function (o) { return o.bbox.y1 - o.bbox.y0; }).sort(function (a, b) { return a - b; }), med = hs[hs.length >> 1] || 20;
  return { n: L.length, low: uniq(L.filter(function (o) { return (o.confidence < 70 || o.odd) && /[0-9A-Za-z가-힣]/.test(o.text); }).map(function (o) { return fixW(o.text.trim()); })),
    items: L.filter(function (o) { return o.bbox.y1 - o.bbox.y0 > med * 0.25; }).map(function (o) { var b = o.bbox; return { str: fixW(o.text.trim()), width: b.x1 - b.x0, transform: [1, 0, 0, Math.max(med, Math.min(b.y1 - b.y0, med * 3)), b.x0, -(b.y0 + b.y1) / 2] }; }) };
}
var api0 = { ruleCheck: ruleCheck, load: load, rulesOf: rulesOf, findArtist: findArtist, NAMES: NAMES, ocr: ocr, fixW: fixW, RULES: RULES };
if (typeof module !== 'undefined' && module.exports) module.exports = api0; else root.GDX = api0;
})(typeof window !== 'undefined' ? window : globalThis);
