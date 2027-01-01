/* =========================================================
   쿄냐통신 — kyonya-data.js
   ✏️ 글·문구는 전부 여기서만 고치면 돼요 (코드는 kyonya.js)
   ========================================================= */
var KY = {

    /* 📝 성향글 창 (홈 「이쪽」) */
  SEI: {
    pic: 'https://www.lejlart.com/mypixel/nyan_strawbshort.gif',
    name: '야옹이',
    lines: [
      '成人 | 극온리 | 극이입',
      '1T1D 유지 중. 동일한 배려 바랍니다.<br>배려는 사쿠라바 쿄헤이로 부탁드려요.',
      '퍼펙트게임 전원 동담불가'
    ]
  },

  /* 🗺 메뉴 설명 창 (홈 「여기」) · '준비 중'이라고 쓰면 흐린 글자 */
  GUIDE: [
    ['📌 메인 메뉴', [
      ['블루윙스 선수 명감', '처음 왔다면 여기부터! 세계관이랑 선수들을 가볍게 소개해요'],
      ['아카이브', 'RP 로그 보관함'],
      ['NEWS', '요코하마 근처 스포츠·연예·생활 소식'],
      ['401채널', '익명 게시판 (´・ω・｀)'],
      ['블로그', '쿄헤이 · 세이의 비공개 블로그 (FC2)'],
      ['수첩', '준비 중'],
      ['WIKI', '준비 중'],
      ['놀아볼까?', '준비 중']
    ]],
    ['🔬 연구실', '쿄헤이 연구원(자칭)의 연구실. 관찰일지, 실험 보고서, 학회 논문, 직접 편찬한 사전 등'],
    ['☎ 고객센터', '방명록']
  ],

  /* 티스토리 카테고리 이름 (블로그에 만든 이름과 똑같이) */
  CAT: {
    news:  'にゃにゃニュース',
    sub:   { sports:'スポーツ', ent:'エンター', life:'生活' },
    micro: 'ひとりごと'
  },
  /* 새 소식에 붙는 카테고리 딱지 [보여줄 이름, 색(p분홍/m민트/l보라/빈칸=하늘)] */
  CAT_LABEL: {
    'にゃにゃニュース': ['뉴스','l'],
    'ひとりごと':       ['한마디','p']
  },

  /* 헤더 상태 줄 */
  DDAY_START: '2026-03-27',          /* 쿄냐 1일째 날짜 (D+ 자동 계산) */
  ONLINE: [ ['<img class="text-emoji" src="https://i.imgur.com/Sp6HITL.gif" />','kyohei','방금'], ['<img class="text-emoji" src="https://i.imgur.com/qyDkStE.gif" />','sei','3분 전'] ],   /* 접속 중 목록 [아이콘, 아이디, 시간] */

  /* 흐르는 띠 */
  TICKER: '[갱신] 쿄냐통신 오픈! ♥ 방명록은 고객센터로 ',

  /* 갱신내역 (위가 최신) — new:true 면 NEW 딱지 */
  UPDATES: [
    { d:'12/22', t:'[OPEN] 블로그', new:true },
    { d:'12/22', t:'[OPEN] 쿄헤이 폰', new:true },
    { d:'12/21', t:'[UPDATE] 로그 아카이브 본문 기능 추가 · 최적화', new:true },
    { d:'12/08', t:'[UPDATE] 메일, CHAT' },
    { d:'12/07', t:'[UPDATE] 홈 위젯, 캘린더' },
    { d:'12/04', t:'[OPEN] 동호회'},
    { d:'12/01', t:'[OPEN] 캘린더'},
    { d:'11/30', t:'[UPDATE] 연구실 기밀 문서 · 성향글 등'},
    { d:'11/29', t:'[OPEN] 로그 아카이브 오픈 · 연구실 오픈 · NEWS 오픈 · 카테고리 전체 정비'},
    { d:'11/28', t:'[キョニャ★通信 OPEN!] 홈 화면 디자인 완성 · 박수, 투표 기능 업데이트 · 401ch 카테고리 오픈 · 방명록 완성' }
  ],

  /* 인기 검색어 [검색어, 변동] — 변동: '▲2' / '-' / 'NEW' */
  HOT: [ ['세이 귀여움','▲2'], ['관찰일지','-'], ['쿄헤이 주접','NEW'], ['교환일기 벌칙','▲1'], ['블루윙스','-'] ],

  /* ---------- 가짜 로그인 ---------- */
  SEI_PW: 'nyanya',   /* 세이 로그인 비밀번호 — 다른 데서 쓰는 진짜 비번 절대 금지! */
  /* 🔑 로그인 실패 · 로그아웃 팝업 문구 */
  LOGIN_FAIL:"<img class='text-emoji' src='https://static.tumblr.com/rltvkjt/Kldlnxii1/marcadores19.gif' /> 로그인 실패!<br>쿄헤이가 수상한 눈빛으로<br>바라보고 있습니다...",
  LOGOUT_MSG:'또 놀러 와!',
  USERS: {
    kyohei: { name:'쿄헤이', av:'<img class="text-emoji" src="https://i.imgur.com/Sp6HITL.gif" />', grade:'👑 관리자', pt:9999, hint:'사쿠라바 쿄헤이 (관리자)',
      welcome:"<img class='text-emoji' src='http://i12.photobucket.com/albums/a213/superkate_2468/favicon-2ico-1.gif' /> 쿄헤이 님 어서오세요!<br>∧＿∧<br>( ¬᎑¬ )つﾞ☆<br>と_,、⌒) )<br>⠀⠀（_ ﾉﾉ`)", icon:'',
      blog:'/category/ブログ/恭平の日記', chatWith:'sei',
      mails:[ {from:'세이',sub:'ㅇ',date:'11/21',body:'ㅇ'},
              {from:'운영팀',sub:'[경고] 관찰일지 업로드 빈도가 너무 높습니다',date:'11/20',body:'관리자님, 하루 12회 업로드는 서버에 무리가 갑니다.<br>세이 사진 용량도 줄여 주세요.<br>그리고 공지사항에 세이 자랑 쓰지 마세요. 이번이 7번째 경고입니다.'} ] },
    sei: { name:'세이', av:'<img class="text-emoji" src="https://i.imgur.com/qyDkStE.gif" />', grade:'⭐ VIP 회원', pt:520, hint:'히비 세이 (VIP)',
      welcome:"세이 계정으로 로그인 완료!<br>∧,,,∧<br>(&nbsp;&nbsp;̳• · • ̳)<br>/&nbsp;&nbsp;&nbsp;&nbsp;づ♡", icon:'',
      blog:'/category/ブログ/せいの日記', chatWith:'kyohei',
      mails:[ {from:'쿄헤이',sub:'세이야아아아 💕💕💕 연습 끝났어!!!!',date:'11/21',body:'세이야 🥺💕 나 방금 연습 끝났는데 오늘 블로킹 진짜 잘 됐거든?? 🏐✨ 근데 그거보다 중요한 거 있잖아… 오늘 아침에 세이가 내 후드티 입고 나간 거 🫠🫠🫠 나 그거 보고 하루 종일 집중 못 했어 진짜로 😭😭 감독님이 왜 웃냐고 했는데 세이 생각나서라고 할 수가 없었어 ㅠㅠㅠ 아무튼 편의점 들를 건데 뭐 먹고 싶어?? 푸딩? 푸딩이지?? 🍮🍮 두 개 살게!! 아니 세 개!!! 💕💕💕'},
              {from:'쿄헤이',sub:'ㅇ 이 무슨 뜻인지 3시간 고민함 🤔💭',date:'11/20',body:'세이야… ㅇ 은 좋다는 뜻이지?? 🥹 응의 줄임말이니까 YES 맞지?? 💕 나 팀원들한테 다 물어봤는데 다들 모른다고 해서 그냥 좋다는 뜻으로 해석하기로 했어!!! 🎉🎉 고마워 세이야 나도 좋아 💕💕💕💕💕'},
              {from:'쿄헤이',sub:'(자니…?) 🌙',date:'11/20',body:'자? 💤 안 자면 답장해 줘… 아니다 자면 푹 자 🥺🌙 세이 잘 자 사랑해 💕 내일 아침에 데리러 갈게!! 🚶‍♂️💨 아 그리고 오늘도 귀여웠어 (매일 하는 말이지만 매일 진심임) 💕💕'} ] },
    guest: { name:'guest', av:'<img class="text-emoji" src="https://mocha.crd.co/assets/images/gallery17/882c3fa6.gif?v=667e73fe" />', grade:'<img class="text-emoji" src="http://lh3.ggpht.com/_NZJzdRm10Y0/TUbe_zmFTKI/AAAAAAAAAek/N1LUyTKL98g/minivariados43.gif" /> 새싹회원', pt:10, hint:'놀러 온 손님용',
      welcome:'guest 님 환영합니다!<br>출석 포인트 10P 지급 ♡', blog:'/category/ブログ', chatWith:'kyohei',
      mails:[ {from:'운영팀',sub:'[쿄냐통신] 회원 가입을 환영합니다',date:'11/20',body:'쿄냐통신 회원이 되신 것을 환영합니다 ♡<br>가입 기념 포인트 10P가 지급되었습니다.<br>※ 쿄헤이 관련 문의는 받지 않습니다.'} ] }
  },
  /* 모두에게 오는 스팸 메일 */
  SPAM: [
    {from:'★당첨★',sub:'축하합니다!! 세이 무표정 해독기에 당첨되셨습니다',date:'11/21',body:'고객님은 쿄냐통신 100만 번째 방문자입니다!!<br>아래 링크를 눌러 경품을 받으세요 → <u>(링크 없음)</u><br><small>※ 쿄헤이는 경품이 아닙니다</small>'},
    {from:'쿄냐쇼핑',sub:'[광고] 쿄헤이 닮은꼴 인형 90% 세일 (오늘만)',date:'11/19',body:'키 192cm 실물 크기!<br>무표정 기능 탑재. 세이를 보면 굳는 기능은 별매입니다.<br><small>수신거부: 불가</small>'}
  ],
  /* 채팅 상대별 말투 [찾을 말, 답장] */

    /* ✅ 투두 — ['할 일', 1] 이면 끝난 일(☑ + 취소선), 0 이면 아직 */
  TODO: [
    ['좋아하는 로그 카테고리 만들기', 0],
    ['성향글 작성', 1],
    ['안내 문구 작성', 1],
    ['수첩, 블로그, 메일, WIKI, 선수명감, OOC용 카테고리', 0],
    ['쿄헤이 폰 화면, 게임 및 부가기능', 0]
  ],

  /* 투표 */
  POLL: { q:'가장 멋진 동물은?', opts:[['<img class="text-emoji" src="https://graphic.neocities.org/barkbark.gif" /> 강아지',128],['<img class="text-emoji" src="https://mypillowfort.net/media5/tumblr_c3ae761030463c4b0d5a8014a1e19a8f_b164b3db_75.gif" /> 고양이',241],['<img class="text-emoji" src="https://i.imgur.com/Jr6FVxq.gif" /> 공룡',9]] },

  /* BGM — src에 mp3 주소를 넣으면 진짜 음악, 비워 두면 삑삑 소리 */
  BGM_LIST: [
    { title:'「♡桃色片想い♡」', yt:'https://youtu.be/IIj6RlHtS9w?si=_J_NyC0sqDiWngnh&t=15' }
  ],

    // ☎ 고객센터 (방명록 페이지)
  CS:{
    op:'야옹이 🐱',          // 상담원 이름
    opFrom:'babyblue',               // ← 블로그 닉네임을 그대로 적어 주세요 (주인 답글 이름이 「야옹이 🐱」로 바뀌어요)
    info:[
      ['窓口','쿄냐통신 고객센터 <span class="cs-stamp">お客様サポート</span>'],
      ['受付時間','<span class="cs-led"></span>24시간 연중무휴 (아마도)'],
      ['担当','야옹이 🐱 (견습 상담원)']
    ],
    faq:[
      ['로그인을 해야 하나요?','로그인하지 않아도 문의를 작성할 수 있습니다.'],
      ['답변은 언제 오나요?','담당자 기분에 따라 다릅니다 (보통 하루 안!)']
    ]
  },

  /* 📓 블로그 속 블로그 (ブログ 카테고리) — 이름·프로필 (prof 비우면 「プロフィールを入力してください」) · av = 글자 또는 그림 주소 */
  BLOG:{
    parent:'ブログ',
    kyo:{ cat:'恭平の日記', title:'kyo41のブログ', desc:'', name:'恭平', prof:'', av:'恭', cnt:'000003', cate:'ひとりごと' },
    sei:{ cat:'せいの日記', title:'せいの日記', desc:'', name:'せい', prof:'', av:'セ', cnt:'000001', cate:'日記' }
  },

  /* 🔗 메뉴 주소 모음 (NAV · MENU 의 link:'이름표' 가 여기서 주소를 찾아가요 · 빈칸 = 준비 중) */
  LINKS:{
    players:'/category/選手名鑑', archive:'/category/アーカイブ', fav:'/category/これ好き',
    blog:'/category/ブログ', seiDiary:'/category/ブログ/せいの日記', kyoDiary:'/category/ブログ/恭平の日記',
    note:'/category/手帳', lab:'/category/研究室', hitori:'/category/ひとりごと',
    club:'/category/同好会',
    ch401:'/category/401ch', wiki:'/category/WIKI', news:'/category/にゃにゃニュース',
    diag:'/tag/診断書', budget:'/tag/家計簿', sched:'/tag/スケジュール',
    members:'/category/お知らせ', seiOnly:'/category/秘密',
    play:'', game:'', album:'', cs:'/guestbook',
    phone:'#kyophone'      // 📱 쿄헤이 폰 (페이지 이동 없이 폰이 열려요)
  
  },
  

    // 📋 1단 메뉴 (왼쪽 Navigation) — 한 줄 = 메뉴 하나 · 순서대로 나와요
   NAV: [
    { t:'블루윙스 선수 명감', link:'players',  ic:'https://yokai.crd.co/assets/images/gallery03/58ed5769.gif?v=b4df531c' },
    { t:'아카이브',           link:'archive',  ic:'https://i.imgur.com/Xq773u8.gif' },
    { t:'블로그',             link:'blog',     ic:'https://static.tumblr.com/rltvkjt/tkjlo4euz/minigif045.gif' },
    { t:'수첩',               link:'note',     ic:'https://i.imgur.com/PXL2Pvp.gif' },
    { t:'연구실',             link:'lab',      ic:'https://i.imgur.com/NMEZj77.gif' },
    { t:'401채널',            link:'ch401',    ic:'https://i.imgur.com/Vho5TMv.jpg', tag:'HOT' },
    { t:'WIKI',               link:'wiki',     ic:'https://i.imgur.com/WDC9dU9.gif' },
    { t:'NEWS',               link:'news',     ic:'http://i11.photobucket.com/albums/a168/evelynregly/minigifs/a_melhornota.gif', tag:'NEW' },
    // (회원전용게시판은 01/01 에 뺐어요 · 되살리려면: { t:'회원전용게시판', link:'members', ic:'https://mocha.crd.co/assets/images/gallery20/f26ad644.gif?v=667e73fe', lock:true },)
    { t:'놀아볼까?',          link:'play',     ic:'https://i.imgur.com/ZKogrD1.gif' },
    { t:'고객센터',           link:'cs',       ic:'https://i.imgur.com/PG9b94a.gif' }
  ],
    MENU: [
    { t:'ホーム', u:'/' },
    { t:'ログ', sub:[ {t:'아카이브',link:'archive'}, {t:'즐겨찾기',link:'fav'}, {t:'수첩',link:'note'}, {t:'연구실',link:'lab'}, {t:'쿄헤이 폰',link:'phone'} ] },
    { t:'コミュニティ', sub:[ {t:'401ch',link:'ch401'}, {t:'동호회',link:'club'}] },
    { t:'情報', sub:[ {t:'뉴스',link:'news'}, {t:'선수 명감',link:'players'}, {t:'WIKI',link:'wiki'} ] },
    { t:'あそびば', sub:[ {t:'게임',link:'game'}, {t:'앨범',link:'album'} ] },
    { t:'お問い合わせ', link:'cs' }
  ],

    LAB:{
    who:[ ['이름','사쿠라바 쿄헤이'], ['직함','주임 연구원 (자칭)'], ['연구 대상','세이'], ['목표','세이 공략 100%'] ]
  },

    // 📺 401채널 (이 카테고리에 들어가면 화면 전체가 2ch로 바뀌어요)
  CH2:{
    cat:'401ch'      // 티스토리 카테고리 이름과 똑같이
    // 게시판 이름·로컬 룰·메뉴·광고를 바꾸고 싶으면 여기에 추가해요 (말씀해 주시면 만들어 드릴게요)
  },

   // 🗓 달력 (2014 이야기 달력)
  //   글 제목 맨 앞에 【2/14】 처럼 이야기 날짜 → 그날에 스티커 (사이트 제목에선 자동으로 지워짐)
  CAL_FROM:[2014,2], CAL_TO:[2014,12],     // 넘길 수 있는 범위 [년,월]
    STORY_START:'2014-02-01',                 // 📅 작품 속 오늘 (글이 하나도 없을 때만 · 글이 있으면 제목의 제일 늦은 날짜로 자동)
  CAL_LINK:'/category/カレンダー',          // 이번 주 띠의 「カレンダー →」
  // 📅 일정 — '날짜':[['짧은 글','마우스 올리면 보일 설명'], …] · 한 날에 여러 개 OK
  CAL_EV:{
    '2014-02-11':[['🎌 건국기념일','공휴일']],
  },
  CAL_STK:{'にゃにゃニュース':'📰','ひとりごと':'💬','':'📝'},   // 카테고리별 스티커 ('' = 그 밖) · gif 주소 넣어도 돼요
  CAL_DAYS:{                                // 매년 같은 날 (월-일): [스티커, 말풍선 내용]
    '2-3':['👹','節分'], '2-14':['🍫','발렌타인'], '2-22':['🐱','猫の日'],
    '1-12':['🎂','료 생일'], '4-1':['🎂','쿄헤이 생일'], '9-14':['🎂','이쿠토 생일'], '12-5':['🎂','타케루 생일'],
    '3-3':['🎎','ひな祭り'], '3-14':['🍬','화이트데이'], '12-25':['🎄','레이 생일 · 크리스마스']
  },
    CAL_EP_COLORS:['#fdeef4','#eaf3fb','#fff8dc','#edf7e8','#f3eefa'],   // 🎞 에피소드 띠: 핑크 → 하늘 → 노랑 → 연두 → 보라
    // 🔢 방문자 카운터 숫자 gif (0~9 순서)
  CNT_DIGITS:['https://i.postimg.cc/XqMhGNk3/image.gif','https://i.postimg.cc/NF1n1hdG/1.gif','https://i.postimg.cc/7P7jv7wV/2.gif','https://i.postimg.cc/DfsRVsn9/3.gif','https://i.postimg.cc/HsgRTxLL/4.gif',
              'https://i.postimg.cc/HsgRTxLw/5.gif','https://i.postimg.cc/xT3782ky/6.gif','https://i.postimg.cc/dVQfTxdz/7.gif','https://i.postimg.cc/W1pyJHgb/8.gif','https://i.postimg.cc/cLDb7BBr/9.gif'],
  // 동글 버전:
  // CNT_DIGITS:['https://i.postimg.cc/zv57Yykr/image.gif','https://i.postimg.cc/rscj2D9K/1.gif','https://i.postimg.cc/wMVVq9Ws/2.gif','https://i.postimg.cc/J7cKcQRS/3.gif','https://i.postimg.cc/jqQvQhsN/4.gif',
  //             'https://i.postimg.cc/X7s8t7Gx/5.gif','https://i.postimg.cc/L6xTG6gS/6.gif','https://i.postimg.cc/zG3jNZTX/7.gif','https://i.postimg.cc/hthrnWV0/8.gif','https://i.postimg.cc/y85TYQTy/9.gif'],

  /* 🩷 스티커 — 여기만 고치고 푸시하면 사이트·미리보기에 같이 붙어요
       at: 어느 칸에 붙일지 (.hd 헤더 / .omj 오미쿠지 / .m-log 업데이트 로그 / .mbk 한마디 / .wrap 사이트 전체 …)
       left·top: 그 칸 왼쪽 위에서 얼마나 떨어질지 (숫자 = px, '37.6%' 처럼 따옴표 안에 % 도 돼요)
       w: 너비 (안 쓰면 원래 크기) · z: 겹침 순서 (안 쓰면 50) */
  STICKERS:[
    { at:'.hd', src:'https://mocha.crd.co/assets/images/gallery25/474b6282.gif?v=667e73fe', left:'37.6%', top:8 },   // 헤더
    { at:'.hd', src:'https://64.media.tumblr.com/tumblr_lkqyv3y43J1qi6qow.gif', left:'9.68%', top:9 },   // 헤더
    { at:'.hd', src:'https://mocha.crd.co/assets/images/gallery25/bd380592.gif?v=667e73fe', left:738, top:61 },   // 헤더: 작은 고양이
    { at:'.omj', src:'https://64.media.tumblr.com/516ee80490eaa51d4121e6441f349315/76d201764927590b-f3/s75x75_c1/ade88cffd523a69b398bc112ec7e767c875d2ca2.gifv', left:165, top:6 },   // 오미쿠지: 마네키네코
    { at:'.m-log', src:'https://64.media.tumblr.com/7c6fdc813780d4ae6900a4af1f782f55/b35f0b146e0351a5-34/s250x400/8d679d9508fe4acd3e82dedf579d8a602aadad96.pnj', left:21, top:14, w:190 },   // 업데이트 로그: 위 장식
    { at:'.m-log', src:'https://64.media.tumblr.com/7c6fdc813780d4ae6900a4af1f782f55/b35f0b146e0351a5-34/s250x400/8d679d9508fe4acd3e82dedf579d8a602aadad96.pnj', left:19, top:195, w:190 },   // 업데이트 로그: 아래 장식
    { at:'.m-log', src:'https://i.pinimg.com/originals/50/91/ec/5091ec6ae637f38943047898531fc5d3.gif', left:-18, top:177, w:120 },   // 업데이트 로그: 자는 고양이
    { at:'.wrap', src:'https://64.media.tumblr.com/5c13a5c5b1f6387f0e1917e43f791159/tumblr_mq9q46aqY31r6m856o1_500.gifv', left:910, top:307, w:80, home:true },   // 사이트 전체 기준
    { at:'.mbk', src:'https://64.media.tumblr.com/dabb628bbc0ab825d79391ba8b2fa45f/7c7c65348bf23477-55/s400x600/46750e267dbb5dd3c2fcd2c9620f9cbe119dcc23.gifv', left:-3, top:-6, w:350 },   // 세이의 한마디
  ],

  /* 패밀리 사이트 */
    FAMILY: [],

    /* 👏 박수 — 구글 Apps Script 웹 앱 주소 (비어 있으면 내 브라우저에만 세요) */
  CLAP_URL: 'https://script.google.com/macros/s/AKfycbxqTGo27UvKbWEqvJlIish-jg2RYkKhboWZ3yC8t_IOqsgHzHHesdAR5FGWfWdnEl7laA/exec',

    // 🍡 오늘의 앙케이트 (선택지는 4개까지 추천)
  //   id: 새 투표를 올릴 때마다 바꾸기 (v1 → v2 …). 바꾸면 표가 0부터 다시 시작
  //   색: p 분홍 / y 노랑 / s 하늘 / l 라벤더 / m 민트 / '' 밀크티
  VOTE:{
    id:'v1',
    q:'최강의 동물은?',
    ops:[['<img class="text-emoji" src="https://i.postimg.cc/Bbnq0TxL/43.gif" /> 강아지','p'],['<img class="text-emoji" src="https://64.media.tumblr.com/7ee29b40fe742c08d0dad0d849ccf9c1/tumblr_inline_mjpodfeM7v1qz4rgp.gif" /> 고양이','y'],['<img class="text-emoji" src="https://i.postimg.cc/ryPJ2h97/57.gif" /> 토끼','s'],['<img class="text-emoji" src="https://i.postimg.cc/2634VHLk/5.gif"/> 공룡','']]
  },
  
};

/* ---------- preview.html 에서만 쓰는 가짜 글 (티스토리에서는 진짜 글을 불러와요) ---------- */
KY.DEMO_RSS = [
  { title:'쿄헤이가 또 내 후드티 입고 나갔다. 소매가 손을 다 덮는다고 좋아하던데 그거 원래 내 거거든.', cat:'ひとりごと', ago:80, img:'https://i.imgur.com/ZKogrD1.gif' },
  { title:'푸딩 맛있었다', cat:'ひとりごと', ago:150, img:'https://i.imgur.com/XU8WpKV.gif' },
  { title:'동물 다큐 보다가 잠들었다. 펭귄 나오는 데까지 기억남.', cat:'ひとりごと', ago:400, img:'https://i.imgur.com/PXL2Pvp.gif' }
];

/* 🎮 게임 화면 상태창 설정 (kyonya-status.js)
   face : 시점 인물 기본 사진 (로그에 ![이름::감정](주소) 가 있어도 이게 먼저예요)
   bg   : ['글자|글자', '사진 주소'] — 장소 칸에 글자 중 하나라도 들어 있으면 그 배경 · 위에서부터 먼저 맞는 것 하나
          맨 끝 ['*', …] = 그 밖의 장소 전부 (주소를 [ ] 로 여러 개 넣으면 장소 이름마다 하나씩 골라요) */
KY.SG = {
  face: {
    '쿄헤이': 'https://miruxoz.github.io/workshop/img/sg/kyohei.jpg',
    '료':     'https://miruxoz.github.io/workshop/img/sg/ryo.jpg',
    '레이':   'https://miruxoz.github.io/workshop/img/sg/rei.jpg',
    '타이가': 'https://miruxoz.github.io/workshop/img/sg/taiga.jpg',
    '이쿠토': 'https://miruxoz.github.io/workshop/img/sg/ikuto.jpg',
    '타케루': 'https://miruxoz.github.io/workshop/img/sg/takeru.jpg'
  },
  bg: [
    ['경기 중|경기중|관중석|응원석', 'https://miruxoz.github.io/workshop/img/place/stadium-game.jpg'],
    ['오키나와 구장|캠프|연습장',     'https://miruxoz.github.io/workshop/img/place/okinawa-field.jpg'],
    ['덕아웃|더그아웃|벤치',          'https://miruxoz.github.io/workshop/img/place/dugout.jpg'],
    ['라커룸|라커|락커',              'https://miruxoz.github.io/workshop/img/place/locker-room.jpg'],
    ['대기실',                        'https://miruxoz.github.io/workshop/img/place/waiting-room.jpg'],
    ['엘리베이터|엘베',               'https://miruxoz.github.io/workshop/img/place/elevator.jpg'],
    ['식당|카페테리아|레스토랑',      'https://miruxoz.github.io/workshop/img/place/cafeteria.jpg'],
    ['라운지|로비',                   'https://miruxoz.github.io/workshop/img/place/lounge.jpg'],
    ['통로|콘코스',                   'https://miruxoz.github.io/workshop/img/place/yokohama-concourse.jpg'],
    ['미나토미라이',                  'https://miruxoz.github.io/workshop/img/place/minatomirai.jpg'],
    ['오키나와',                      'https://miruxoz.github.io/workshop/img/place/okinawa-field.jpg'],   // 오키나와 어디든 (라커룸·식당처럼 위에 있는 장소가 먼저)
    ['스타디움|구장',                 'https://miruxoz.github.io/workshop/img/place/yokohama-stadium.jpg?v=3'],
    ['*', ['https://miruxoz.github.io/workshop/img/place/base-stands.jpg', 'https://miruxoz.github.io/workshop/img/place/base-window.jpg', 'https://miruxoz.github.io/workshop/img/place/base-stars.jpg']]   // 그 밖의 장소 = 기본 셋 중 하나 (장소 이름마다 정해져요)
  ]
};

/* 🗂 아카이브 첫 화면 폴더 목록 — 하위 카테고리 이름을 티스토리와 글자 그대로 · 위에서부터 순서대로 보여요
   새 하위 카테고리를 만들면 여기 한 줄 더하기 · 비우면 ( [] ) 예전처럼 섞인 목록
   KY.ARC_FULL = false 로 바꾸면 꽉 채우기 끄고 예전 박스 */
KY.ARC_SUB = [
  'LOVE♡SAFE! ~野良猫お嬢様は攻略対象外です!~'
];
