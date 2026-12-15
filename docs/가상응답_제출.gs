/**
 * 제주 여행 불편 사항 설문지에 "가상(테스트) 응답" 50개를 제출하는 Apps Script
 *
 * - 구글폼 편집 화면의 ⋮ 메뉴 > [Apps Script]로 연 프로젝트(폼에 연결된 스크립트)에서 실행하면 그 폼에 제출한다.
 *   따로 만든 Apps Script 프로젝트에서 실행하면 아래 openById의 폼 ID로 제출한다.
 * - 20대 커플, 아이 동반 가족, 어르신 동반 가족, 혼자 여행, 친구 여행, 외국인 여행자를 섞어
 *   유형별로 그럴듯한 응답을 만든다. 같은 결과가 나오도록 난수 씨앗을 고정했다.
 * - 선택지는 폼에 실제로 있는 선택지를 순서(번호)로 골라 넣으므로, 문구가 조금 달라도 동작한다.
 * - 실제 응답이 아니다. 분석 연습·화면 확인용이며, 실제 조사 결과로 쓰면 안 된다.
 *   지우려면 폼의 [응답] 탭에서 "모든 응답 삭제"를 누르거나 FormApp.getActiveForm().deleteAllResponses()를 실행한다.
 */
function submitTestResponses() {
  var form = FormApp.getActiveForm() || FormApp.openById('1U5t7uWXwZtb86Zk0_TPaurO6mJrd9WzbxO_2IyhYt0I');
  var items = form.getItems();

  // "Q1." ~ "Q10."으로 시작하는 문항을 찾는다.
  var q = {};
  items.forEach(function (it) {
    var m = it.getTitle().match(/^Q(\d+)\./);
    if (m) q[m[1]] = it;
  });
  for (var n = 1; n <= 10; n++) if (!q[n]) throw new Error('Q' + n + ' 문항을 찾지 못했습니다.');

  // 고정 씨앗 난수 (매번 같은 50명)
  var seed = 20261215;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function some(a, min, max) {
    var pool = a.slice(), out = [], k = min + Math.floor(rnd() * (max - min + 1));
    while (out.length < k && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    return out;
  }

  // 여행자 유형 (선택지 번호는 0부터)
  // Q1 연령: 0 10·20대, 1 30대, 2 40대, 3 50대, 4 60대 이상
  // Q2 동행: 0 혼자, 1 연인·부부, 2 친구, 3 아이 동반 가족, 4 어르신 동반 가족
  // Q3 교통: 0 렌터카, 1 버스, 2 택시, 3 자전거·킥보드 / 문자열이면 '기타'
  // Q4·Q5·Q6·Q8: 5번이 "특별히 ~ 않았음",  Q7: 5번이 "특별히 불편하지 않았음"
  // Q9 기능: 0 실시간 교통, 1 날씨 맞춤 일정, 2 현지인 추천, 3 오름·올레길, 4 예약·대기, 5 다국어
  var TYPES = [
    { name: '20대 커플', count: 12, age: [0], comp: [1], trans: [0, 0, 0, 2],
      q4: [3, 4, 0], q5: [1, 2, 0], q6: [4, 1, 0], q7: [0, 1, 2], q8: [1, 2, 4], q9: [2, 1, 0, 4],
      texts: ['사진 명소마다 주차 정보가 같이 나오면 좋겠어요.', '광고 말고 진짜 후기만 모아 볼 수 있으면 좋겠어요.',
              '비 오는 날 갈 만한 실내 코스를 바로 추천해 주면 좋겠어요.', '렌터카 반납 시간 맞추느라 마지막 날 일정이 빠듯했어요.'] },
    { name: '아이 동반 가족', count: 10, age: [1, 2], comp: [3], trans: [0],
      q4: [3, 2, 4], q5: [3, 0], q6: [2, 3, 1], q7: [4, 0, 2], q8: [3, 1], q9: [4, 0, 1],
      texts: ['아이 의자나 수유실 있는 식당을 찾기 어려웠어요.', '체험 프로그램 예약을 한곳에서 하고 싶어요.',
              '유모차로 갈 수 있는 길인지 미리 알고 싶었어요.', '이동 시간이 길어서 아이가 많이 힘들어했어요.'] },
    { name: '어르신 동반 가족', count: 6, age: [3, 4], comp: [4], trans: [0, 0, 2],
      q4: [3, 1], q5: [3, 0], q6: [3, 0], q7: [4, 0], q8: [3, 1, 0], q9: [0, 4, 1],
      texts: ['계단이 적고 경사가 완만한 코스를 알려 주면 좋겠어요.', '화장실 위치를 지도에서 바로 볼 수 있으면 좋겠습니다.',
              '글씨가 크고 쓰기 쉬운 앱이면 좋겠어요.'] },
    { name: '혼자 여행', count: 10, age: [0, 1], comp: [0], trans: [1, 1, 3, '도보'],
      q4: [0, 1], q5: [2, 1], q6: [3, 0], q7: [1, 2, 3], q8: [0, 4, 2], q9: [0, 3, 2],
      texts: ['버스 배차 간격이 길어서 일정이 자주 꼬였어요.', '혼밥하기 편한 식당 정보가 있으면 좋겠어요.',
              '올레길 중간에 버스 타고 돌아오는 방법을 알려 주면 좋겠어요.', '오름 입구를 못 찾아서 한참 헤맸어요.'] },
    { name: '친구 여행', count: 6, age: [0, 1], comp: [2], trans: [0, 2],
      q4: [3, 4], q5: [1, 3], q6: [4, 1], q7: [0, 1], q8: [2, 1], q9: [2, 4, 1],
      texts: ['인기 식당 대기 시간을 미리 알 수 있으면 좋겠어요.', '여럿이 같이 일정 짜고 공유하는 기능이 있으면 좋겠어요.'] },
    { name: '외국인 여행자', count: 6, age: [0, 1, 2], comp: [1, 2, 0], trans: [1, 2, 1],
      q4: [0, 4], q5: [4, 4, 3], q6: [3, 0], q7: [3, 1], q8: [0, 4], q9: [5, 0, 2],
      texts: ['Bus route information in English was hard to find.', 'Many restaurant menus were only in Korean.',
              'An English map with trail closures would help a lot.', 'It was difficult to call a taxi without a Korean phone number.'] }
  ];

  var total = 0;
  TYPES.forEach(function (t) {
    for (var i = 0; i < t.count; i++) {
      var r = form.createResponse();
      r.withItemResponse(choice(q[1], pick(t.age)));
      r.withItemResponse(choice(q[2], pick(t.comp)));
      r.withItemResponse(choice(q[3], pick(t.trans)));
      r.withItemResponse(choice(q[4], rnd() < 0.08 ? 5 : pick(t.q4)));
      r.withItemResponse(choice(q[5], rnd() < 0.08 ? 5 : pick(t.q5)));
      r.withItemResponse(choice(q[6], rnd() < 0.08 ? 5 : pick(t.q6)));
      r.withItemResponse(checks(q[7], rnd() < 0.1 ? [5] : some(t.q7, 1, 3)));
      r.withItemResponse(choice(q[8], rnd() < 0.08 ? 5 : pick(t.q8)));
      var q9 = some(t.q9, 1, 2);
      if (rnd() < 0.06) q9 = [q9[0], '짐 보관 서비스 정보'];
      r.withItemResponse(checks(q[9], q9));
      if (rnd() < 0.6) r.withItemResponse(q[10].asParagraphTextItem().createResponse(pick(t.texts)));
      r.submit();
      total++;
    }
  });
  Logger.log('가상 응답 ' + total + '개를 제출했습니다. 현재 전체 응답 수: ' + form.getResponses().length);

  // 번호면 폼의 실제 선택지 문구로, 문자열이면 '기타' 직접 입력으로 넣는다.
  function choice(item, v) {
    var mc = item.asMultipleChoiceItem();
    return mc.createResponse(typeof v === 'number' ? mc.getChoices()[v].getValue() : v);
  }
  function checks(item, list) {
    var cb = item.asCheckboxItem(), c = cb.getChoices();
    return cb.createResponse(list.map(function (v) { return typeof v === 'number' ? c[v].getValue() : v; }));
  }
}
