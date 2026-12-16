/**
 * 제주 차(茶) 여행 불편 사항 설문지에 가상 여행자 50명의 응답을 제출하는 Apps Script
 *
 * 주의: 여기서 만드는 응답은 화면·분석 연습용 가짜(테스트) 데이터입니다.
 *       실제 조사 결과로 쓰지 말고, 실제 응답을 받기 전에
 *       폼의 [응답] 탭 ⋮ > "모든 응답 삭제"로 지우세요.
 *
 * 사용법
 *  - 폼의 ⋮ > Apps Script에서 열었다면 그 폼에, 아니면 TEA_FORM_ID의 폼에 제출합니다.
 *  - 함수 선택 칸에서 submitTeaTestResponses 를 고르고 [실행]을 누릅니다.
 *  - 난수 씨앗이 고정되어 있어 다시 실행하면 같은 50명이 한 번 더 들어갑니다.
 */
var TEA_FORM_ID = '1Gwjckb2TpdJwKvIbOw4rrFWpb_D3JmFKqdd3fc4ZQwo';

/*
 * 선택지 번호(0부터)
 *  Q1 연령: 0 10·20대, 1 30대, 2 40대, 3 50대, 4 60대 이상
 *  Q2 동행: 0 혼자, 1 연인·부부, 2 친구, 3 아이 동반 가족, 4 어르신 동반 가족
 *  Q3 한 것: 0 다원, 1 찻집, 2 차 체험, 3 기념품 / 문자열이면 '기타'
 *  Q4 찾기: 0 정보 없음, 1 사진 위주 후기, 2 운영 시간, 3 취향, 4 외국어, 5 불편 없음
 *  Q5 예약: 0 비교, 1 예약 방법, 2 자리 없음, 3 정보 부족, 4 체험 안 함, 5 불편 없음
 *  Q6 이동: 0 대중교통, 1 주차, 2 입구 찾기, 3 동선, 4 불편 없음
 *  Q7 찻집(복수): 0 대기, 1 설명 부족, 2 메뉴·가격, 3 아이·어르신, 4 붐빔, 5 불편 없음
 *  Q8 구매: 0 추천, 1 재주문, 2 택배, 3 가격 비교, 4 구매 안 함, 5 불편 없음
 *  Q9 기능(최대 2): 0 추천, 1 체험 예약, 2 티 투어, 3 차 안내, 4 혼잡도, 5 재구매 / 문자열이면 '기타'
 *  같은 번호를 여러 번 적으면 그만큼 더 자주 뽑힙니다.
 */
var TEA_PERSONAS = [
  { name: '20대 커플', count: 12, q1: [0], q2: [1],
    q3: [0, 0, 1, 1, 1, 2], q4: [1, 1, 3, 2, 0], q5: [1, 2, 2, 0, 4], q6: [1, 1, 0, 2, 3],
    q7: [0, 0, 4, 4, 2, 1], q8: [0, 3, 1, 4], q9: [0, 0, 1, 2, 4, 4],
    texts: ['녹차밭 사진 명소랑 찻집을 한 번에 묶어 주는 데이트 코스가 있으면 좋겠어요.',
            '인기 찻집은 웨이팅이 너무 길어서 실시간 대기 현황을 보고 싶어요.',
            '다도 체험 예약을 DM으로 해야 해서 답장 기다리느라 일정이 꼬였어요.',
            '후기가 다 사진뿐이라 실제 차 맛이 어떤지 알 수가 없었어요.'] },
  { name: '아이 동반 가족', count: 9, q1: [1, 1, 2], q2: [3],
    q3: [0, 0, 2, 2, 1], q4: [2, 0, 1], q5: [0, 3, 3, 1, 2], q6: [1, 1, 2, 3],
    q7: [3, 3, 0, 2, 1], q8: [2, 2, 0, 4], q9: [1, 1, 2, 3, 0],
    texts: ['아이가 할 수 있는 찻잎 따기 체험이 몇 살부터 가능한지 미리 알고 싶었어요.',
            '찻집에 유아 의자나 기저귀 교환대가 있는지 알려 주면 좋겠어요.',
            '체험 준비물과 소요 시간을 몰라서 아이 낮잠 시간이랑 겹쳤어요.',
            '다원 주차장이 좁아서 유모차 꺼내기가 힘들었어요.'] },
  { name: '어르신 동반 가족', count: 6, q1: [1, 2, 2, 3], q2: [4],
    q3: [0, 1, 1, 3, 3], q4: [2, 0, 3], q5: [4, 4, 3, 1], q6: [1, 2, 2, 0],
    q7: [3, 3, 1, 0], q8: [2, 2, 1, 0], q9: [2, 3, 0, 5],
    texts: ['부모님이 계단 오르기 힘드셔서 휠체어로 갈 수 있는 찻집 정보가 필요했어요.',
            '부모님께 사 드린 차를 다시 주문하고 싶은데 어디서 사야 할지 모르겠어요.',
            '다원 안 걷는 길이 얼마나 되는지, 쉴 곳이 있는지 알려 주면 좋겠어요.'] },
  { name: '혼자 여행', count: 10, q1: [0, 0, 1, 1, 2], q2: [0],
    q3: [1, 1, 0, 2, '오름 근처 작은 찻집 찾아다니기'], q4: [0, 0, 3, 3, 1], q5: [1, 0, 2, 3, 4],
    q6: [0, 0, 0, 2, 3], q7: [4, 1, 2, 5], q8: [0, 1, 3, 4], q9: [0, 2, 2, 3, 4],
    texts: ['버스로 다원에 가기 너무 어려워서 대중교통 경로를 같이 알려 주면 좋겠어요.',
            '혼자 조용히 차 마시기 좋은 곳을 추천받고 싶어요.',
            '중산간 찻집은 버스 배차가 길어서 돌아오는 시간을 맞추기 힘들었어요.',
            '1인도 받아 주는 다도 체험이 어디인지 찾기 어려웠어요.'] },
  { name: '친구 여행', count: 7, q1: [0, 0, 1, 3, 4], q2: [2],
    q3: [1, 1, 0, 2, 3], q4: [1, 2, 3], q5: [2, 2, 1, 0], q6: [1, 3, 3, 2],
    q7: [0, 0, 4, 2], q8: [3, 0, 2], q9: [2, 2, 4, 1, 0],
    texts: ['친구들이랑 여러 찻집을 도는 티 투어 동선을 짜 주면 좋겠어요.',
            '단체로 체험 예약할 때 인원 맞는 시간대를 찾기가 어려웠어요.',
            '찻집 메뉴랑 가격을 미리 볼 수 있으면 고르기 편할 것 같아요.'] },
  { name: '외국인 여행자', count: 6, q1: [0, 0, 1, 2], q2: [0, 1, 2],
    q3: [0, 2, 2, 1, 3], q4: [4, 4, 4, 0], q5: [1, 1, 0, 3], q6: [0, 2, 2, 3],
    q7: [1, 1, 2, 0], q8: [0, 1, 2], q9: [3, 3, 1, 0, 'English menus and reviews'],
    texts: ['Most tea houses had Korean-only menus, so I could not tell the teas apart.',
            'Booking a tea ceremony required a Korean phone number. An English booking page would help.',
            'I would love an English guide on Jeju green tea and how to brew it.',
            'It was hard to find the entrance of the tea farm on the map.'] }
];

function submitTeaTestResponses() {
  var form = FormApp.getActiveForm() || FormApp.openById(TEA_FORM_ID);
  var q = {};
  form.getItems().forEach(function (it) {
    var m = it.getTitle().match(/^Q(\d+)\./);
    if (m) q[m[1]] = it;
  });
  for (var n = 1; n <= 10; n++) if (!q[n]) throw new Error('Q' + n + ' 문항을 찾지 못했습니다.');
  var expected = { 1: 5, 2: 5, 3: 4, 4: 6, 5: 6, 6: 5, 7: 6, 8: 6, 9: 6 };
  for (var k in expected) {
    var it = q[k], cnt = it.getType() == FormApp.ItemType.CHECKBOX ?
      it.asCheckboxItem().getChoices().length : it.asMultipleChoiceItem().getChoices().length;
    if (cnt !== expected[k]) throw new Error('Q' + k + ' 선택지가 ' + cnt + '개입니다(예상 ' + expected[k] + '개). 제출하지 않고 멈춥니다.');
  }

  var seed = 20261215;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function some(a, min, max) {
    var k = min + Math.floor(rnd() * (max - min + 1)), out = [], tries = 0;
    while (out.length < k && tries++ < 50) {
      var v = pick(a);
      if (out.indexOf(v) < 0) out.push(v);
    }
    return out;
  }
  function choiceValue(item, v) {
    if (typeof v === 'string') return v;
    var c = item.getType() == FormApp.ItemType.CHECKBOX ?
      item.asCheckboxItem().getChoices() : item.asMultipleChoiceItem().getChoices();
    return c[v].getValue();
  }
  function one(n, v) { return q[n].asMultipleChoiceItem().createResponse(choiceValue(q[n], v)); }
  function many(n, arr) {
    return q[n].asCheckboxItem().createResponse(arr.map(function (v) { return choiceValue(q[n], v); }));
  }

  var total = 0;
  TEA_PERSONAS.forEach(function (p) {
    for (var i = 0; i < p.count; i++) {
      var r = form.createResponse();
      r.withItemResponse(one(1, pick(p.q1)));
      r.withItemResponse(one(2, pick(p.q2)));
      r.withItemResponse(one(3, pick(p.q3)));
      r.withItemResponse(one(4, rnd() < 0.08 ? 5 : pick(p.q4)));
      r.withItemResponse(one(5, rnd() < 0.08 ? 5 : pick(p.q5)));
      r.withItemResponse(one(6, rnd() < 0.08 ? 4 : pick(p.q6)));
      r.withItemResponse(many(7, rnd() < 0.1 ? [5] : some(p.q7.filter(function (v) { return v !== 5; }), 1, 3)));
      r.withItemResponse(one(8, rnd() < 0.08 ? 5 : pick(p.q8)));
      r.withItemResponse(many(9, some(p.q9, 1, 2)));
      if (rnd() < 0.6) r.withItemResponse(q[10].asParagraphTextItem().createResponse(pick(p.texts)));
      r.submit();
      total++;
    }
  });
  Logger.log('가상 응답 ' + total + '개를 제출했습니다. 현재 전체 응답 수: ' + form.getResponses().length);
}
