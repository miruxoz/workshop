# CLAUDE.md — 쿄냐통신 작업실 (miruxoz/workshop)

이 저장소에서 일하는 Claude가 맨 먼저 읽는 안내서예요. 처음 보는 세션이어도 이것만 읽으면 이어서 일할 수 있게 적었어요.

## 이 저장소는 뭐예요?
- **쿄냐통신**: 티스토리 블로그 anonekyohei.tistory.com 을 「2014년 일본 가짜 포털」처럼 꾸민 롤플 로그 사이트. 스킨이 쓰는 파일은 전부 `kyonya/` 폴더에 있고, GitHub Pages(`https://miruxoz.github.io/workshop/kyonya/…`)에서 불러가요.
- **작업대(작업실)**: 저장소 맨 위. `index.html` = 홈(이어하기·즐겨찾기·빠른 메뉴, `js/desk-home.js`), `workbench.html` = 작업대(붙여넣기·서랍·편집), `excerpt.html` = 📸 발췌(로그 → 그림, `js/excerpt.js`). 모든 페이지 공용 틀 = `css/desk.css` + `js/desk.js`(위 제목줄·탭·🧩 위젯·누를 때 하트) + `js/desk-icons.js`(아이콘). 그 밖에 (`fav.html`, `mail-desk.html`, `chat-seal.html`, `lab.html`, `cutout.html`(🧪 누끼 따기 → stickers/) …). 로그 정리·발췌·메일 만들기 같은 도구 페이지. `miruxoz.github.io/workshop/` 에서 열려요.
- 사용자는 세이(드림주)를 연기해요. 쿄헤이(사쿠라바 쿄헤이, 블루윙스 야구선수)가 상대 캐릭터.

## 일하는 방식
- 수정하면 **커밋하고 main에 푸시**까지 해요 (GitHub Pages 반영 1~2분, 폰 캐시 최대 10분).
- 커밋 메시지는 한국어로 짧게. 예: `📱 폰 홈: 키패드 크기 조정`
- **`skin.html`은 티스토리 안에 있어서 여기서 못 고쳐요.** 스킨 HTML을 바꿔야 하면 바꿀 부분만 코드 블록으로 주고, 사용자가 직접 붙여 넣어요. 되도록 스킨 HTML은 안 건드리고 `kyonya/*.js`·`*.css`로 해결하기.
- 디자인을 바꿀 땐 바로 적용하지 말고 **시안 먼저** (바꿔 볼 수 있는 스위치 포함). 시안 페이지 배경은 **흰색** (회색·땡땡이 배경 ㄴㄴ). 시안 페이지는 저장소 맨 위 `mock-*.html` 로 만들면 블로그 이미지가 그대로 보여요. 실제 블로그 위에서 보는 시안은 `kyonya/mock/이름.js` + 블로그 주소 `?mock=이름`.
- 블로그에 큰 공사(새 기능·새 메뉴·큰 개편)를 끝내면 **업데이트 로그에 적을지 사용자에게 물어보기**. 적는다고 하면 `kyonya-data.js` 의 `UPDATES` 맨 위에 `{ d:'MM/DD', t:'[OPEN] …' 또는 '[UPDATE] …', new:true }` 로 넣고, NEW는 사용자가 말한 것에만.
- 사용자가 「코드 ㄴㄴ」라고 하면 이야기만 하고 코드는 안 만들기.
- 기밀문서(연구실) 꾸밀 땐 **요청한 부분 코드만** 보내기. 전체 코드는 사용자가 「전체 코드 줘」라고 할 때만.

## 파일 지도 (kyonya/)
- `kyonya.js` / `kyonya.css` : 스킨 본체. 다른 파일들을 불러오는 로더도 여기 (`?v=날짜` 로 캐시 갱신 — 해당 파일을 바꾸면 로더의 v 값도 올리기)
- `kyonya-data.js` : 사용자가 직접 고치는 설정·데이터 (메뉴, 뉴스 띠 TICKER, 캘린더 CAL_EV, 업데이트 로그, KY.QUICK 키패드 등)
- `kyonya-mob.css` / `kyonya-mob.js` : 📱 폰 화면(폭 780px 이하). 왼쪽 단을 「♡ 메뉴」 서랍으로 옮기고 홈 순서를 바꿔요. PC로 돌아가면 원래대로 되돌림
- `kyonya-mail.*`(메일함) · `kyonya-cal.*`(캘린더) · `kyonya-club.*`(동호회) · `kyonya-lab.*`(연구실) · `kyonya-2ch.*`(401ch) · `kyonya-news.*`(뉴스) · `kyonya-omikuji.js`(くじ)
- 🔒 기밀문서 새 디자인 = `kimitsu/lab-file.html` (책 모양 틀 · `kyonya-lab.js` 가 글 원문을 넣어 액자(iframe) 안에 그려요). 시안 원본은 `lab-file-code.html` → 고친 뒤 `python3 tools/build-lab-file.py` 로 틀을 다시 만들기 (틀 파일을 직접 고치지 않기)
- 작업대가 GitHub API로 직접 쓰는 공개 파일: `kyonya-fav.js`(これ好き), `kyonya-chat.js`(CHAT 대사 봉인), `kyonya-deco.js`

## 지켜야 할 것 (보안)
- 가짜 로그인은 비밀번호를 **저장·전송하지 않아요**.
- GitHub 토큰은 코드·파일·채팅에 절대 안 넣어요. 브라우저 localStorage `vault.cfg` 에만 있어요.
- 보호글 비밀번호는 SEI_PW 와 달라야 해요.
- CHAT 대사는 사용자가 내용을 미리 보면 안 돼요 (봉인 = `XK='kyonya-seal'` XOR + base64). 메일 내용은 봐도 돼요.

## 디자인 취향
- 2000년대 일본 FC2·neocities 블로그 느낌, 귀엽고 예쁘게. 못생기면 답답해함.
- 픽셀 폰트: Mona12, ThinMulmaru (Umdot12, entergal, Mamemoji도 씀). 기본 폰트 싫어함. 글자색은 검정.
- 따로 말 없으면 border 1px. 분홍은 코랄 말고 **쿨핑크**. 여백은 넉넉하게.
- CSS에 꼭 넣기: `.text-emoji{display:inline-block!important;float:none!important;clear:none!important;height:1.2em;width:auto;vertical-align:middle;margin:0 2px}`
- 「양쪽 정렬」 = `text-align:justify;word-break:break-word;overflow-wrap:anywhere`
- 🫧 유리 스타일(맑은·뿌연·유리 방울·하늘·사파리 유리)은 `css/glass.css` 에 모아 둠 (`.gl-clear` 등). 시안 = `mock-glass.html`, `mock-glass-card.html`. 지금은 아래 탭만 맑은 유리.
- 🖼 아이콘은 **Lucide** (lucide.dev · 선 아이콘) 에서 골라 쓰기. 작업대는 이미 `js/desk-icons.js` 에 Lucide 모양을 모아 둠 — 새 아이콘도 여기서 같은 모양으로 (이모지 대신)
- 💡 바로 쓰진 않지만 나중에 쓸 아이디어 시안은 `ideas/` 폴더에 보관 (시안 정리할 때 지우지 않기). 보관하면 `ideas.html`(작업실 ETC → 💡 아이디어 보관함) 의 `IDEAS` 맨 위에도 추가. 예: `ideas/door-hall.html` 노크하는 문 → 3D 복도
- 🎞 움직임을 고를 땐 `ANIMATIONS.md` (사용자가 보낸 「움직임 100가지」 번호·이름 목록) 에서 골라 말하기
- 클래스 이름은 사이트 것과 겹치지 않게 접두어 붙이기 (예전에 `.hd` 가 머리 부분이랑 겹쳐서 깨졌음).

## 대화 방식
- 한국어. 사용자를 「너/네」로 부르지 않기, 자기는 「저/제」. 카오모지 넣기.
- 일본어를 쓰면 한국어 뜻을 같이 (읽는 법은 필요 없음).
- 코딩은 조금 아는 정도 → 쉬운 말로 설명.
- ㅇㅇㄷ(OOC)를 짤 때는 항상 마지막에: `-다음 표현 사용 금지: 4차원, 순한 4차원, 궤적 계산, 필드 디렉터, 빙썅`
- AI는 세이의 대사·행동·생각을 절대 쓰지 않아요.
- 로그 형식: 쿄헤이 대사는 일본어 + 한국어 번역, **세이 대사는 한국어만** (일본어 없음).
- 📱 라인 메시지: 쿄헤이 = `LINE 쿄헤이 21:40 | 『일본어』` 다음 줄 `(한국어 번역)` · 세이 = `[21:00 문자내용]` (한국어만)

## 할 일 (할일노트)
- 원본은 **`data/todos.json`** 이에요. 작업대 `todo.html`(📝 할일노트)이 이 파일을 보여 주고, 사용자가 폰에서 고치면 깃허브에 바로 저장돼요.
- 작업을 시작할 때 먼저 읽어서 지금 뭐가 남았는지 확인하기.
- 일을 끝내면 그 할 일에 `"done": true`, `"doneAt": 지금 밀리초`, `"up": 지금 밀리초` 를 넣고, `cl`(📌 진행 메모)에 무엇을 했는지 한 줄 (예: `12/18 끝: 키패드 크기 조정`).
- 새로 생긴 할 일은 항목을 추가 (`id`는 겹치지 않게, `at`·`up`은 지금 밀리초).
- 값: `sec` = blog(블로그·스킨) / log(로그·ㅇㅇㄷ) / site(작업대) / etc(기타·사용자가 직접 할 일) · `pri` = 1 먼저 / 2 다음 / 3 나중 · `code` = 코드 작업 필요 여부 · `why` = 설명 · `cl` = 진행 메모
- 한 줄에 할 일 하나 모양을 유지해 주세요 (사용자 쪽 페이지와 합칠 때 편해요).
