// ─────────────────────────────────────────────
// 꽃밥워크 기본 설정 — 회사마다 다른 것은 모두 여기에 있어요.
// 다른 회사용으로 복사할 때는 이 파일만 바꾸면 돼요.
// ─────────────────────────────────────────────
self.WORK_CONFIG = { // (self = 페이지와 알림용 서비스워커 모두에서 읽혀요)
  appName: "꽃밥워크",
  company: "꽃밥이야기",
  version: "0.14",

  // 업무일지 사이트 (메뉴의 '업무일지'를 누르면 열려요). 없으면 "" 로 두면 메뉴가 숨겨져요.
  worklogUrl: "https://yeri099-oss.github.io/flowerrice/",

  // 로그인·데이터 저장소 (업무일지와 같은 Firebase). 웹사이트에 공개되는 값이라 괜찮아요.
  // null 로 두면 체험판(내 브라우저에만 저장)으로만 열려요.
  firebase: {
    apiKey: "AIzaSyDi5emj2AxYcLOslOWkdjSlN8oxZGNR1M0",
    authDomain: "flowerrice.firebaseapp.com",
    projectId: "flowerrice",
    storageBucket: "flowerrice.firebasestorage.app",
    messagingSenderId: "151465894530",
    appId: "1:151465894530:web:e4286a07d0075138c7ca9b",
  },
  // 앱을 닫아도 오는 알림(푸시)용 키: Firebase 콘솔 → 프로젝트 설정 → 클라우드 메시징 → 웹 푸시 인증서의 '키 쌍'
  vapidKey: "BPs08nn8zqrjRRERpKRYChvQ6s7S_Er4BM-Nakv-lE3ZEpyVHX3fQdCyVkbyKReA6tBWAs67hm7bIjlJ9thYHHk",

  // 업무일지 로그인 아이디가 Firebase에 등록된 형식 (업무일지와 같아야 해요)
  emailDomain: "@flowerrice.example.com",

  // 매출을 보여줄 사업장 (id는 업무일지의 사업장 id와 같아야 해요)
  stores: [
    { id: "pida", name: "꽃밥에피다", sub: "인사동식당" },
    { id: "bojagi", name: "보자기꽃밥", sub: "북촌식당" },
    { id: "market", name: "꽃밥마켓", sub: "북촌마켓" },
  ],

  // 전자결재 문서 종류
  approvalTypes: ["품의서", "지출결의서", "구매요청서", "휴가신청서", "업무보고서"],
};
