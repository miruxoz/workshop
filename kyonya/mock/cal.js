/* =========================================================
   쿄냐통신 시안 — 📅 캘린더 위젯 + 2×2 즐겨찾기 (12/08)
   주소 뒤에 ?mock=cal 을 붙인 홈에서만 보여요 (다른 사람 화면은 그대로)
   아래 바에서 캘린더 모양 · 메뉴 모양을 바꿔 볼 수 있어요
   ========================================================= */
(function(){
  if(document.body.id!=='tt-body-index') return;
  var $=function(s,r){ return (r||document).querySelector(s); };
  var $$=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var esc=function(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var GH='https://miruxoz.github.io/workshop/';
  var IMG={
    ribbon:'https://media.tumblr.com/tumblr_ma3nmyLDqJ1qbq39l.gif',
    brown:'https://i281.photobucket.com/albums/kk203/hiv0lt4g3/Pinky%20Sugar/lace/033-a.gif',
    todoFr:'https://64.media.tumblr.com/b1c803155029d6ecc272f5bfdac158d6/eb4ce0e9a292d9f0-da/s100x200/e847546a00b31154592a12ed70da2921e97d954a.png',
    head:GH+'frames/header.png',
    pat4:'https://cdn.jsdelivr.net/gh/miruxoz/workshop@main/pattern/4.jpg',
    heart:'https://raw.githubusercontent.com/miruxoz/workshop/main/pattern/heart-tile%403x.png',
    phone:'http://i387.photobucket.com/albums/oo314/paravidatoda/mini-162.gif'
  };

  var css=document.createElement('style'); css.id='mockCalCss';
  css.textContent=[
  /* 바꿔 보기 바 */
  '.mk-bar{position:fixed;left:8px;right:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;display:flex;flex-direction:column;gap:6px;padding:9px 10px;background:#fff;border:1px solid #c79ab0;box-shadow:3px 3px 0 rgba(199,154,176,.35);font:11px Mona12;color:#000}',
  '.mk-bar .r{display:flex;align-items:center;gap:5px;flex-wrap:wrap}',
  '.mk-bar .r>span{width:52px;color:#8a6a5b}',
  '.mk-bar button{font:11px Mona12;padding:5px 9px;background:#fbeef3;border:1px solid #e3c8d4;color:#000;cursor:pointer}',
  '.mk-bar button.on{background:#f4c0d1;border-color:#d4537e;color:#4b1528}',
  '.mk-bar .x{margin-left:auto;background:#fff}',
  '.mk-bar.min .r:not(.mk-top){display:none}',
  'body.mk-on .page{padding-bottom:150px}',
  /* UPDATE LOG 꽉 차게 */
  'body.mk-on .side{width:100%}',
  'body.mk-on .m-log{width:100%;margin:0}',
  'body.mk-on .m-log .upd{width:calc(100% - 20px)}',
  'body.mk-on .m-log .ky-stk[data-mk-wide]{width:calc((100% - 50px) / 2)!important}',
  'body.mk-on .todo-area,body.mk-on #kWeek,body.mk-on .mob-pair{display:none!important}',
  /* 줄: 메뉴 | 캘린더 */
  '.mk-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:stretch;margin:22px 0 30px}',
  '.mk-qm{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:7px;min-height:168px}',
  '.mk-qm a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px 2px;font:12px Mona12;text-decoration:none;text-align:center}',
  '.mk-qm a img{height:22px;width:auto;image-rendering:pixelated}',
  '.mk-qm a .soon{font-size:9px;color:#b48ba0}',
  /* 메뉴 A 초코 */
  /* 키패드 (한 상자 안에 옹기종기) */
  '.mk-qm.qK,.mk-qm.qP{padding:9px;gap:8px;border-radius:14px;border:1px solid #e6dde2;background:#fff;box-shadow:inset 0 2px 0 #fff,0 2px 0 #ece3e7}',
  '.mk-qm.qP{background:#fdeef4;border-color:#f1cbd9;box-shadow:inset 0 2px 0 #fff7fa,0 2px 0 #f3d3df}',
  '.mk-qm.qK a,.mk-qm.qP a{position:relative;border-radius:11px;color:#8f8f99;text-shadow:0 1px 0 #fff;background:linear-gradient(#fff 0,#fff 46%,#f1f1f4 100%);border:1px solid #e2e2e8;box-shadow:inset 0 -3px 0 #e7e7ec,inset 0 2px 0 #fff,0 2px 3px rgba(0,0,0,.07);transition:transform .08s}',
  '.mk-qm.qK a:active,.mk-qm.qP a:active{transform:translateY(1px);box-shadow:inset 0 -1px 0 #e7e7ec,0 1px 1px rgba(0,0,0,.06)}',
  '.mk-qm.qK a .n,.mk-qm.qP a .n{position:absolute;left:8px;top:4px;font:italic 15px/1 Georgia,"Times New Roman",serif;color:#c3c3cb;text-shadow:0 1px 0 #fff}',
  '.mk-qm.qK a.ph,.mk-qm.qP a.ph{color:#d0709a;background:linear-gradient(#fff6fa 0,#fde4ee 55%,#f9d2e1 100%);border-color:#f2c4d5;box-shadow:inset 0 -3px 0 #f4c6d7,inset 0 2px 0 #fff,0 2px 3px rgba(212,83,126,.12)}',
  '.mk-qm.qK a.ph .n,.mk-qm.qP a.ph .n{color:#f3a9c4}',
  '.mk-qm a .hrt{font-size:20px;line-height:1;color:#f59cbf;text-shadow:0 1px 0 #fff,0 -1px 0 #e77fa7}',
  '.mk-qm.qA a{color:#fff;background:linear-gradient(#9b7a6a,#8a6a5b);border:1px solid #6b4c3f;box-shadow:inset 2px 2px 0 rgba(255,255,255,.2),inset -2px -2px 0 rgba(0,0,0,.15);text-shadow:1px 1px 0 #5a3f33}',
  '.mk-qm.qA a.wc{color:#7d5d4f;background:linear-gradient(#fffaf0,#f1e4cb);border-color:#d8c6a6;text-shadow:1px 1px 0 #fff}',
  '.mk-qm.qA a .soon{color:#f4c0d1}',
  /* 메뉴 B 흰 타일 */
  '.mk-qm.qB a{color:#000;background:#fff;border:1px solid #c79ab0;box-shadow:2px 2px 0 rgba(199,154,176,.3)}',
  '.mk-qm.qB a.ph{background:#fbeef3;border-style:dashed}',
  /* 메뉴 C 레이스 */
  '.mk-qm.qC a{color:#000;background:#fff;border:9px solid transparent;border-image:url("'+IMG.head+'") 15 / 9px / 0 round;padding:4px 0}',
  '.mk-qm.qC a.ph{background:#fff7fa}',
  /* 캘린더 공통 */
  '.mk-cal{position:relative;font:12px/1.5 entergal,Mona12,sans-serif;color:#000;min-width:0}',
  '.mk-cal ul{list-style:none;margin:0;padding:0}',
  '.mk-cal li{display:flex;gap:4px;align-items:baseline}',
  '.mk-cal li i{font-style:normal;font-family:"Mona12 Emoji",Mona12,sans-serif;flex:none}',
  '.mk-cal li em{font:10px Mona12;font-style:normal;color:#c4577a;flex:none}',
  '.mk-cal .mk-nv{cursor:pointer;user-select:none;color:#d4537e;padding:0 6px;font:12px Mona12}',
  '.mk-cal .mk-nv:active{color:#000}',
  '.mk-cal .mk-ssn{font:10px Mona12;color:#993556;line-height:1.4}',
  '.mk-cal .mk-more{display:block;text-align:right;font:10px Mona12;color:#555;text-decoration:underline;margin-top:6px}',
  '.mk-cal .mk-empty{color:#aaa;font:11px Mona12}',
  /* 1 수첩 */
  '.c1{background:#fff;border:1px solid #c79ab0;padding:16px 10px 10px;background-image:repeating-linear-gradient(transparent 0 21px,#f3d6e1 21px 22px);background-position:0 62px;box-shadow:2px 2px 0 rgba(199,154,176,.3)}',
  '.c1 .mk-rings{position:absolute;top:-8px;left:12px;right:12px;display:flex;justify-content:space-between}',
  '.c1 .mk-rings b{width:7px;height:15px;border:1px solid #7d5d4f;border-radius:4px;background:#fff}',
  '.c1 .mk-hd{display:flex;justify-content:space-between;align-items:center;margin:4px 0 6px;font:13px Mona12}',
  '.c1 li{line-height:22px;font-size:11.5px}',
  /* 2 일력 */
  '.c2{background:#fff;border:1px solid #c79ab0;text-align:center;box-shadow:2px 2px 0 rgba(199,154,176,.3)}',
  '.c2 .mk-top{background:#fdf1f5 url('+IMG.pat4+') 0 0/127px;border-bottom:3px double #444;font:11px Mona12;padding:4px 0;letter-spacing:2px}',
  '.c2 .mk-big{font:44px/1 Mamemoji,Mona12;color:#e0437f;padding:10px 0 0;text-shadow:2px 2px 0 #fbe0ea}',
  '.c2 .mk-wd{display:flex;justify-content:center;align-items:center;font:12px Mona12;margin:4px 0 6px}',
  '.c2 ul{text-align:left;border-top:1px dotted #c79ab0;padding:7px 9px 4px}',
  '.c2 .mk-ssn{padding:2px 8px 0}',
  '.c2 .mk-more{padding:0 9px 8px}',
  '.c2:after{content:"";position:absolute;left:-1px;right:-1px;bottom:-7px;height:7px;background:radial-gradient(circle at 4px 7px,transparent 3.5px,#fff 4px) 0 0/8px 7px}',
  /* 3 리본 메모 카드 */
  '.c3{background:#fff;border:9px solid transparent;border-image:url("'+IMG.head+'") 15 / 9px / 0 round;padding:12px 6px 6px;background-clip:padding-box}',
  '.c3 .mk-rb{position:absolute;top:-17px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#fff;border:1px solid #d4537e;color:#d4537e;font:11px Mona12;padding:2px 10px;box-shadow:2px 2px 0 #fbe0ea}',
  '.c3 .mk-hd{display:flex;justify-content:space-between;align-items:center;margin:4px 0 6px;padding:3px 2px;font:13px Mona12;background:#fff5f9;border:1px solid #f3d3df}',
  '.c3 ul{border-top:1px dashed #e3c8d4;padding-top:5px}',
  /* 4 투두 박스 재활용 */
  '.c4{display:flex;flex-direction:column;background:#fff;border:8px solid transparent;border-image:url("'+IMG.todoFr+'") 10 fill / 8px / 0 round}',
  '.c4 .mk-tp,.c4 .mk-bt{flex:none;image-rendering:pixelated;background-repeat:repeat-x;background-position:center}',
  '.c4 .mk-tp{height:26px;background-image:url('+IMG.ribbon+');background-size:auto 26px}',
  '.c4 .mk-bt{height:28px;background-image:url('+IMG.brown+');background-size:auto 28px}',
  '.c4 .mk-in{padding:2px 8px 4px}',
  '.c4 .mk-ttl{text-align:center;font:12px Mamemoji,Mona12;letter-spacing:2px;color:#b2825e}',
  '.c4 .mk-hd{display:flex;justify-content:space-between;align-items:center;font:11px Mona12;margin:2px 0 4px}',
  '.c4 li:before{content:"□";color:#b2825e;flex:none}',
  '@media (min-width:781px){.mk-row{grid-template-columns:260px minmax(0,1fr);max-width:620px;margin-inline:auto}}'
  ].join('\n');
  document.head.appendChild(css);
  document.body.classList.add('mk-on');

  /* UPDATE LOG 레이스 스티커 늘리기 (190px짜리 두 줄) */
  // 190px 레이스 두 줄 → 반 크기로 줄여서 똑같은 걸 하나 더 옆에
  $$('.m-log .ky-stk').forEach(function(s){ if(parseInt(s.style.width,10)!==190) return;
    s.setAttribute('data-mk-wide','');
    var c=s.cloneNode(true); c.style.left='calc('+s.style.left+' + (100% - 50px) / 2)'; s.parentNode.insertBefore(c,s.nextSibling); });

  /* 메뉴 링크·아이콘은 Navigation 에서 이름으로 찾아요 */
  function nav(name){ var a=$$('.nav li a').filter(function(x){ return x.textContent.trim().indexOf(name)===0; })[0];
    return a?{u:a.getAttribute('href'),ic:(a.querySelector('img')||{}).src||''}:{u:'#soon',ic:''}; }
  var M=[['아카이브','📚'],['연구실','🧪'],['401채널','💬']].map(function(x){ var n=nav(x[0]); return {t:x[0],u:n.u,ic:n.ic,e:x[1]}; });

  /* 캘린더 데이터는 진짜 이번 주 띠(#kWeek)에서 읽어요 */
  var wk=document.getElementById('kWeek');
  function data(){
    var t=wk?($('.kwk-day .kwk-ttl',wk)||{}).textContent||'':'', m=t.match(/(\d+)月\s*(\d+)日\s*\(([^)]+)\)/);
    var ssn=wk?($('.kwk-ssn',wk)||{}).textContent||'':'';
    var col=wk?$('.kwk-c.show',wk)||$('.kwk-c.today',wk):null;
    var li=col?$$('li',col).filter(function(x){ return x.textContent.trim(); }).map(function(x){
      var e=x.querySelector('.kwk-e'), em=e?e.textContent:'', tm=(x.getAttribute('data-t')||'').match(/\d{1,2}:\d{2}/);
      return {e:em,t:x.textContent.replace(em,'').trim(),tm:tm?tm[0]:''}; }):[];
    var more=wk?($('.kwk-more',wk)||{}).getAttribute?$('.kwk-more',wk).getAttribute('href'):'#':'#';
    return {m:m?m[1]:'',d:m?m[2]:'',w:m?m[3]:'',ssn:ssn.trim(),li:li,more:more};
  }
  var WD={'日':'日曜日','月':'月曜日','火':'火曜日','水':'水曜日','木':'木曜日','金':'金曜日','土':'土曜日'};
  function list(D,time){ return D.li.length ? '<ul>'+D.li.map(function(x){ return '<li><i>'+esc(x.e)+'</i>'+(time&&x.tm?'<em>'+esc(x.tm)+'</em>':'')+'<span>'+esc(x.t)+'</span></li>'; }).join('')+'</ul>' : '<div class="mk-empty">일정 없음 ♡</div>'; }
  var NV='<span class="mk-nv" data-x="-1" title="전날">◁</span>', NX='<span class="mk-nv" data-x="1" title="다음 날">▷</span>';
  var CAL={
    1:function(D){ return '<div class="mk-cal c1"><div class="mk-rings"><b></b><b></b><b></b><b></b><b></b></div><div class="mk-ssn">'+esc(D.ssn)+'</div>'+
      '<div class="mk-hd">'+NV+'<span>'+esc(D.m)+'/'+esc(D.d)+' ('+esc(D.w)+')</span>'+NX+'</div>'+list(D,true)+'<a class="mk-more" href="'+esc(D.more)+'">カレンダー →</a></div>'; },
    2:function(D){ return '<div class="mk-cal c2"><div class="mk-top">2014 · '+esc(D.m)+'月</div><div class="mk-big">'+esc(D.d)+'</div>'+
      '<div class="mk-wd">'+NV+esc(WD[D.w]||D.w)+NX+'</div>'+list(D,false)+'<div class="mk-ssn">'+esc(D.ssn)+'</div><a class="mk-more" href="'+esc(D.more)+'">カレンダー →</a></div>'; },
    3:function(D){ return '<div class="mk-cal c3"><span class="mk-rb">♡ 今日の予定 ♡</span><div class="mk-hd">'+NV+'<span>'+esc(D.m)+'/'+esc(D.d)+' ('+esc(D.w)+')</span>'+NX+'</div>'+
      '<div class="mk-ssn">'+esc(D.ssn)+'</div>'+list(D,true)+'<a class="mk-more" href="'+esc(D.more)+'">カレンダー →</a></div>'; },
    4:function(D){ return '<div class="mk-cal c4"><div class="mk-tp"></div><div class="mk-in"><div class="mk-ttl">SCHEDULE</div><div class="mk-hd">'+NV+'<span>'+esc(D.m)+'/'+esc(D.d)+' ('+esc(D.w)+')</span>'+NX+'</div>'+
      list(D,false)+'<a class="mk-more" href="'+esc(D.more)+'">カレンダー →</a></div><div class="mk-bt"></div></div>'; }
  };
  function qm(k){ var kp=k==='K'||k==='P';
    return '<div class="mk-qm q'+k+'">'+M.map(function(x,i){ return '<a href="'+esc(x.u)+'"'+(k==='A'&&i===0?' class="wc"':'')+'>'+(kp?'<span class="n">'+(i+1)+'</span>':'')+(x.ic?'<img src="'+esc(x.ic)+'" alt="">':'<span>'+x.e+'</span>')+esc(x.t)+'</a>'; }).join('')+
      '<a href="#soon" class="ph">'+(kp?'<span class="n">#</span><span class="hrt">♥</span>':'<img src="'+esc(IMG.phone)+'" alt="">')+'쿄헤이 폰<span class="soon">準備中</span></a></div>';
  }

  /* 자리: UPDATE LOG 줄 바로 아래 */
  var S={c:'3',q:'K'};
  try{ var sv=JSON.parse(localStorage.getItem('mk_cal')||'null'); if(sv){ S.c=sv.c||S.c; S.q=/^[KPBA]$/.test(sv.q)?sv.q:S.q; } }catch(e){}
  var row=document.createElement('div'); row.className='mk-row';
  var anchor=$('.mob-pair')||$('.main-row');
  anchor.parentNode.insertBefore(row,anchor.nextSibling);
  function draw(){ row.innerHTML=qm(S.q)+CAL[S.c](data()); try{ localStorage.setItem('mk_cal',JSON.stringify(S)); }catch(e){}
    $$('.mk-bar button[data-k]').forEach(function(b){ b.classList.toggle('on',S[b.dataset.k]===b.dataset.v); }); }
  row.addEventListener('click',function(e){ var n=e.target.closest('.mk-nv'); if(!n||!wk) return;
    var real=$('.kwk-day .kwk-nav[data-x="'+n.dataset.x+'"]',wk); if(real){ real.click(); setTimeout(draw,30); } });
  if(wk){ var mo=new MutationObserver(function(){ draw(); }); mo.observe(wk,{childList:true,subtree:true}); }

  /* 바꿔 보기 바 */
  var bar=document.createElement('div'); bar.className='mk-bar';
  bar.innerHTML='<div class="r mk-top"><b style="font-weight:normal">📅 시안 바꿔 보기</b><button class="x" data-min>접기</button></div>'+
    '<div class="r"><span>캘린더</span><button data-k="c" data-v="1">수첩</button><button data-k="c" data-v="2">일력</button><button data-k="c" data-v="3">리본 카드</button><button data-k="c" data-v="4">투두 상자</button></div>'+
    '<div class="r"><span>메뉴</span><button data-k="q" data-v="K">키패드 흰</button><button data-k="q" data-v="P">키패드 분홍</button><button data-k="q" data-v="B">흰 타일</button><button data-k="q" data-v="A">초코</button></div>';
  document.body.appendChild(bar);
  bar.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-min')){ bar.classList.toggle('min'); b.textContent=bar.classList.contains('min')?'펼치기':'접기'; return; }
    S[b.dataset.k]=b.dataset.v; draw(); });
  draw();
})();
