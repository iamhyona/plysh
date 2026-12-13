var A = require('./approval.js'), assert = require('assert'), n = 0;
function eq(name, got, want) { assert.strictEqual(got, want, name + '\n--- got ---\n' + got + '\n--- want ---\n' + want); n++; console.log('통과', name); }
/* 실장님 예시 양식을 4가지 경우로 나눈 기대 문장 */
var A1 = { date: '2026-12-11', late: false, withLead: '', blocks: [{ name: '박주영', leave: '21:30', projects: [{ artist: '정은지', title: '앵콜 콘서트', tasks: ['메인 포스터 디자인'] }] }] };
eq('1 평일 추가 근무', A.formatRequest(A1),
'[4팀] 12/11(금)\n추가 근무 승인 요청드립니다.\n\n#박주영\n[정은지] 앵콜 콘서트\n- 메인 포스터 디자인\n→ 21:30 퇴근 예상');
var A2 = JSON.parse(JSON.stringify(A1)); A2.late = true;
eq('2 늦은 보고', A.formatRequest(A2),
'[4팀] 12/11(금)\n추가 근무 승인 요청드립니다.\n(늦게보고 드려죄송드립니다.)\n\n#박주영\n[정은지] 앵콜 콘서트\n- 메인 포스터 디자인\n→ 21:30 퇴근 예상');
var A3 = { date: '2026-12-12', late: false, withLead: '', blocks: [{ name: '이혜선', projects: [{ artist: 'GD', title: '팸키트', tasks: ['아웃박스 크기 변경에 따른 컬러링 수정'] }] }] };
eq('3 주말 근무(퇴근 예상 줄 없음)', A.formatRequest(A3),
'[4팀] 주말 근무 승인 요청드립니다.\n12/12(토)~12/13(일) 중 하루\n\n#이혜선\n[GD] 팸키트\n- 아웃박스 크기 변경에 따른 컬러링 수정');
var A4 = JSON.parse(JSON.stringify(A3)); A4.withLead = '박현아';
eq('4 팀장 동행', A.formatRequest(A4),
'[4팀] 주말 근무 승인 요청드립니다.\n12/12(토)~12/13(일) 중 하루\n\n#이혜선\n[GD] 팸키트\n- 아웃박스 크기 변경에 따른 컬러링 수정\n\nwith 박현아');
eq('5 일요일 날짜로 만들어도 토~일 한 줄', A.formatRequest({ date: '2026-12-13', blocks: [] }), '[4팀] 주말 근무 승인 요청드립니다.\n12/12(토)~12/13(일) 중 하루');
eq('6 확정 날짜', A.formatRequest({ date: '2026-12-13', fixed: true, blocks: [] }), '[4팀] 주말 근무 승인 요청드립니다.\n12/13(일)');
eq('7 여러 날짜 합치기(최신이 위)', A.mergeRequests([A1, A4]).split('\n\n')[0], '[4팀] 주말 근무 승인 요청드립니다.\n12/12(토)~12/13(일) 중 하루');
eq('8 종류 자동', A.kindOf('2026-12-12') + A.kindOf('2026-12-13') + A.kindOf('2026-12-14'), 'weekendweekendextra');
eq('9 늦은 보고 판정', [A.isLate('2026-12-10', '2026-12-11'), A.isLate('2026-12-11', '2026-12-11')].join(), 'true,false');
console.log('전체 ' + n + '건 통과');
