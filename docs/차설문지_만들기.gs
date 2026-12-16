/**
 * 제주 차(茶) 여행 불편 사항 설문지(docs/설문지.md)를 Google Forms로 만드는 Apps Script
 *
 * 사용법
 *  1. https://script.google.com 에서 프로젝트를 열고 이 파일 내용을 붙여 넣은 뒤 저장한다.
 *  2. 함수 선택 칸에서 createJejuTeaSurvey 를 고르고 [실행]을 누른다.
 *  3. 처음 실행하면 권한 검토 창이 뜬다. 본인 계정으로 허용한다.
 *  4. 실행 로그에 편집 주소와 응답 주소가 나온다.
 *
 * TARGET_FORM_ID에 적힌 설문지(또는 폼의 ⋮ > Apps Script로 열었다면 그 폼)를 채운다.
 * 둘 다 없으면 새 설문지를 만든다. 응답이 없는 폼이면 기존 문항을 지우고 새로 넣는다.
 * 게시와 공유는 하지 않는다.
 */
var TARGET_FORM_ID = '1Gwjckb2TpdJwKvIbOw4rrFWpb_D3JmFKqdd3fc4ZQwo';

function createJejuTeaSurvey() {
  var title = '제주 차(茶) 여행 불편 사항 설문지';
  var form = FormApp.getActiveForm() ||
    (TARGET_FORM_ID ? FormApp.openById(TARGET_FORM_ID) : FormApp.create(title));
  if (form.getResponses().length > 0) {
    throw new Error('응답이 있는 폼입니다. 기존 응답을 지키기 위해 중단합니다.');
  }
  form.getItems().forEach(function (it) { form.deleteItem(it); });
  form.setTitle(title);
  form.setDescription(
    '안녕하세요. 제주에서 차를 즐기러 오는 여행자를 위한 앱을 만들기 위해, 차 여행 중 겪은 불편을 알아보려 합니다. ' +
    '다원, 찻집, 차 체험(다도·찻잎 덖기 등)에 다녀온 경험을 떠올리며 답해 주세요. ' +
    '응답은 앱 기획에만 사용하며, 소요 시간은 약 3분입니다. (총 10문항)'
  );

  var NONE = '특별히 불편하지 않았음';

  // 1부. 기본 정보
  teaChoice_(form, 'Q1. 연령대를 선택해 주세요.',
    ['10대·20대', '30대', '40대', '50대', '60대 이상']);

  teaChoice_(form, 'Q2. 누구와 함께 차를 마시러 가셨나요? (가장 최근 제주 여행 기준)',
    ['혼자', '연인·부부', '친구', '아이를 동반한 가족', '부모님 등 어르신을 동반한 가족']);

  // 2부. 차 여행 중 불편 사항
  teaChoice_(form, 'Q3. 제주에서 차와 관련해 주로 한 것은 무엇인가요?',
    ['녹차밭·다원 둘러보기', '찻집·티 카페 방문', '다도·찻잎 덖기 등 차 체험 프로그램', '차·다구 등 기념품 구매'], true);

  teaChoice_(form, 'Q4. 갈 만한 다원·찻집을 찾을 때 가장 불편했던 점은 무엇인가요?',
    ['유명한 몇 곳 말고는 정보가 거의 없음', '후기가 사진 위주라 차 맛이나 분위기를 알기 어려움',
     '운영 시간·휴무일 정보가 부정확함', '내 취향(녹차·발효차·블렌딩 등)에 맞는 곳을 고르기 어려움',
     '외국어 또는 안내 정보가 부족함', NONE]);

  teaChoice_(form, 'Q5. 차 체험 프로그램(다도·찻잎 덖기 등)을 예약할 때 가장 불편했던 점은 무엇인가요?',
    ['어떤 체험이 있는지 한눈에 비교하기 어려움', '예약 방법이 곳마다 달라 번거로움 (전화·DM·현장 등)',
     '원하는 날짜·시간에 자리가 없음', '가격·소요 시간·준비물 정보가 부족함',
     '체험을 해 보지 않았음', NONE]);

  teaChoice_(form, 'Q6. 다원·찻집으로 이동할 때 가장 불편했던 점은 무엇인가요?',
    ['중산간 등 외곽에 있어 대중교통으로 가기 어려움', '주차 공간이 부족함',
     '지도에서 입구나 정확한 위치를 찾기 어려움', '여러 곳을 묶어 동선을 짜기 어려움', NONE]);

  teaCheckbox_(form, 'Q7. 찻집·티 카페를 이용하면서 불편했던 점은 무엇인가요? (모두 선택)',
    ['대기 시간이 길어서', '차 종류나 맛에 대한 설명이 부족해서', '메뉴·가격을 미리 알기 어려워서',
     '아이·어르신과 함께 가기 불편한 환경이어서 (계단, 좌석 등)', '조용히 차를 즐기기에 너무 붐벼서', NONE]);

  teaChoice_(form, 'Q8. 차나 다구를 사거나 가져갈 때 가장 불편했던 점은 무엇인가요?',
    ['어떤 차를 사야 할지 추천받기 어려움', '현장에서 산 차를 여행 후에 다시 주문하기 어려움',
     '짐이 많아 택배·배송 서비스가 필요했음', '가격이 적당한지 비교하기 어려움',
     '구매하지 않았음', NONE]);

  teaCheckbox_(form, 'Q9. 차 여행 앱에 가장 필요하다고 생각하는 기능은 무엇인가요? (최대 2개 선택)',
    ['취향에 맞는 다원·찻집 추천', '차 체험 프로그램 비교·예약', '다원·찻집을 잇는 티 투어 코스 추천',
     '차 종류·마시는 법 안내', '실시간 대기·혼잡도 확인', '여행 후 차 재구매·배송 연결'],
    true, 2);

  // 3부. 자유 의견 (선택 사항)
  form.addParagraphTextItem()
    .setTitle('Q10. 제주에서 차를 즐기며 겪은 불편이나 앱에 바라는 점을 자유롭게 적어 주세요. (선택 사항)')
    .setRequired(false);

  Logger.log('편집 주소: ' + form.getEditUrl());
  Logger.log('응답 주소: ' + form.getPublishedUrl());
  Logger.log('아직 게시하지 않았습니다. 편집 화면 오른쪽 위의 [게시]를 눌러야 응답을 받을 수 있습니다.');
}

/** 객관식(하나만 선택). withOther가 true이면 '기타' 직접 입력 칸을 붙인다. */
function teaChoice_(form, title, options, withOther) {
  var item = form.addMultipleChoiceItem().setTitle(title).setRequired(true);
  item.setChoices(options.map(function (o) { return item.createChoice(o); }));
  if (withOther) item.showOtherOption(true);
  return item;
}

/** 체크박스(복수 선택). maxSelect가 있으면 그 개수까지만 고르도록 제한한다. */
function teaCheckbox_(form, title, options, withOther, maxSelect) {
  var item = form.addCheckboxItem().setTitle(title).setRequired(true);
  item.setChoices(options.map(function (o) { return item.createChoice(o); }));
  if (withOther) item.showOtherOption(true);
  if (maxSelect) {
    item.setValidation(
      FormApp.createCheckboxValidation()
        .setHelpText('최대 ' + maxSelect + '개까지만 선택할 수 있어요.')
        .requireSelectAtMost(maxSelect)
        .build()
    );
  }
  return item;
}
