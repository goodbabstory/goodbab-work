# 꽃밥워크

꽃밥이야기 사내 업무공유·소통 앱이에요.
👉 **https://goodbabstory.github.io/goodbab-work/**

- **PC**: 왼쪽 메뉴가 있는 웹사이트 화면
- **휴대폰**: 같은 주소로 들어가면 아래 탭 메뉴가 있는 미니 화면으로 자동으로 바뀌어요.
  홈 화면에 추가하면 카톡처럼 아이콘을 눌러 바로 열 수 있어요. (더보기 → 홈 화면에 추가하기)

## 할 수 있는 일
| 메뉴 | 내용 |
|---|---|
| 대시보드 | 오늘 매출, 결재할 문서, 내 프로젝트, 내 업무, 다가오는 일정, 최근 소식 |
| 프로젝트 | 프로젝트 만들기·초대·즐겨찾기, 피드에 글/업무/일정 올리기, 댓글, 상단고정 |
| 전체 업무 | 참여한 프로젝트의 업무를 상태별(요청·진행·완료·보류)로 모아보기 |
| 금일 매출 | **업무일지에 적은 매출이 자동으로** 매장별로 모여요. 최근 7일 그래프, 카톡 공유용 복사 |
| 캘린더 | 단체 일정(모두에게 보임)과 개인 일정(나만 보임), 프로젝트 일정도 함께 보여요 |
| 전자결재 | 품의서·지출결의서·구매요청서·휴가신청서 등, 결재선 순서대로 승인/반려 |
| 채팅 | 회사 전체방 + 프로젝트마다 채팅방 |
| 업무일지 | 누르면 업무일지 사이트(flowerrice)가 열려요 |

## 로그인
- **업무일지와 같은 아이디·비밀번호**로 로그인해요. 계정은 업무일지 관리자 화면에서 만들어요.
- 로그인 화면의 **체험판으로 둘러보기**는 예시 데이터로 화면을 미리 보는 기능이에요. 이 브라우저에만 저장돼요.

## 처음 한 번: Firebase 규칙 추가 (꼭 해 주세요)
꽃밥워크는 업무일지와 같은 Firebase(**flowerrice**)를 쓰고, 데이터는 `work_`로 시작하는 칸에 따로 저장해요. 업무일지 데이터는 읽기만 해요.

Firebase 콘솔 → Firestore Database → **규칙** 탭에서, 기존 규칙은 그대로 두고
`match /databases/{database}/documents {` 바로 아래에 다음을 **추가**한 뒤 **게시**해 주세요.

```
    // ── 꽃밥워크 ──
    function workUser() {
      return request.auth != null
        && exists(/databases/$(database)/documents/users/$(request.auth.uid))
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.active != false;
    }
    match /work_projects/{id}  { allow read, write: if workUser(); }
    match /work_posts/{id}     { allow read, write: if workUser(); }
    match /work_events/{id}    { allow read, write: if workUser(); }
    match /work_approvals/{id} { allow read, write: if workUser(); }
    match /work_msgs/{id}      { allow read, write: if workUser(); }
    // 직원 목록(참여자 초대·결재선 고르기)에 필요해요
    match /users/{uid}         { allow read: if workUser(); }
```

> 규칙을 넣기 전에 로그인하면 화면 위에 빨간 안내가 떠요.
> 매출은 업무일지 규칙을 그대로 따라요. 관리자·임원은 모든 매장, 직원은 자기 매장만 보일 수 있어요.

## 설정 바꾸기 (`config.js`)
앱 이름, 회사 이름, 업무일지 주소, Firebase 설정, 매장 목록, 결재 문서 종류가 모두 이 파일에 있어요.
**다른 회사용으로 복사할 때는 이 파일만 바꾸면 돼요.** (그 회사용 Firebase 프로젝트를 새로 만들어 넣어 주세요)

## 파일
- `index.html`: 페이지 틀
- `app.js`: 화면과 기능 전부
- `app.css`: 디자인 (760px 이하에서 휴대폰 화면으로 바뀌어요)
- `config.js`: 회사별 설정
- `sw.js`, `manifest.json`: 휴대폰 홈 화면 앱 설정

## 아직 안 된 것 (다음 단계)
- 파일·사진 첨부 (Firebase Storage 연결 필요)
- 새 글·결재 알림을 휴대폰 푸시로 받기
- 비공개 프로젝트를 Firebase 규칙에서도 막기 (지금은 화면에서만 숨겨요)
