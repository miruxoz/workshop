/* =========================================================
   쿄냐통신 시안 — 🗂 로그 아카이브 새 모양 (12/21)
   글 목록 · 글 보기 주소 뒤에 ?mock=archive 를 붙이면 그 화면에서만 보여요 (다른 사람 화면은 그대로)
   아래 바에서 예전 / 새 모양 · 배경 · 목록 모양 등을 바꿔 볼 수 있어요
   고른 값은 이 기기에 기억돼요 · 시안 안에서 누르는 링크에도 ?mock=archive 가 따라가요
   ========================================================= */
(function(){
  var B=document.body;
  if(B.id==='tt-body-index' || !document.querySelector('.not-home')) return;
  var $=function(s,r){ return (r||document).querySelector(s); };
  var $$=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var GH='https://miruxoz.github.io/workshop/';
  var PAT={
    sky:'url('+GH+'pattern/3.jpg) 0 0/160px auto',                                   /* 하늘 바탕 + 흰 별 (지금 쿄냐) */
    old:'url(https://raw.githubusercontent.com/okayletsgo555/img/main/4.jpg) 0 0/220px auto'   /* 흰 바탕 + 하늘 별 (예전 블로그) */
  };
  var WASH={ lt:['.82','.55'], md:['.66','.36'], dk:['.42','.16'] };   /* 흰 막: 위 → 아래 (예전 블로그 = .8 → .4) */

  /* ---------- 기억해 둔 값 ---------- */
  var KEY='kyMockArchive', S={on:1,pat:'old',wash:'md',wide:1,list:'line',sum:0,hide:1,fs:13,min:0};
  try{ var sv=JSON.parse(localStorage.getItem(KEY)||'{}'); for(var k in sv) if(k in S) S[k]=sv[k]; }catch(e){}
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }

  var css=document.createElement('style'); css.id='mockArchiveCss';
  var O='body.mka-on ';
  css.textContent=[
  /* ===== 바꿔 보기 바 ===== */
  '.mka-bar{position:fixed;left:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;width:min(380px,calc(100vw - 16px));box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:9px 10px;background:#fff;border:1px solid #9cc6e8;box-shadow:3px 3px 0 rgba(124,178,221,.3);font:11px Mona12;color:#000}',
  '.mka-bar .r{display:flex;align-items:center;gap:4px;flex-wrap:wrap}',
  '.mka-bar .r>span{width:54px;color:#4a7398}',
  '.mka-bar button{font:11px Mona12;padding:4px 8px;background:#f3f8fc;border:1px solid #bcd5ec;color:#000;cursor:pointer}',
  '.mka-bar button.on{background:#cfe3f5;border-color:#5b84a8;color:#1d3f5e}',
  '.mka-bar .mka-top b{font-weight:normal;color:#4a7398}',
  '.mka-bar .x{margin-left:auto;background:#fff}',
  '.mka-bar.min .r:not(.mka-top){display:none}',
  '.mka-bar .text-emoji{display:inline-block!important;float:none!important;clear:none!important;height:1.2em;width:auto;vertical-align:middle;margin:0 2px}',

  /* ===== ① 헤더: 내리면 쏙 숨고, 올리면 다시 ===== */
  /* 폰(780px 이하)에선 숨기지 않고 ♡ 메뉴 줄까지 늘 보이게 */
  '@media (min-width:781px){body.mka-hide .topbar{transition:transform .28s ease}body.mka-hide.mka-up .topbar{transform:translateY(-100%)}}',

  /* ===== ② 오른쪽 단 숨기고 글 칸 넓게 (고르면) ===== */
  'body.mka-on.mka-wide .cols{grid-template-columns:minmax(0,1fr)}',
  'body.mka-on.mka-wide aside.right{display:none}',
  'body.mka-on.mka-wide .not-home{max-width:760px;margin:0 auto}',

  /* ===== ③ 상자 하나 (하늘 별 + 흰 막) ===== */
  O+'.not-home{--mk-pat:'+PAT.sky+';--mk-w1:.66;--mk-w2:.36;--mk-line:#bcd5ec;--mk-bd:#bebebe;--mk-blue:#5b84a8;--mk-deep:#4a7398;--mk-fs:13px}',
  O+'.la-list,'+O+'.not-home>.la-post,'+O+'.not-home>.la-lk,'+O+'.not-home>article.la-tw{',
  '  margin:0 0 16px;padding:34px 40px 40px;box-sizing:border-box;outline:0;border:1px solid var(--mk-bd);border-radius:10px;',
  '  background:linear-gradient(rgba(255,255,255,var(--mk-w1)),rgba(255,255,255,var(--mk-w2))),var(--mk-pat),#fff;background-attachment:local}',
  '@media (max-width:780px){'+O+'.la-list,'+O+'.not-home>.la-post,'+O+'.not-home>.la-lk,'+O+'.not-home>article.la-tw{padding:26px 18px 30px;border-radius:8px}}',
  O+'.la-hb,'+O+'.la-tb th,'+O+'.la-nav a,'+O+'.la-cap{text-shadow:none}',

  /* --- 글 보기: 표 → 가운데 제목 + 한 줄 정보 --- */
  O+'.la-post .la-tb,'+O+'.not-home>article.la-tw .la-tb{display:block;border-spacing:0;margin:0 0 6px}',
  O+'.la-post .la-tb tbody,'+O+'.not-home>article.la-tw .la-tb tbody{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:4px 0}',
  O+'.la-post .la-tb tr,'+O+'.not-home>article.la-tw .la-tb tr{display:contents}',
  O+'.la-post .la-tb th,'+O+'.not-home>article.la-tw .la-tb th{display:none}',
  O+'.la-post .la-tb td,'+O+'.not-home>article.la-tw .la-tb td{display:block;padding:0;border:0;background:none;font:11px Mona12;color:var(--mk-blue)}',
  O+'.la-post .la-tb td.tt,'+O+'.not-home>article.la-tw .la-tb td.tt{flex:0 0 100%;margin-bottom:8px;text-align:center;font:16px/1.5 entergal,Mona12,sans-serif;color:#000}',
  O+'.la-post .la-tb tr:nth-child(3) td:before{content:"·";margin:0 7px;color:var(--mk-line)}',
  O+'.la-post .la-tb td a{color:var(--mk-blue)}',
  O+'.la-post .la-tb td a:hover{color:var(--hot)}',
  O+'.la-post .la-tags:before{font-size:11px;color:var(--mk-line)}',
  O+'.la-post .la-tags a{font-size:11px}',
  /* 제목 아래 별 점선 */
  O+'.mka-rule{display:flex;align-items:center;gap:10px;margin:14px 0 30px;color:#9cc6e8;font:12px Mona12}',
  O+'.mka-rule:before,'+O+'.mka-rule:after{content:"";flex:1;height:5px;background:radial-gradient(circle,#9cc6e8 .9px,transparent 1.2px) 0 50%/6px 5px repeat-x}',
  /* 본문: 흰 종이 없이 상자 바로 위에 */
  O+'.la-post .la-body,'+O+'.not-home>article.la-tw .la-body{margin:0;padding:0 6px;border:0;background:none;font-size:var(--mk-fs);line-height:1.85}',
  '@media (max-width:780px){'+O+'.la-post .la-body{padding:0}}',
  /* 지문 회색 · 대사 초코 · 형광펜 분홍 */
  O+'.la-body .cl-log{--cl-ink:#573e33!important;--cl-narr:#878787!important;--cl-thought:#9a9a9a!important}',
  O+'.la-body .cl-sep:before{background:rgba(255,255,255,.85);border-radius:9px}',
  /* 이전 · 목차 · 다음 */
  O+'.la-post .la-nav{margin:36px 0 0;padding:14px 4px 0;border:0;border-top:1px dashed var(--mk-line);background:none;font:11px Mona12}',
  O+'.la-post .la-nav a{color:var(--mk-deep)}',
  O+'.la-post .la-nav .toc{padding:2px 12px;background:rgba(255,255,255,.85);border:1px solid var(--mk-line);border-radius:9px}',
  O+'.la-post .la-nav a:hover{color:var(--hot)}',

  /* --- 비번 화면 --- */
  O+'.not-home>.la-lk{width:auto;max-width:420px;margin:30px auto;text-align:center}',
  O+'.la-lk .la-cap{margin:0 0 14px;padding:0;border:0;background:none;font:12px Mona12;color:var(--mk-deep)}',
  O+'.la-lk .la-lkin{padding:0;border:0;background:none;color:#555}',
  O+'.la-lk .la-lkin input{border:1px solid var(--mk-line);border-radius:6px;padding:4px 8px}',
  O+'.la-lk .la-lkin button{border:1px solid var(--mk-line);border-radius:6px;padding:4px 12px;background:#fff}',

  /* --- 글 목록: 머리 --- */
  O+'.la-hb{margin:0 0 24px;padding:0;border:0;text-align:center;font:15px entergal,Mona12,sans-serif;color:#000}',
  O+'.la-hb small{display:block;margin-top:4px;font:11px Mona12;color:var(--mk-blue)}',
  O+'.la-list ul{margin:0;padding:0}',
  O+'.la-list li:before{display:none}',
  O+'.la-list li a{font:13px/1.6 entergal,Mona12,sans-serif;color:#000;text-decoration:none}',
  O+'.la-list li a:hover{color:var(--hot);text-decoration:none}',
  O+'.la-list .d{width:auto;font:11px Mona12;color:var(--mk-blue)}',
  O+'.la-list .d.no{color:#b9cde0}',
  O+'.la-list .w{font:10px Mona12;color:#9fb4c8}',
  O+'.la-list .sum{display:none}',
  O+'.la-list li.lock a{color:#888}',
  /* 🔒 이모지 대신 픽셀 자물쇠 그림 */
  '.mka-lk{display:none;width:11px;height:13px;margin:0 5px 0 1px;vertical-align:-1px;shape-rendering:crispEdges}',
  O+'.mka-lk{display:inline-block}',
  O+'.mka-emo{display:none}',
  /* 쪽 번호 (상자 안으로 옮겨요) */
  O+'.la-list .paging{margin:26px 0 0;gap:4px}',
  O+'.la-list .paging a{min-width:22px;padding:2px 4px;text-align:center;color:var(--mk-deep);border:1px solid transparent;border-radius:6px}',
  O+'.la-list .paging a.selected,'+O+'.la-list .paging .selected{color:#000;text-decoration:none;background:#fff;border-color:var(--mk-line)}',

  /* 목록 A: 카드 (예전 블로그처럼 흰 카드) */
  'body.mka-on.mka-card .la-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"d w" "a a" "s s";gap:3px 10px;margin:0 0 10px;padding:11px 16px 12px;border:1px solid var(--mk-line);border-bottom:1px solid var(--mk-line);border-radius:8px;background:rgba(255,255,255,.9);transition:background .15s,transform .15s}',
  'body.mka-on.mka-card .la-list li:hover{background:#fff;transform:translateY(-1px)}',
  'body.mka-on.mka-card .la-list .d{grid-area:d}',
  'body.mka-on.mka-card .la-list .w{grid-area:w;align-self:center}',
  'body.mka-on.mka-card .la-list li a{grid-area:a;white-space:normal}',
  'body.mka-on.mka-card .la-list li a:after{content:"";position:absolute;inset:0}',
  'body.mka-on.mka-card .la-list li{position:relative}',

  /* 목록 B: 줄 (상자 위에 바로 · 점선) */
  'body.mka-on.mka-line .la-list li{display:flex;align-items:baseline;gap:10px;padding:12px 8px;border-bottom:1px dashed var(--mk-line);border-radius:0;transition:background .15s}',
  'body.mka-on.mka-line .la-list li:first-child{border-top:1px dashed var(--mk-line)}',
  'body.mka-on.mka-line .la-list li:hover{background:rgba(255,255,255,.75)}',
  'body.mka-on.mka-line .la-list .d{flex:none;width:auto}',
  'body.mka-on.mka-line .la-list .sum{flex-basis:100%}',
  'body.mka-on.mka-line .la-list li{flex-wrap:wrap}',
  'body.mka-on.mka-line .la-list li a{flex:1}',

  /* 목록 C: 타일 2칸 */
  'body.mka-on.mka-tile .la-list ul{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
  '@media (max-width:560px){'+'body.mka-on.mka-tile .la-list ul{grid-template-columns:1fr}}',
  'body.mka-on.mka-tile .la-list li{position:relative;display:flex;flex-direction:column;gap:6px;min-height:84px;padding:0 0 12px;border:1px solid var(--mk-line);border-radius:8px;background:rgba(255,255,255,.9);overflow:hidden}',
  'body.mka-on.mka-tile .la-list li:hover{background:#fff}',
  'body.mka-on.mka-tile .la-list .d{order:-1;padding:5px 12px;background:#eef6fd;border-bottom:1px solid var(--mk-line)}',
  'body.mka-on.mka-tile .la-list li a{padding:0 12px;white-space:normal}',
  'body.mka-on.mka-tile .la-list li a:after{content:"";position:absolute;inset:0}',
  'body.mka-on.mka-tile .la-list .w{position:absolute;right:10px;top:6px}',
  'body.mka-on.mka-tile .la-list .sum{padding:0 12px}',

  /* 요약 한두 줄 (고르면) */
  'body.mka-on.mka-sum .la-list li:not(.lock) .sum{grid-area:s;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:11px/1.7 Mona12;color:#878787;white-space:normal}',
  'body.mka-on.mka-sum .la-list li:not(.lock) .sum:empty{display:none}',

  /* 비어 있을 때 */
  O+'.la-empty{padding:30px 0 10px;color:var(--mk-blue)}',

  'body.mka-pad .page{padding-bottom:160px}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- 새 모양에 필요한 작은 변화 ---------- */
  // 제목 아래 별 점선 (글 보기)
  var tb=$('.not-home>.la-post .la-tb');
  if(tb && !$('.mka-rule')){ var r=document.createElement('div'); r.className='mka-rule'; r.textContent='☆'; tb.after(r); }
  // 쪽 번호를 목록 상자 안으로 (예전 모양으로 돌리면 원래 자리로)
  var pg=$('.not-home>.paging'), list=$('.la-list'), pgHome=pg?pg.previousSibling:null;
  function placePaging(){
    if(!pg || !list) return;
    if(S.on){ if(pg.parentNode!==list) list.appendChild(pg); }
    else if(pg.parentNode===list){ var nh=$('.not-home'); if(pgHome && pgHome.parentNode===nh) pgHome.after(pg); else nh.appendChild(pg); }
  }
  // 시안 안에서 누르는 링크에도 ?mock=archive 붙이기
  function keepMock(){
    $$('.not-home a[href], .left .nav a[href]').forEach(function(a){
      var h=a.getAttribute('href'); if(!h || h.charAt(0)==='#' || /^javascript:/i.test(h)) return;
      try{ var u=new URL(h,location.href); if(u.host!==location.host || u.searchParams.get('mock')) return;
        u.searchParams.set('mock','archive'); a.setAttribute('href',u.pathname+u.search+u.hash); }catch(e){}
    });
  }

  /* ---------- 헤더 숨기기 ---------- */
  var lastY=window.scrollY, tick=false;
  window.addEventListener('scroll',function(){
    if(tick) return; tick=true;
    requestAnimationFrame(function(){ tick=false;
      var y=window.scrollY, d=y-lastY;
      if(y<80) B.classList.remove('mka-up');
      else if(d>6) B.classList.add('mka-up');
      else if(d<-6) B.classList.remove('mka-up');
      if(Math.abs(d)>6 || y<80) lastY=y;
    });
  },{passive:true});

  /* ---------- 바꿔 보기 바 ---------- */
  var ROWS=[
    ['on','모양',[[1,'새 모양'],[0,'예전']]],
    ['pat','배경',[['sky','하늘 + 흰 별'],['old','흰 + 하늘 별']]],
    ['wash','흰 막',[['lt','연하게'],['md','보통'],['dk','진하게']]],
    ['list','목록',[['card','카드'],['line','줄'],['tile','타일 2칸']]],
    ['sum','요약',[[1,'보이기'],[0,'숨기기']]],
    ['wide','글 칸',[[0,'보통'],[1,'넓게 (오른쪽 단 숨김)']]],
    ['fs','글자',[[13,'13px'],[14,'14px']]],
    ['hide','헤더',[[1,'내리면 숨기기'],[0,'늘 보이기']]]
  ];
  var bar=document.createElement('div'); bar.className='mka-bar';
  bar.innerHTML='<div class="r mka-top"><b>🗂 아카이브 시안</b><button class="x" data-min>'+(S.min?'펼치기':'접기')+'</button></div>'+
    ROWS.map(function(R){ return '<div class="r"><span>'+R[1]+'</span>'+R[2].map(function(o){ return '<button data-k="'+R[0]+'" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'; }).join('');
  document.body.appendChild(bar);
  bar.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-min')){ S.min=S.min?0:1; save(); apply(); return; }
    var k=b.getAttribute('data-k'), v=b.getAttribute('data-v'); S[k]=/^\d+$/.test(v)?+v:v; save(); apply();
  });

  function apply(){
    var nh=$('.not-home');
    B.classList.add('mka-pad');
    B.classList.toggle('mka-on',!!S.on);
    B.classList.toggle('mka-wide',!!S.wide);
    B.classList.toggle('mka-hide',!!S.hide);
    if(!S.hide) B.classList.remove('mka-up');
    ['card','line','tile'].forEach(function(n){ B.classList.toggle('mka-'+n,S.list===n); });
    B.classList.toggle('mka-sum',!!S.sum);
    nh.style.setProperty('--mk-pat',PAT[S.pat]||PAT.sky);
    nh.style.setProperty('--mk-w1',WASH[S.wash][0]); nh.style.setProperty('--mk-w2',WASH[S.wash][1]);
    nh.style.setProperty('--mk-fs',S.fs+'px');
    $$('.mka-rule').forEach(function(r){ r.hidden=!S.on; });
    placePaging();
    $$('button[data-k]',bar).forEach(function(b){ b.classList.toggle('on',String(S[b.getAttribute('data-k')])===b.getAttribute('data-v')); });
    bar.classList.toggle('min',!!S.min); $('[data-min]',bar).textContent=S.min?'펼치기':'접기';
  }
  /* 🔒 → 픽셀 자물쇠 (예전 모양으로 돌리면 이모지 그대로) */
  var LOCK='<svg class="mka-lk" viewBox="0 0 9 11" aria-hidden="true"><path fill="#a9b4bf" d="M2 0h5v1H2zM1 1h1v4H1zM7 1h1v4H7z"/><path fill="#8fb4d6" d="M0 5h9v6H0z"/><path fill="#cfe3f5" d="M1 6h7v1H1z"/><path fill="#fff" d="M4 7h1v2H4z"/></svg>';
  $$('.la-list li.lock a').forEach(function(a){ var t=a.firstChild; if(t && t.nodeType===3 && t.nodeValue.indexOf('🔒')===0){ t.nodeValue=t.nodeValue.replace(/^🔒\s*/,''); a.insertAdjacentHTML('afterbegin','<span class="mka-emo">🔒 </span>'+LOCK); } });
  keepMock(); apply();
  setTimeout(keepMock,800);   // 늦게 그려지는 링크도
})();
