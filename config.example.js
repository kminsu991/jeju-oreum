// AI 연결 설정 견본 — 이 파일을 config.js로 복사해서 쓰세요. (config.js는 .gitignore로 GitHub에 올라가지 않습니다)
//
// ⚠ 이 저장소는 공개(public)입니다. API 키·비밀번호를 여기에 절대 적지 마세요.
//    키는 '내 서버(프록시)'에만 두고, 이 파일에는 그 서버 주소(endpoint)만 적습니다.
window.AI_CONFIG = {
  // 연결 스위치. false면 AI를 부르지 않고 규칙 추천만 보여 줍니다. (지금: 연결 안 함)
  enabled: false,

  // AI 요청을 받아 줄 내 서버 주소 (예: "https://내-서버/recommend"). 비워 두면 연결 안 함과 같습니다.
  // 서버가 지켜야 할 약속은 docs/AI연결구조.md의 '서버와 주고받는 형식'을 보세요.
  endpoint: "",

  // 서버가 사용할 AI 모델 이름 (서버가 무시해도 됨)
  model: "",

  // 이 시간(밀리초) 안에 답이 없으면 규칙 추천으로 대신합니다.
  timeoutMs: 15000,

  // 고정 지시(시스템 프롬프트) 파일 위치
  systemPromptPath: "prompts/system-prompt.md",

  // AI에게 보낼 오름 데이터 파일 위치(참고용 — 지금 화면은 같은 내용을 파일 안에 담고 있음)
  dataPath: "oreums.json"
};
