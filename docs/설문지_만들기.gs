/**
 * 제주 여행 불편 사항 설문지(docs/설문지.md)를 Google Forms로 만드는 Apps Script
 *
 * 사용법
 *  1. https://script.google.com 에서 [새 프로젝트]를 만든다.
 *  2. 이 파일 내용을 전부 붙여 넣고 저장한다.
 *  3. 상단 함수 선택 칸에서 createJejuSurvey 를 고르고 [실행]을 누른다.
 *  4. 처음 실행하면 권한 검토 창이 뜬다. 본인 계정으로 허용한다.
 *  5. 실행이 끝나면 [실행 로그]에 편집 주소와 응답 주소가 나온다.
 *
 * 이 스크립트는 실행할 때마다 새 설문지를 하나씩 만든다.
 * 게시(응답 받기 시작)와 공유는 하지 않는다. 확인한 뒤 직접 게시하면 된다.
 */
function createJejuSurvey() {
  var form = FormApp.create('제주 여행 불편 사항 설문지');
  form.setDescription(
    '안녕하세요. 제주 여행자를 위한 앱을 만들기 위해 여행 중 겪은 불편을 알아보려 합니다. ' +
    '응답은 앱 기획에만 사용하며, 소요 시간은 약 3분입니다. (총 10문항)'
  );

  var NONE = '특별히 불편하지 않았음';

  // 1부. 기본 정보
  addChoice_(form, 'Q1. 연령대를 선택해 주세요.',
    ['10대·20대', '30대', '40대', '50대', '60대 이상']);

  addChoice_(form, 'Q2. 누구와 함께 여행하셨나요? (가장 최근 제주 여행 기준)',
    ['혼자', '연인·부부', '친구', '아이를 동반한 가족', '부모님 등 어르신을 동반한 가족']);

  // 2부. 여행 중 불편 사항
  addChoice_(form, 'Q3. 제주에서 주로 이용한 교통수단은 무엇인가요?',
    ['렌터카', '버스 등 대중교통', '택시', '자전거·전동 킥보드 등'], true);

  addChoice_(form, 'Q4. 이동할 때 가장 불편했던 점은 무엇인가요?',
    ['버스 노선·배차 시간을 알기 어려움', '택시 호출이 어렵거나 오래 걸림',
     '렌터카 예약·반납 과정이 번거로움', '주차 공간 찾기가 어려움',
     '길이 복잡하거나 내비게이션이 부정확함', NONE]);

  addChoice_(form, 'Q5. 여행 정보를 찾을 때 가장 불편했던 점은 무엇인가요?',
    ['정보가 너무 많아 믿을 만한 것을 고르기 어려움', '후기가 광고처럼 느껴져 신뢰하기 어려움',
     '현지인이 가는 숨은 장소를 알기 어려움', '장소별 운영 시간·휴무일 정보가 부정확함',
     '외국어 또는 안내 정보가 부족함', NONE]);

  addChoice_(form, 'Q6. 일정을 계획할 때 가장 어려웠던 점은 무엇인가요?',
    ['지역이 넓어 동선을 짜기 어려움', '날씨 변화에 맞춰 일정을 바꾸기 어려움',
     '예약이 필요한 곳을 미리 파악하기 어려움', '이동 시간을 정확히 예상하기 어려움',
     '취향에 맞는 장소를 고르기 어려움', '특별히 어렵지 않았음']);

  addCheckbox_(form, 'Q7. 식사 장소를 고를 때 불편했던 점은 무엇인가요? (모두 선택)',
    ['대기 시간이 길어서', '관광객용 식당과 현지 맛집을 구분하기 어려워서',
     '가격이 기대보다 비싸서', '메뉴·가격 정보를 미리 알기 어려워서',
     '아이·어르신·채식 등 식사 조건에 맞는 곳이 적어서', NONE]);

  addChoice_(form, 'Q8. 오름·해변·숲길 등 자연 명소에서 가장 불편했던 점은 무엇인가요?',
    ['입구·탐방로 위치와 코스 정보를 찾기 어려움', '소요 시간과 난이도를 알기 어려움',
     '날씨·바람·안개 등 현장 상황을 미리 알기 어려움', '화장실·편의시설 정보가 부족함',
     '탐방로 통제·폐쇄 정보를 몰라 헛걸음함', NONE]);

  addCheckbox_(form, 'Q9. 여행 앱에 가장 필요하다고 생각하는 기능은 무엇인가요? (최대 2개 선택)',
    ['실시간 버스·택시·주차 정보', '날씨에 따라 바꿔 주는 맞춤 일정 추천',
     '현지인이 검증한 맛집·명소 추천', '오름·올레길 코스와 통제 정보',
     '예약·대기 현황 한곳에서 확인', '다국어 안내 및 번역'],
    true, 2);

  // 3부. 자유 의견 (선택 사항)
  form.addParagraphTextItem()
    .setTitle('Q10. 제주 여행 중 겪은 불편이나 앱에 바라는 점을 자유롭게 적어 주세요. (선택 사항)')
    .setRequired(false);

  Logger.log('편집 주소: ' + form.getEditUrl());
  Logger.log('응답 주소: ' + form.getPublishedUrl());
  Logger.log('아직 게시하지 않았습니다. 편집 화면 오른쪽 위의 [게시]를 눌러야 응답을 받을 수 있습니다.');
}

/** 객관식(하나만 선택). withOther가 true이면 '기타' 직접 입력 칸을 붙인다. */
function addChoice_(form, title, options, withOther) {
  var item = form.addMultipleChoiceItem().setTitle(title).setRequired(true);
  var choices = options.map(function (o) { return item.createChoice(o); });
  item.setChoices(choices);
  if (withOther) item.showOtherOption(true);
  return item;
}

/** 체크박스(복수 선택). maxSelect가 있으면 그 개수까지만 고르도록 제한한다. */
function addCheckbox_(form, title, options, withOther, maxSelect) {
  var item = form.addCheckboxItem().setTitle(title).setRequired(true);
  var choices = options.map(function (o) { return item.createChoice(o); });
  item.setChoices(choices);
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
