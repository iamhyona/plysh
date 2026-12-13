/* 추가근무·주말근무 승인 요청문 생성 (R-C8). 서버·화면·시험이 같은 함수를 쓴다. */
(function (root) {
  var DAY = ['일', '월', '화', '수', '목', '금', '토'];
  function parts(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; }
  function dow(iso) { var p = parts(iso); return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); }
  function md(iso) { var p = parts(iso); return p.m + '/' + (p.d < 10 ? '0' : '') + p.d + '(' + DAY[dow(iso)] + ')'; }
  function addDays(iso, n) { var p = parts(iso), t = new Date(Date.UTC(p.y, p.m - 1, p.d + n)); return t.toISOString().slice(0, 10); }
  function kindOf(iso) { var w = dow(iso); return (w === 0 || w === 6) ? 'weekend' : 'extra'; }
  function isLate(iso, todayIso) { return iso < todayIso; }
  /* 주말 요청의 기본 날짜 줄: 토요일이면 토~일, 일요일이면 토~일(전날부터), 확정(single)이면 그 날 하루 */
  function weekendLine(req) {
    if (req.fixed) return md(req.date);
    var w = dow(req.date), sat = w === 6 ? req.date : addDays(req.date, -1), sun = addDays(sat, 1);
    return md(sat) + '~' + md(sun) + ' 중 하루';
  }
  function personBlock(b, kind) {
    var out = ['#' + b.name];
    (b.projects || []).forEach(function (p) {
      out.push('[' + p.artist + '] ' + p.title);
      (p.tasks || []).forEach(function (t) { if (String(t).trim()) out.push('- ' + String(t).trim()); });
    });
    if (kind === 'extra' && b.leave) out.push('→ ' + b.leave + ' 퇴근 예상');
    return out.join('\n');
  }
  /* req: {date:'2026-12-11', kind?:'extra'|'weekend', late:bool, withLead:'박현아'|'', fixed:bool, blocks:[{name,projects:[{artist,title,tasks[]}],leave}]} */
  function formatRequest(req) {
    var kind = req.kind || kindOf(req.date), head = [];
    if (kind === 'weekend') { head.push('[4팀] 주말 근무 승인 요청드립니다.'); head.push(weekendLine(req)); }
    else { head.push('[4팀] ' + md(req.date)); head.push('추가 근무 승인 요청드립니다.'); }
    if (req.late) head.push('(늦게보고 드려죄송드립니다.)');
    var out = [head.join('\n')];
    (req.blocks || []).forEach(function (b) { out.push(personBlock(b, kind)); });
    if (req.withLead) out.push('with ' + req.withLead);
    return out.join('\n\n');
  }
  /* 여러 날짜는 최신 날짜가 위, 한 줄 띄워 이어 붙인다 */
  function mergeRequests(list) {
    return list.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }).map(formatRequest).join('\n\n');
  }
  var api = { md: md, dow: dow, kindOf: kindOf, isLate: isLate, addDays: addDays, formatRequest: formatRequest, mergeRequests: mergeRequests };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PLYSH_APPR = api;
})(typeof window !== 'undefined' ? window : this);
