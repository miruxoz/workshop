# 🎀 기밀문서 틀 (kimitsu 폴더)

> 📕 12/31~ 새 양식 글은 **`lab-file.html`** (책 모양 새 디자인)로 그려요. 저장소 맨 위 `lab-file-code.html` 을 고친 뒤 `python3 tools/build-lab-file.py` 로 만들어요. 아래 `main.html` 을 `"use": true` 로 저장하면 그게 먼저예요.

블로그 연구실 › 機密文書(새 양식 글)를 내 마음대로 꾸미는 틀이에요. 관찰일지 틀(journals 폴더)과 같은 방식이에요.

- 고치는 곳: 작업대 **🎀 기밀문서 틀** (`kim-tpl.html`). 고치면 예시 보고서로 바로 미리 보여요.
- 틀 파일: `kimitsu/main.html` · 미리보기 예시: `kimitsu/sample.txt`
- `"use": true` 로 저장해야 블로그에 이 틀이 나와요. `false` 면 지금 기본 디자인 그대로예요.
- 옛 양식 글(감정선 흐름 · 트리거 · 동료 증언 조서 …)은 틀과 상관없이 옛 모양 그대로예요.

## 파일 모양
```html
<!-- name: 이름 -->
<script type="application/json" class="tpl-data">{"use": true}</script>
<div> … {{빈칸}} … </div>
<style> … </style>
```
- 틀은 블로그와 따로 떨어진 「그림자 상자」 안에 그려져요 → 클래스 이름이 블로그랑 겹쳐도 괜찮아요.
- 글꼴은 `@font-face` 를 `<style>` 안에 써도 돼요 (자동으로 바깥에 등록해요). Mona12 · Umdot12 · ThinMulmaru 등 블로그 글꼴은 그냥 써도 돼요.
- 그림 주소는 `https://miruxoz.github.io/workshop/…` 처럼 전체 주소로 써 주세요.

## 규칙
- `{{이름}}` = 그 칸 내용 · 점으로 들어가요 (`{{head.title}}`)
- `{{#목록}} … {{/목록}}` = 항목 수만큼 되풀이 (안에서는 항목의 칸 이름만 쓰면 돼요)
- `{{#has.칸}} … {{/has.칸}}` = 그 칸이 있을 때만 · `{{^has.칸}} … {{/has.칸}}` = 없을 때만
- `{{#이름}}` 안에 **같은 이름**을 또 열면 안 돼요
- 글 속 `==형광펜==` → `<mark>` · `(추측)` → `<em class="kg">(추측)</em>`
- **누르면 바뀌는 것**: 누르는 쪽 `data-pick="무리" data-key="값"` · 바뀌는 쪽 `data-for="무리" data-key="값"` → 같은 무리에서 같은 값만 `class="on"` 이 붙어요 (탭 · 뇌 칸 · 몸 점 · 아무거나)
- **목차 이동**: `data-go="아이디"` 를 누르면 `id="아이디"` 인 곳으로 스르륵

## 머리 · 공통
| 빈칸 | 내용 |
|---|---|
| `{{head.title}}` | 제목 (04月 23日 …) |
| `{{head.range}}` | 분석 범위 |
| `{{head.level}}` `{{head.levelJa}}` | 위험 등급 (경계) · 일본어 (警戒) |
| `{{head.stage}}` | 호감도의 현재 단계 |
| `{{uid}}` | 글마다 다른 글자 (라디오 이름 겹치지 않게) |
| `{{report.name}}` `{{unc.name}}` | 탭 이름 (감정선 분석 보고서 · 무의식 열람) |
| `has.report` `has.unc` `has.both` `has.level` `has.stage` | 보고서 있음 · 무의식 있음 · 둘 다 · 등급 · 단계 |

## 📄 감정선 분석 보고서 (`report.`)
| 칸 | 빈칸 | has |
|---|---|---|
| 한 줄 총평 | `{{report.summary}}` | `has.summary` |
| 타임라인 | `{{#report.timeline}} {{start}} {{end}} {{#marks}}{{t}} {{pos}}(왼쪽에서 %){{/marks}} {{/report.timeline}}` | `has.timeline` |
| 터닝포인트 | `{{#report.turning}} {{t}}(T730) {{b}}(순간) {{p}}(의미) {{/report.turning}}` | `has.turning` |
| 감정 지표 | `{{#report.emotion}} {{name}} {{val}}(숫자) {{cmt}} {{top}}(제일 높은 것만 top) {{/report.emotion}}` | `has.emotion` |
| 핵심 욕구와 두려움 | `{{report.want}}` `{{report.fear}}` | `has.wantfear` |
| 핵심 심리 | `{{#report.core}} {{n}}(01) {{no}}(1) {{b}}(명제) {{p}}(해석) {{/report.core}}` | `has.core` |
| 내면의 충돌 | `{{#report.conflict}} {{a}} {{b}} {{aWin}} {{bWin}}(이긴 쪽 win) {{text}} {{/report.conflict}}` | `has.conflict` |
| 방어기제 | `{{#report.defense}} {{name}} {{text}} {{/report.defense}}` | `has.defense` |
| 애착 유형 | `{{report.attach.type}}` `{{report.attach.text}}` `{{#report.attach.opts}} {{name}} {{on}} {{/report.attach.opts}}` | `has.attach` |
| 분기점 | `{{#report.branch}} {{n}} {{sit}}(상황) {{skip}}(하지 않은 선택) {{pick}}(실제로 한 선택) {{mean}}(의미) {{/report.branch}}` | `has.branch` |
| (옛) 하지 않은 것 | `{{#report.undone}} {{n}} {{b}} {{p}} {{/report.undone}}` | `has.undone` |
| 무의식 신호 | `{{#report.signal}} {{n}} {{b}} {{p}} {{/report.signal}}` | `has.signal` |
| 거짓말 | `{{#report.lies}} {{n}} {{lie}} {{truth}} {{/report.lies}}` | `has.lies` |
| 만약 | `{{#report.ifs}} {{q}} {{a}} {{/report.ifs}}` | `has.ifs` |
| 호감도 | `{{#report.affection}} {{k}} {{v}} {{/report.affection}}` | `has.affection` |
| 분석관 소견 | `{{#report.analyst}} {{text}} {{/report.analyst}}` | `has.analyst` |
| 처방 | `{{report.rx}}` · 번호 `{{report.rxNo}}`(0423) | `has.rx` |

## 🧠 무의식 열람 (`unc.`)
| 칸 | 빈칸 | has |
|---|---|---|
| 한 줄 총평 | `{{unc.summary}}` | `has.uSummary` |
| 관계 키워드 | `{{#unc.keywords}} {{text}} {{/unc.keywords}}` · 하고 싶은 말 `{{unc.whisper}}` | `has.keywords` `has.whisper` |
| 머릿속 점유율 | 그림 `{{unc.brain.svg}}` · `{{#unc.brain.items}} {{i}}(0부터) {{no}} {{name}} {{val}} {{cmt}} {{lv}}(b0~b3 큰 순서) {{on}}(처음 것만 on) {{/unc.brain.items}}` | `has.brain` |
| 몸이 기억하는 것 | 그림 `{{unc.body.svg}}` · `{{#unc.body.items}} {{i}} {{no}} {{part}} {{feel}} {{on}} {{/unc.body.items}}` | `has.body` |
| 세이 사용설명서 | `{{#unc.manual}} {{n}} {{sig}}(신호) {{mean}}(의미) {{/unc.manual}}` | `has.manual` |
| 메모 | `{{#unc.memo}} {{title}} {{time}} {{text}} {{/unc.memo}}` | `has.memo` |
| 계획 | `{{#unc.plan}} {{when}} {{what}} {{/unc.plan}}` | `has.plan` |
| 검색 기록 | `{{#unc.search}} {{time}} {{q}} {{/unc.search}}` | `has.search` |
| 미발송 메시지 | `{{#unc.msg}} {{to}} {{time}} {{text}} {{status}} {{cls}}(del·tmp·can) {{/unc.msg}}` | `has.msg` |
| 위시리스트 | `{{#unc.wish}} {{label}} {{#items}}{{text}}{{/items}} {{/unc.wish}}` | `has.wish` |
| 수면 기록 | `{{unc.sleep.at}}` `{{unc.sleep.toss}}` `{{unc.sleep.wake}}` `{{unc.sleep.q}}` · `{{#unc.sleep.opts}} {{name}} {{on}} {{/unc.sleep.opts}}` | `has.sleep` |
| 꿈 기록 | `{{unc.dream}}` · 해당 없음일 때 | `has.dream` · `has.dreamNone` |

### 뇌 · 몸 그림 꾸미기 (svg 안)
- 뇌 칸: `.rg` (빈 칸은 `.rg.empty`) · 크기 순서 `.b0` `.b1` `.b2` `.b3` · 고른 칸 `.on` · 칸 모양 `.rg path` · 글자 `.rg text`
- 몸 점: `.dt` · 고른 점 `.dt.on` · 동그라미 `.dt circle` (누르는 넓은 곳은 `.dt circle.hit`) · 숫자 `.dt text`
- 색은 `fill` · 선은 `stroke` · 선 굵기는 `stroke-width` 로 바꿔요
