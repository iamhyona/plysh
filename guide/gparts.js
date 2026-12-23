/* 2026-12-23 실장님 '상품별 디자인이랑 명칭이랑 같이': 상품 화면 맨 위 = 부위 명칭(내용은 tools/proof PARTS 한 곳, ?parts= 로 불러옴).
   GPARTS = 가이드 상품 → 부위 명칭 키 / GPONLY = 가이드 글은 아직 없고 부위 명칭만 있는 상품 [이름, [키], 한 줄 설명] */
window.GPARTS = { acrylic: ['아크릴 키링', '아크릴 스탠드'], canbadge: ['캔 뱃지'], metalbadge: ['메탈 뱃지'], plush: ['인형'], wappen: ['와펜'], socks: ['양말'] };
window.GPONLY = {
  'p-book': ['책', ['책 구조'], '하드커버(양장) · 소프트커버(무선 · PUR) 부위 이름'],
  'p-cloth': ['의류 공통 용어', ['의류 공통 용어'], '봉제 현장 말 · 원단 · 치수 용어'],
  'p-tee': ['티셔츠', ['티셔츠']], 'p-ringer': ['링거티', ['링거티']], 'p-collar': ['카라티', ['카라티']], 'p-sweat': ['맨투맨', ['맨투맨']], 'p-hoodie': ['후디', ['후디']],
  'p-pjl': ['파자마 (긴팔)', ['파자마 (긴팔)']], 'p-pjs': ['파자마 (반팔)', ['파자마 (반팔)']], 'p-cap': ['볼캡', ['볼캡']],
  'p-eco': ['에코백', ['에코백']], 'p-tote': ['토트백', ['토트백']], 'p-string': ['스트링백', ['스트링백']], 'p-pouch': ['파우치', ['파우치']], 'p-backpack': ['백팩', ['백팩']],
  'p-lanyard': ['랜야드', ['랜야드']], 'p-umbrella': ['우산', ['우산']], 'p-mug': ['머그컵', ['머그컵']], 'p-cushion': ['쿠션', ['쿠션']], 'p-blanket': ['담요', ['담요']], 'p-bandana': ['반다나', ['반다나']]
};
/* 2026-12-23 실장님 확정 순서: 부위 명칭 → (종류 · 구조 같은 개요) → 디자인 영역 → 유의사항 → 세부 → 파일 만들기 → 발주 전 확인 → 용어. 글은 그대로, 보여 주는 순서만.
   아크릴 굿즈 · 카드는 디자인 영역 · 실수 글이 뒤 섹션(화이트 · 칼선 · 투명 카드 · 후가공)을 먼저 말해서 원래 순서 유지 */
window.GORD = {
  canbadge: ['build', 'area', 'size', 'min', 'design', 'back', 'file', 'check', 'terms'],
  wappen: ['type', 'min', 'design', 'edge', 'back', 'file', 'check', 'terms'],
  socks: ['type', 'method', 'area', 'min', 'baby', 'file', 'check', 'terms'],
  magsafe: ['build', 'area', 'min', 'check', 'terms']
};
