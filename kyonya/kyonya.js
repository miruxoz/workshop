/* =========================================================
   쿄냐통신 — kyonya.js  (동작 전부)
   글·문구는 kyonya-data.js 에서 고쳐요
   ========================================================= */
(function(){
  var KY=window.KY||{}, PREVIEW=!!window.KY_PREVIEW;
  /* 📮 특별 로그는 「그냥 붙여넣기」만 하면 돼요 (11/30)
     티스토리 일반 편집기에 AI 답변을 그대로 붙이면 → 첫 줄 표시를 보고 알맞은 모양으로 바꿔요
     [뉴스] → 뉴스 기사 · [2ch] → 401ch 스레 · 관찰일지 · 실험 보고서 · 학회 논문 · 기밀 문서 → 연구실 서류
     (예전처럼 <pre class="…"> 로 감싸 올린 글도 그대로 돼요) */
  (function(){
    var KINDS=[[/^동호회\s*(결성|활동)/,'club'],[/^(쿄헤이\s*)?주간\s*일정/,'cal-wk'],[/^기밀\s*문서$/,'lab-kim'],[/^\[뉴스\]$/,'kyn'],[/^\[2ch\]$/i,'ch2'],[/^(쿄헤이\s*)?학회\s*논문/,'lab-pap'],[/^(쿄헤이\s*)?실험\s*보고서/,'lab-exp'],[/^(세이\s*)?관찰\s*일지/,'jn-raw']];
    // 티스토리가 글 끝에 붙이는 것들 (공감 버튼 스크립트 · 공유하기 · 통계 · 게시글 관리 …) 은 글로 안 쳐요
    var EXTRA='script,style,noscript,iframe,.container_postbtn,.another_category,.revenue_unit_wrap,[data-tistory-react-app],.postbtn_like';
    function plain(el){ var c=el.cloneNode(true), i, bs, ex=c.querySelectorAll(EXTRA);
      for(i=0;i<ex.length;i++) if(ex[i].parentNode) ex[i].parentNode.removeChild(ex[i]);
      bs=c.querySelectorAll('br');
      for(i=0;i<bs.length;i++) bs[i].parentNode.replaceChild(document.createTextNode('\n'),bs[i]);
      var bl=c.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,blockquote,figure,pre');
      for(i=0;i<bl.length;i++) bl[i].appendChild(document.createTextNode('\n'));
      return c.textContent.replace(/\u00a0/g,' ').replace(/\r/g,'').split('\n').map(function(x){ return x.replace(/\s+$/,''); }).join('\n'); }
    KY.PLAIN=plain;   // 캘린더가 「주간 일정」 글을 읽을 때도 써요
    var bodies=document.querySelectorAll('.la-post .la-body');
    for(var n=0;n<bodies.length;n++){ var b=bodies[n];
      if(b.querySelector('pre.kyn,pre.ch2,pre.jn-raw,pre.lab-exp,pre.lab-pap,pre.lab-kim,pre.cal-wk,pre.club')) continue;
      var t=plain(b), first='', ls=t.split('\n');
      for(var j=0;j<ls.length;j++){ var l=ls[j].trim(); if(l && !/^```/.test(l)){ first=l; break; } }
      // 📰 로그를 통째로 붙여도: 글 중간에 [뉴스] 줄 + [제목] 줄이 있으면 그 [뉴스] 부분만 기사로 (01/02)
      if(!/^\[뉴스\]$/.test(first) && /^\s*\[뉴스\]\s*$/m.test(t) && /^\s*\[제목\]/m.test(t)){
        var seg=[], on=false; t.split('\n').forEach(function(x){ var y=x.trim();
          if(/^\[뉴스\]$/.test(y)){ on=true; seg.push(x); return; }
          if(on && (/^```/.test(y) || /^\(?\s*OOC\s*:/i.test(y))){ on=false; return; }
          if(on) seg.push(x); });
        if(seg.length){ t=seg.join('\n'); first='[뉴스]'; } }
      for(var k=0;k<KINDS.length;k++) if(KINDS[k][0].test(first)){
        var pre=document.createElement('pre'); pre.className=KINDS[k][1];
        if(KINDS[k][1]==='club') pre.style.cssText='white-space:pre-wrap;font:12px/1.9 Umdot12,sans-serif;background:none;border:0;padding:0;margin:0';
        if(KINDS[k][1]==='cal-wk'){ t=t.split(/^\s*🎲.*$/m)[0];   // 📅 🎲 해프닝 추천은 블로그에선 숨겨요
          pre.style.cssText='white-space:pre-wrap;font:12px/2 entergal,Umdot12,sans-serif;background:none;border:0;padding:0;margin:0'; }
        pre.textContent=t.replace(/\n{3,}/g,'\n\n').replace(/^\s+|\s+$/g,'');
        // 글 부분만 바꾸고, 티스토리가 붙인 버튼들은 그대로 둬요
        var host=b.querySelector('.contents_style,.tt_article_useless_p_margin')||b;
        (function strip(el){ var kids=[].slice.call(el.childNodes);
          for(var q=0;q<kids.length;q++){ var nd=kids[q];
            if(nd.nodeType===1 && nd.matches(EXTRA)) continue;
            if(nd.nodeType===1 && nd.querySelector(EXTRA)) { strip(nd); continue; }
            el.removeChild(nd); } })(host);
        host.insertBefore(pre,host.firstChild); break; }
    }
  })();
  /* 📰🧪 뉴스·연구실 파일은 스킨 HTML에서 처음부터 불러요. 스킨에 없을 때만 여기서 대신 불러요 */
  (function(){
    var me=document.currentScript, base=me&&me.src ? me.src.replace(/[^\/]*$/,'') : '';
    function newsList(){ var n=(KY.CAT&&KY.CAT.news)||'にゃにゃニュース', p=decodeURIComponent(location.pathname), b=document.querySelector('.la-list');
      return b && p.indexOf('/category/')>-1 && p.indexOf(n)>-1 ? b : null; }
    /* ⚡ 12/21: 예전엔 페이지가 「완전히」 다 읽힐 때(DOMContentLoaded)까지 기다렸다가 화면 파일을 불렀어요
          → 티스토리의 느린 스크립트들까지 다 끝나야 해서, 그동안 화면이 가려진 채 2~3초씩 멈춰 있었어요
          이제: 이 파일이 도는 순간 바로 불러요 (필요한 칸이 아직 없으면 그때만 예전처럼 기다려요) */
    function soon(fn){ var did=false, go=function(){ if(!did && fn()) did=true; };
      go(); if(!did && document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); }
    function need(){ var nl=newsList(); if(!base || window.Kyn || (!document.querySelector('pre.kyn') && !nl)) return;
      document.documentElement.classList.add('ky-hold'); if(nl) nl.classList.add('nz-wait'); setTimeout(function(){ document.documentElement.classList.remove('ky-hold'); if(nl) nl.classList.remove('nz-wait'); },2500);   // 못 불러와도 2.5초 뒤엔 그냥 보여요
      var v='?v=1221a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-news.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-news.js'+v; document.body.appendChild(sc); return true; }
    soon(need);
    /* 🧪 연구실(研究室) 목록·글이면 연구실 화면 파일을 불러요 */
    function lab(){ var n=(KY.LAB&&KY.LAB.cat)||'研究室', p=decodeURIComponent(location.pathname), c=document.querySelector('.la-post .la-cat');
      if(!base || window.KyLab || !(p.indexOf('/category/'+n)>-1 || (c && c.textContent.trim().indexOf(n)===0))) return;
      document.documentElement.classList.add('lab-wait'); setTimeout(function(){ document.documentElement.classList.remove('lab-wait'); },3000);
      var v='?v=0102a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-lab.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-lab.js'+v; document.body.appendChild(sc); return true; }
    soon(lab);
    /* 📓 블로그 속 블로그 (ブログ / 恭平の日記 · せいの日記) 목록·글이면 블로그 화면 파일을 불러요 */
    function blog(){ var n=(KY.BLOG&&KY.BLOG.parent)||'ブログ', p=decodeURIComponent(location.pathname), c=document.querySelector('.la-post .la-cat');
      if(!base || window.KyBlog || !(p.indexOf('/category/'+n)>-1 || (c && c.textContent.trim().indexOf(n)===0))) return;
      if(!document.querySelector('.la-list, .not-home>.la-post')) return;
      document.documentElement.classList.add('blog-wait'); setTimeout(function(){ document.documentElement.classList.remove('blog-wait'); },3000);
      var v='?v=0102b', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-blog.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-blog.js'+v; document.body.appendChild(sc); return true; }
    soon(blog);
    /* 📅 캘린더(カレンダー) 목록이면 캘린더 화면 파일을 불러요 */
    function cal(){ var n=KY.CAL_CAT||'カレンダー', p=decodeURIComponent(location.pathname);
      if(!base || window.KyCal || p.indexOf('/category/'+n)<0) return;
      document.documentElement.classList.add('cal-wait'); setTimeout(function(){ document.documentElement.classList.remove('cal-wait'); },3000);
      var v='?v=1222a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-cal.css'+v; document.head.appendChild(l);
      // 🎀 작업대에서 저장한 다꾸(kyonya-deco.js)를 먼저 — 깃허브 페이지 주소라 저장하고 1~2분 뒤면 반영돼요
      var go=function(){ var sc=document.createElement('script'); sc.src=base+'kyonya-cal.js'+v; document.body.appendChild(sc); };
      var dk=document.createElement('script'); dk.src=(KY.DECO_URL||'https://miruxoz.github.io/workshop/kyonya/kyonya-deco.js')+'?t='+Math.floor(Date.now()/60000);
      dk.onload=dk.onerror=go; document.body.appendChild(dk); return true; }
    soon(cal);
    /* 🎌 同好会 목록이면 동호회 포털 파일을 불러요 */
    function club(){ var n=KY.CLUB_CAT||'同好会', p=decodeURIComponent(location.pathname);
      if(!base || window.KyClub || p.indexOf('/category/'+n)<0) return;
      document.documentElement.classList.add('club-wait'); setTimeout(function(){ document.documentElement.classList.remove('club-wait'); },3000);
      var v='?v=1221a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-club.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-club.js'+v; document.body.appendChild(sc); return true; }
    soon(club);
    /* 📮 メール 목록이면 메일함 화면 · 다른 페이지는 로그인했을 때 홈 메일 팝업 목록용으로 불러요 */
    function mail(){ var n=KY.MAIL_CAT||'メール', p=decodeURIComponent(location.pathname), pg=p.indexOf('/category/'+n)>-1, li=false;
      try{ li=!!localStorage.getItem('ky_login'); }catch(e){}
      if(!base || window.KyMail || !(pg || (li && document.getElementById('mList')))) return;
      if(pg){ document.documentElement.classList.add('mail-wait'); setTimeout(function(){ document.documentElement.classList.remove('mail-wait'); },3000); }
      var v='?v=1219a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-mail.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-mail.js'+v; document.body.appendChild(sc); return true; }
    KY.MAIL_LOAD=mail;
    soon(mail);
    /* 📱 폰 화면 (폭 780px 이하일 때만 바뀌어요 · 작은 창 안에서는 안 불러요) */
    function mob(){ if(!base || window.KyMob || window.self!==window.top) return;
      var H=document.documentElement, small=matchMedia('(max-width:780px)').matches;
      if(small){ H.classList.add('mob-wait'); setTimeout(function(){ H.classList.remove('mob-wait'); },2500); }   // 폰 모양이 준비될 때까지 잠깐 가려요
      var v='?v=0101a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-mob.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-mob.js'+v; document.body.appendChild(sc); return true; }
    soon(mob);
    /* 🎮 글 속 원본 상태창([ T463 | … ] 로 시작하는 줄)을 게임 화면으로 (01/01) */
    function sgk(){ if(!base || window.KySg) return; var b=document.querySelectorAll('.la-post .la-body'), hit=false;
      for(var i=0;i<b.length;i++) if(/\[\s*T\d+\s*\|/.test(b[i].textContent)) { hit=true; break; }
      if(!hit) return;
      var v='?v=0102a', l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-status.css'+v; document.head.appendChild(l);
      var sc=document.createElement('script'); sc.src=base+'kyonya-status.js'+v; document.body.appendChild(sc); return true; }
    soon(sgk);
    /* 🧪 시안 미리보기: 주소 뒤에 ?mock=이름 → kyonya/mock/이름.js 를 불러요 (그 주소로 들어온 사람한테만 보여요) */
    function mock(){ var m=(location.search.match(/[?&]mock=([a-z0-9_-]+)/i)||[])[1]; if(!m || !base) return;
      var sc=document.createElement('script'); sc.src=base+'mock/'+m+'.js?t='+Math.floor(Date.now()/60000); document.body.appendChild(sc); }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(mock,300); }); else setTimeout(mock,300);
    /* 🙈 skin.html 머리의 ky-wait(화면 가리개): 이 파일이 다 돌고 나면 벗겨요.
          연구실·뉴스·2ch처럼 따로 그리는 화면은 위에서 건 자기 가리개(lab-wait / ky-hold / ch-wait)가 대신 가려 줘요 */
    //    12/21: 이 파일 끝까지 돌면 바로 벗겨요 (예전엔 티스토리 스크립트까지 다 끝날 때까지 기다렸어요)
    function unwait(){ document.documentElement.classList.remove('ky-wait'); try{ (window.KY_T=window.KY_T||{}).unwait=Math.round(performance.now()); }catch(e){} }
    setTimeout(unwait,0);
  })();
  var $=function(i){return document.getElementById(i)};
  var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var store={ get:function(k){try{return localStorage.getItem(k)}catch(e){return null}}, set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}} };
  var sess ={ get:function(k){try{return sessionStorage.getItem(k)}catch(e){return null}}, set:function(k,v){try{sessionStorage.setItem(k,v)}catch(e){}} };
  var isHome=document.body.id==='tt-body-index' || PREVIEW;   // 미리보기는 화면 전환이 있어서 홈 칸을 항상 채워 둠
  var today=new Date();
  function on(id,ev,fn){ var e=$(id); if(e) e.addEventListener(ev,fn); }

  /* ---------- 방명록 작은 창 안이면: 방명록만 보이게 하고 끝 ---------- */
  if(window.self!==window.top && document.body.id==='tt-body-guestbook'){
    document.body.classList.add('in-frame');
    document.querySelectorAll('a[href]').forEach(function(a){ a.target='_top'; });
    return;
  }

  /* ---------- 3단 방명록 작은 창: 여기서 주소를 넣어요 (창 안에서는 위에서 끝나서 창 속 창이 안 생김) ---------- */
  document.querySelectorAll('iframe.gbframe[data-src]').forEach(function(f){ f.src=f.dataset.src; });
  /* ---------- 📋 메뉴 그리기 (kyonya-data.js 의 NAV · MENU · 둘 다 없으면 skin.html 메뉴 그대로) ---------- */
  (function(){
    var e=function(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    var href=function(m){ return e(m.u || (m.link && (KY.LINKS||{})[m.link]) || '#soon'); };
    var ul=document.querySelector('.nav ul');
    if(ul && KY.NAV && KY.NAV.length){            // 1단 메뉴 (왼쪽 Navigation)
      ul.innerHTML=KY.NAV.map(function(m){
        var tag = m.tag==='HOT' ? '<span class="h">HOT</span>' : m.tag ? '<span class="n">'+e(m.tag)+'</span>' : '';
        var sei = m.lock && (m.sei || (KY.LINKS||{}).seiOnly) ? ' data-sei="'+e(m.sei || KY.LINKS.seiOnly)+'"' : '';   // 세이로 로그인하면 가는 주소
        return '<li'+(m.lock?' class="lock" id="secretMenu"':'')+'><a href="'+href(m)+'" data-u="'+href(m)+'"'+sei+'>'+(m.ic?'<img class="text-emoji" src="'+e(m.ic)+'" alt="">':'')+'<span class="t">'+e(m.t)+'</span>'+tag+'</a></li>';
      }).join('');
    }
    var m2=document.querySelector('.m2');
    if(m2 && KY.MENU && KY.MENU.length){          // 초콜릿 메뉴 (위쪽 MENU 줄)
      m2.querySelectorAll('.mi').forEach(function(x){ x.remove(); });
      m2.insertAdjacentHTML('beforeend', KY.MENU.map(function(m){
        if(m.sub) return '<div class="mi" data-dd><a>'+e(m.t)+'</a><div class="choc-dd">'+m.sub.map(function(x){ return '<a href="'+href(x)+'">'+e(x.t)+'</a>'; }).join('')+'</div></div>';
        return '<div class="mi"><a href="'+href(m)+'">'+e(m.t)+'</a></div>';
      }).join(''));
    }
  })();

    /* ---------- 🔗 메뉴 주소 (kyonya-data.js 의 LINKS · 비어 있으면 준비 중) ---------- */
  document.querySelectorAll('[data-link]').forEach(function(a){
    var u=(KY.LINKS||{})[a.dataset.link];
    a.setAttribute('href', u || '#soon');
  });

  /* ---------- 🩷 스티커 붙이기 (kyonya-data.js 의 STICKERS) ---------- */
  (KY.STICKERS||[]).forEach(function(s){
    var p=document.querySelector(s.at); if(!p||!s.src) return;
    var u=function(v){ return typeof v==='number'? v+'px' : String(v); };
    var im=document.createElement('img'); im.src=s.src; im.alt=''; im.className='ky-stk';
    im.style.cssText='position:absolute;margin:0;z-index:'+(s.z||50)+';left:'+u(s.left||0)+';top:'+u(s.top||0)+(s.w?';width:'+u(s.w):'');
        if(s.home) im.classList.add('home-only');   // home:true 면 홈에서만 보여요
    p.appendChild(im);
  });

  /* ---------- 🪟 창 모양 = 아카이브 창 ----------
     KY.WIN : 'band'(기본값 · 제목이 창 맨 위 띠) / 'basic'(제목 칸이 따로 떠 있는 아카이브 비번 창 모양)
     색 : 💙 하늘+별 = 사이트 안내(알림·로그인…) / 💗 슈가버니즈+하트 = 마음 전하는 창(아래 WIN_PINK) */
  var WIN_PINK={wMail:1,wChat:1,wClap:1};
  function winSkin(w,pink){ w.classList.remove('dA','d14','d2','stripe','st'); w.classList.add('ar');
    w.classList.toggle('pk',!!pink); w.classList.toggle('band',KY.WIN!=='basic'); }
  document.querySelectorAll('.kw').forEach(function(w){ winSkin(w,WIN_PINK[w.id]); });

  /* ---------- 팝업 (뒤 화면 안 덮음) ---------- */
  var bg=$('popBg'), ok=$('popOk');
  // design: 비우면 하늘 / 아무 값이나 넣으면 분홍 (예: 아이디 찾기)
  function pop(t,i,m,btn,design){ $('popT').innerHTML=t; $('popI').innerHTML=i; $('popM').innerHTML=m;
    $('popW').className='kw pop'; winSkin($('popW'),!!design);
    ok.parentNode.style.display=btn===false?'none':''; bg.classList.add('show'); }
  function close(){ bg.classList.remove('show'); }
  ok.onclick=close; $('popX').onclick=close;
  window.kyPop=pop;

  /* ---------- 📝 성향글 · 🗺 메뉴 설명 창 (11/30) ----------
     홈 소개글 링크의 href 를 #sei (성향글) / #guide (메뉴 설명) 로 바꾸면 열려요
     내용은 kyonya-data.js 의 SEI · GUIDE 에서 고쳐요 (없으면 아래 기본값) */
  var DIV='<img class="text-emoji" src="http://i387.photobucket.com/albums/oo314/paravidatoda/div40.gif" alt="">';
  // 기본값 (kyonya-data.js 에 SEI · GUIDE 가 있으면 그걸 써요)
  var SEI=KY.SEI||{ pic:'https://www.lejlart.com/mypixel/nyan_strawbshort.gif', name:'야옹이',
    lines:['成人 | 극온리 | 극이입','1T1D 유지 중. 동일한 배려 바랍니다.<br>배려는 사쿠라바 쿄헤이로 부탁드려요.','퍼펙트게임 전원 동담불가'] };
  var GUIDE=KY.GUIDE||[
    ['📌 메인 메뉴',[['블루윙스 선수 명감','처음 왔다면 여기부터! 세계관이랑 선수들을 가볍게 소개해요'],['아카이브','RP 로그 보관함'],
      ['NEWS','요코하마 근처 스포츠·연예·생활 소식'],['401채널','익명 게시판 (´・ω・｀)'],
      ['블로그','준비 중'],['수첩','준비 중'],['WIKI','준비 중'],['놀아볼까?','준비 중']]],
    ['🔬 연구실','쿄헤이 연구원(자칭)의 연구실. 관찰일지, 실험 보고서, 학회 논문, 직접 편찬한 사전 등'],
    ['☎ 고객센터','방명록'] ];
  function seiHTML(){ return '<div class="kin-sei">'+(SEI.pic?'<img class="kin-sei-pic" src="'+SEI.pic+'" alt="">':'')+'<p class="kin-sei-nm">'+(SEI.name||'')+'</p><ul>'+
    (SEI.lines||[]).map(function(l){ return '<li>'+(SEI.icon===''?'':(SEI.icon||DIV)+' ')+l+'</li>'; }).join('')+'</ul></div>'; }
  function guideHTML(){ return '<div class="kin-gd">'+GUIDE.map(function(g){
      if(typeof g[1]==='string') return '<h4>'+g[0]+'</h4><p>'+g[1]+'</p>';
      return '<h4>'+g[0]+'</h4><dl>'+g[1].map(function(r){ var soon=r[1]==='준비 중'?' class="soon"':'';   // 「준비 중」이면 흐린 글자
        return '<dt'+soon+'>'+r[0]+'</dt><dd'+soon+'>'+r[1]+'</dd>'; }).join('')+'</dl>'; }).join('')+'</div>'; }
  var INFO={ sei:['📝 성향글',seiHTML], guide:['🗺 쿄냐통신 이용 안내',guideHTML] };
  function infoWin(k){
    var id='wInfo_'+k, w=document.getElementById(id);
    if(!w){
      w=document.createElement('div'); w.className='win kw kinfo'; w.id=id;
      w.innerHTML='<div class="tt"><span>'+INFO[k][0]+'</span><button class="x">✕</button></div><div class="sunk bd">'+INFO[k][1]()+'</div>';
      document.body.appendChild(w); winSkin(w,k==='sei');
      w.querySelector('.x').onclick=function(){ w.classList.remove('show'); };
      w.addEventListener('mousedown',function(){ w.style.zIndex=++zTop; });
      w.querySelector('.tt').addEventListener('mousedown',function(e){ if(e.target.classList.contains('x')) return;
        var r=w.getBoundingClientRect(), dx=e.clientX-r.left, dy=e.clientY-r.top;
        function mv(ev){ w.style.left=(ev.clientX-dx)+'px'; w.style.top=Math.max(0,ev.clientY-dy)+'px'; }
        function up(){ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); }
        document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up); e.preventDefault(); });
    }
    w.style.visibility='hidden'; openWin(w);
    w.style.left=Math.max(8,(innerWidth-w.offsetWidth)/2)+'px'; w.style.top=Math.max(8,(innerHeight-w.offsetHeight)/2-30)+'px';
    w.style.visibility='';
  }
  document.addEventListener('click',function(e){ var a=e.target.closest('a[href="#sei"],a[href="#guide"],[data-info]');
    if(!a) return; e.preventDefault(); infoWin(a.dataset.info || a.getAttribute('href').slice(1)); });

  /* 준비 중 링크 */
  document.addEventListener('click',function(e){ var a=e.target.closest('a[href="#soon"]');
    if(a){ e.preventDefault(); pop('준비 중','🚧','아직 준비 중인 서비스예요!<br><small>조금만 기다려 주세요 ♡</small>'); } });

  /* ---------- 창 열기·끌기 ---------- */
  var zTop=90;
  function openWin(w){ w.classList.add('show'); w.style.zIndex=++zTop; }
  document.querySelectorAll('.win').forEach(function(w){
    if(!w.querySelector('.tt')) return;   // 작업대 페이지의 .win 은 건너뛰기
    w.addEventListener('mousedown',function(){ w.style.zIndex=++zTop; });
    w.querySelector('.tt').addEventListener('mousedown',function(e){ if(e.target.classList.contains('x')) return;
      var r=w.getBoundingClientRect(), dx=e.clientX-r.left, dy=e.clientY-r.top;
      function mv(ev){ w.style.right='auto'; w.style.left=(ev.clientX-dx)+'px'; w.style.top=Math.max(0,ev.clientY-dy)+'px'; }
      function up(){ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); }
      document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up); e.preventDefault(); });
  });
  document.querySelectorAll('.win .x').forEach(function(x){ x.onclick=function(){ x.closest('.win').classList.remove('show'); }; });

  /* =========================== 로그인 =========================== */
  /* 💬 채팅 상대 기본값 — kyonya-data.js 에 CHAT 이 없어도 채팅창이 열리게 (있으면 그쪽이 먼저) */
  var CHAT_DEF={
    kyohei: { name:'쿄헤이', av:'<img class="text-emoji" src="https://i.imgur.com/Sp6HITL.gif" />', hello:'세이!!!!! 💕💕 왔어?? 나 계속 기다리고 있었어 🥺✨',
      re:[ [/안녕|하이|ㅎㅇ/,'세이 안녕안녕 🥰💕 오늘도 귀여워 💕💕'],
           [/보고\s*싶/,'🥹🥹🥹 나도나도 진짜 너무 보고 싶어!!! 지금 갈게 기다려 🏃‍♂️💨💨 5분… 아니 3분!!!'],
           [/좋아|사랑/,'ㅠㅠㅠㅠㅠ 세이가 먼저 말해 줬어 😭💕 캡처했어 평생 간직할게 📸✨ 나도 사랑해 우주만큼 💕💕💕💕'],
           [/배고|밥|먹/,'배고파?? 🍚 뭐 먹고 싶어!! 다 사 갈게 🛒💕 푸딩도 사 갈게 당연히 🍮✨'],
           [/ㅋㅋ|ㅎㅎ/,'세이 웃었다… 🥹 오늘 하루 성공이다 진짜 🎉💕'],
           [/^ㅇ+$/,'ㅇ 받았다!!! 💕 이건 좋다는 뜻이지?? 그렇게 알게 🥰🥰'] ],
      def:['응응 💕 세이가 하는 말은 다 좋아 🥰','헉 그렇구나!! 🥺 더 얘기해 줘 세이야 💕💕','잠깐만 나 지금 세이 문자 보고 웃다가 감독님한테 혼남 ㅋㅋㅋ 😂💕','세이야 근데 오늘도 귀여운 거 알지?? 💕✨','알겠어!!! 🫡💕 세이 말이라면 뭐든지!!'] },
    sei: { name:'세이', av:'<img class="text-emoji" src="https://i.imgur.com/qyDkStE.gif" />', hello:'ㅇ',
      re:[ [/보고\s*싶/,'…딱히 나는 안 보고 싶은데. 오고 싶으면 오던가.'], [/좋아|사랑/,'알아. 그만 말해. (읽씹 안 함)'],
           [/배고|밥|먹/,'푸딩. 두 개.'], [/뭐\s*해/,'누워 있음'], [/귀여/,'시끄러.'] ],
      def:['ㅇ','ㅇㅇ','…바보.','알았으니까 연습이나 해.','ㅋ'] }
  };
  var USERS=KY.USERS||{}, CHAT=Object.assign({},CHAT_DEF,KY.CHAT||{}), me=null, mails=[], chatOpened=false;
  on('findId','click',function(){
    pop('아이디/PW 찾기','🔍','<div style="text-align:left">쿄냐통신 회원 목록입니다.<ul class="ids">'+
      Object.keys(USERS).map(function(k){return '<li data-id="'+k+'"><b>'+k+'</b><span>'+USERS[k].hint+'</span></li>'}).join('')+
      '</ul>비밀번호는 아무거나 입력하세요!<span class="warn">※ 진짜 비밀번호는 절대 쓰지 마세요</span></div>',true,'d14 stripe');
    document.querySelectorAll('.ids li').forEach(function(li){ li.onclick=function(){ $('lgId').value=li.dataset.id; close(); $('lgPw').focus(); }; });
  });
  function setUser(id){
    var u=USERS[id.toLowerCase()];
    if(!u) u={name:esc(id),av:'🐣',grade:'🌱 새싹회원',pt:10,welcome:'<b>'+esc(id)+'</b>님 환영합니다!<br>출석 포인트 10P 지급 ♡',blog:'#soon',chatWith:'kyohei',mails:(USERS.guest||{}).mails||[]};
    me=u;
    $('cName').innerHTML=u.name; $('cAv').innerHTML=u.av; $('cGrade').innerHTML=u.grade; $('cPt').innerHTML=u.pt;
    $('myBlog').href=u.blog;
    mails=u.mails.concat(KY.SPAM||[]).map(function(m){ var c={}; for(var k in m)c[k]=m[k]; c.unread=true; return c; });
    var read=(store.get('ky_read_'+id)||'').split(','); mails.forEach(function(m,i){ if(read.indexOf(String(i))>-1) m.unread=false; });
    drawMail(); $('mRead').innerHTML='편지를 눌러서 읽어 보세요 ✉';
    $('chatLog').innerHTML=''; chatOpened=false;
    $('lgForm').hidden=true; $('lgCard').hidden=false; $('loginBox').classList.add('on');
        var sm=$('secretMenu'); if(sm){ sm.classList.add('open'); sm.querySelector('.t').innerHTML = id.toLowerCase()==='sei' ? '세이 전용 게시판' : '회원전용게시판';
          var sa=sm.querySelector('a'); if(sa && sa.dataset.u) sa.href = (id.toLowerCase()==='sei' && sa.dataset.sei) ? sa.dataset.sei : sa.dataset.u; }
    var gn=$('gbName'); if(gn) gn.value=u.name.replace(/<[^>]*>/g,'');
    var k=id.toLowerCase(); if(KY.MICRO_SET && (k==='kyohei'||k==='sei')) KY.MICRO_SET(k);
    return u.welcome;
  }
  on('lgBtn','click',function(){
    var id=$('lgId').value.trim(), pw=$('lgPw').value;
    if(!id){ pop('로그인','🙀','아이디를 입력해 주세요!'); return; }
    if(!pw){ pop('로그인','🙀','비밀번호를 입력해 주세요!'); return; }
    if(id.toLowerCase()==='sei' && pw!==KY.SEI_PW){ $('lgPw').value=''; pop('로그인','',KY.LOGIN_FAIL||'로그인 실패!'); return; }
    $('lgPw').value='';   // 비번은 바로 지움 — 어디에도 저장·전송 안 함
    pop('로그인','⏳','<span class="dots">로그인 중</span>',false);
    setTimeout(function(){ var msg=setUser(id); store.set('ky_login',id); if(KY.MAIL_POP) KY.MAIL_POP(); else if(KY.MAIL_LOAD) KY.MAIL_LOAD(); if(typeof drawOnline==='function') drawOnline(); var u2=USERS[id.toLowerCase()]||{}; pop('로그인 성공',u2.icon!=null?u2.icon:'🎉',msg); },1200);
  });
  on('lgPw','keydown',function(e){ if(e.key==='Enter') $('lgBtn').click(); });
  on('lgOut','click',function(e){ e.preventDefault(); me=null; store.set('ky_login','');
    $('lgForm').hidden=false; $('lgCard').hidden=true; $('loginBox').classList.remove('on');
    var sm=$('secretMenu'); if(sm){ sm.classList.remove('open'); sm.querySelector('.t').innerHTML='회원전용게시판'; var sa=sm.querySelector('a'); if(sa && sa.dataset.u) sa.href=sa.dataset.u; }    document.querySelectorAll('#wMail,#wChat').forEach(function(w){w.classList.remove('show')});
    var gn=$('gbName'); if(gn) gn.value=''; if(KY.MICRO_SET) KY.MICRO_SET('all'); resetOmk();
    if(typeof drawOnline==='function') drawOnline(); pop('로그아웃','',KY.LOGOUT_MSG||'또 놀러 와!'); });
  on('secretMenu','click',function(e){ if(!this.classList.contains('open')){ e.preventDefault(); pop('회원 전용','🔒','로그인한 회원만 볼 수 있어요!'); } });
  // 다른 페이지로 가도 로그인 유지
  var saved=store.get('ky_login'); if(saved && $('lgCard')) setUser(saved);

  /* 메일 */
  function drawMail(){
    if(KY.MAIL_POP && KY.MAIL_POP()) return;   // 📮 진짜 메일(メール 카테고리)이 있으면 그걸로 (kyonya-mail.js)
    $('mList').innerHTML=mails.map(function(m,i){
      return '<li data-i="'+i+'" class="'+(m.unread?'unread':'')+'"><b>'+(m.unread?'● ':'')+m.from+'</b><span>'+m.sub+'</span><time>'+m.date+'</time></li>'; }).join('');
    var n=mails.filter(function(m){return m.unread}).length;
    $('mailN').innerHTML=n; $('mailN').style.display=n?'':'none';
  }
  on('mList','click',function(e){ var li=e.target.closest('li'); if(!li || li.dataset.mail) return;   // 📮 진짜 메일은 kyonya-mail.js 가 처리
    var m=mails[li.dataset.i]; m.unread=false;
    var read=mails.map(function(x,i){return x.unread?null:i}).filter(function(x){return x!==null});
    store.set('ky_read_'+(store.get('ky_login')||''),read.join(','));
    $('mRead').innerHTML='<h4>'+m.sub+'</h4><small>보낸 사람: '+m.from+' · '+m.date+'</small><br><br>'+m.body; drawMail(); });
  // 📮 로그인 카드 「메일」 버튼 → 메일 팝업 (진짜 메일 목록 · 「메일함으로 가기」) · 바로 메일함으로 가려면 kyonya-data.js 에 MAIL_DIRECT:true
  on('openMail','click',function(e){ e.preventDefault();
    if(KY.MAIL_DIRECT) return location.href='/category/'+encodeURIComponent(KY.MAIL_CAT||'メール');
    if(KY.MAIL_POP) KY.MAIL_POP(); openWin($('wMail')); });

  /* 채팅 */
  function who(){ return CHAT[(me||{}).chatWith]||CHAT.kyohei; }
  function say(mine,t){ var d=document.createElement('div'); d.className='kcm'+(mine?' me':'');
    var n=new Date(), tm=n.getHours()+':'+('0'+n.getMinutes()).slice(-2);
    d.innerHTML=(mine?'':'<div class="ca">'+who().av+'</div>')+'<p>'+t+'</p><small>'+tm+'</small>';
    $('chatLog').appendChild(d); $('chatLog').scrollTop=1e5; }

  /* 💌 봉인된 쿄헤이 대사 (작업대 「💌 대사 봉인함」 → kyonya-chat.js) — 세이로 로그인했을 때만
       · 「지금 단계」 묶음에서 골라요 · // 로 나뉜 대사는 「입력 중…」 사이사이 하나씩 */
  var SEAL=null, XK='kyonya-seal';
  function unseal(str){ try{ var s=atob(str), b=new Uint8Array(s.length);
      for(var i=0;i<s.length;i++) b[i]=s.charCodeAt(i)^XK.charCodeAt(i%XK.length);
      return JSON.parse(new TextDecoder().decode(b)); }catch(e){ return null; } }
  function loadSeal(cb){
    if(SEAL!==null){ cb&&cb(); return; }
    var go=function(){ var c=KY.CHAT_SEAL||{}, st=c.st||{};
      SEAL={ sei: st[c.cur]?unseal(st[c.cur]):null, guest: st['손님']?unseal(st['손님']):null }; cb&&cb(); };
    if(KY.CHAT_SEAL) return go();
    var sc=document.createElement('script'); sc.src=(KY.CHAT_URL||'https://miruxoz.github.io/workshop/kyonya/kyonya-chat.js')+'?t='+Math.floor(Date.now()/60000);
    sc.onload=sc.onerror=go; document.body.appendChild(sc);
  }
  // 세이 로그인 = 지금 단계 묶음 · 다른 계정(쿄헤이랑 채팅) = 👥 손님용 묶음 · 없으면 예전 기본 대사
  var S=function(){ if(!SEAL || me.chatWith!=='kyohei') return null; return (store.get('ky_login')||'').toLowerCase()==='sei' ? SEAL.sei : SEAL.guest; };
  var sealOn=function(){ return !!S(); };
  var lastPick={};
  function pickV(key,arr){ if(!arr||!arr.length) return null; var i=Math.floor(Math.random()*arr.length);
    if(arr.length>1 && i===lastPick[key]) i=(i+1)%arr.length; lastPick[key]=i; return arr[i]; }
  function timeKey(){ var h=new Date().getHours(); return h<5?'새벽':h<11?'아침':h<17?'낮':h<21?'저녁':'밤'; }
  var timeUsed=0;
  function sealReply(t){
    var low=t.toLowerCase(), hit=null, best=0;
    var Z=S(); Z.re.forEach(function(r,ri){ r[0].forEach(function(k){ if(k && low.indexOf(k.toLowerCase())>-1 && k.length>best){ best=k.length; hit=ri; } }); });
    if(hit!==null) return pickV('r'+hit,Z.re[hit][1]);
    var tk=timeKey(), tl=Z.tm&&Z.tm[tk];
    if(tl && tl.length && Date.now()-timeUsed>10*60000 && Math.random()<.4){ timeUsed=Date.now(); return pickV('t'+tk,tl); }
    return pickV('def',Z.def) || ['…'];
  }
  var busy=false, queue=[];
  function sendMany(msgs){   // 여러 줄 → 입력 중… 끼워서 차례로
    busy=true; var name=who().name, i=0;
    (function next(){
      if(i>=msgs.length){ busy=false; if(queue.length) sendMany(queue.shift()); else pokeLater(); return; }
      var m=msgs[i++]; $('typing').innerHTML=name+' 님이 입력 중…';
      setTimeout(function(){ $('typing').innerHTML=''; say(false,esc(m)); setTimeout(next, 250+Math.random()*500); }, Math.min(2600, 700+m.length*45+Math.random()*600));
    })();
  }
  function reply(msgs){ if(busy) queue.push(msgs); else sendMany(msgs); }
  /* 📨 씹혀도 선톡 — 쿄헤이가 말한 뒤 세이가 답이 없으면 @선톡 (창이 열려 있을 때)
       kyonya-data.js 에서 바꾸기: POKE_MIN:40, POKE_MAX:80 (초) · POKE_TIMES:3 (연달아 최대 몇 번 · 0 = 끄기) */
  var pokeT=null, pokeN=0;
  function pokeLater(){ clearTimeout(pokeT); var Z=S(), lim=KY.POKE_TIMES!=null?KY.POKE_TIMES:3;
    if(!Z || !Z.pk || !Z.pk.length || pokeN>=lim) return;
    var lo=(KY.POKE_MIN||40)*1000, hi=Math.max(lo,(KY.POKE_MAX||80)*1000);
    pokeT=setTimeout(function(){ var w=$('wChat'); if(!w || !w.classList.contains('show') || busy){ pokeLater(); return; }
      pokeN++; reply(pickV('pk',Z.pk)); }, lo+Math.random()*(hi-lo)); }

  on('openChat','click',function(e){ e.preventDefault(); $('chatT').innerHTML='💬 '+(KY.CHAT_TITLE||'CHAT')+' · '+who().name; openWin($('wChat'));
    loadSeal(function(){
      if(!chatOpened){ chatOpened=true;
        if(sealOn() && S().hi && S().hi.length) reply(pickV('hi',S().hi)); else say(false,who().hello); }
    }); $('chatIn').focus(); });
  function send(){ var t=$('chatIn').value.trim(); if(!t) return; $('chatIn').value='';
    say(true,esc(t)); clearTimeout(pokeT); pokeN=0;
    if(sealOn()){ setTimeout(function(){ reply(sealReply(t)); }, 300+Math.random()*700); return; }
    var c=who(), rep=null;
    c.re.forEach(function(r){ if(!rep && r[0].test(t)) rep=r[1]; });
    if(!rep) rep=c.def[Math.floor(Math.random()*c.def.length)];
    $('typing').innerHTML=c.name+' 님이 입력 중…';
    setTimeout(function(){ $('typing').innerHTML=''; say(false,rep); }, 900+Math.random()*900); }
  on('chatSend','click',send);
  on('chatIn','keydown',function(e){ if(e.key==='Enter' && !e.isComposing) send(); });
  on('myBlog','click',function(e){ if(this.getAttribute('href')==='#soon') return; });


  /* =========================== 헤더: 메뉴 · 시계 · D+ · 접속 중 =========================== */
  document.querySelectorAll('.m2 [data-dd]').forEach(function(mi){
    mi.firstElementChild.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation();
      var o=mi.classList.contains('open');
      document.querySelectorAll('.m2 .open').forEach(function(x){x.classList.remove('open')});
      if(!o) mi.classList.add('open'); });
  });
  document.addEventListener('click',function(){
    document.querySelectorAll('.m2 .open').forEach(function(x){x.classList.remove('open')});
    var ol=$('onList'); if(ol) ol.classList.remove('show'); });
  function clk(){ var c=$('clock'); if(!c) return; var d=new Date();
    c.innerHTML=('0'+d.getHours()).slice(-2)+'<i>:</i>'+('0'+d.getMinutes()).slice(-2); }
  clk(); setInterval(clk,10000);
  if($('dday') && KY.DDAY_START){ var p=KY.DDAY_START.split('-'), st0=new Date(+p[0],+p[1]-1,+p[2]), t0=new Date(); t0.setHours(0,0,0,0);
    $('dday').innerHTML='D+'+(Math.round((t0-st0)/864e5)+1); }
  /* 📅 작품 속 오늘 — 글 제목 맨 앞 【2/14】·{02/14} 중 제일 늦은 날 · 기억해 뒀다가 모든 페이지 상태 줄에 표시
       (글이 없을 땐 kyonya-data.js 의 STORY_START:'2014-02-01') */
  KY.DAYS_OF=function(mm,y0){ var y=+(mm[1]||y0), a=new Date(y,+mm[2]-1,+mm[3]), b=a; if(mm[6]){ b=new Date(+(mm[4]||y),+mm[5]-1,+mm[6]); if(!mm[4] && b<a) b.setFullYear(y+1); } var o=[]; for(var x=new Date(a); x<=b && o.length<400; x.setDate(x.getDate()+1)) o.push([x.getFullYear(),x.getMonth()+1,x.getDate()]); return o; };   // 📅 제목 날짜 {01/01} · {01/01-01/05} → 그 기간의 [년,월,일] 목록
  var SRE=/^\s*[【{｛]\s*\*?\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[~\-–〜～]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2}))?\s*[】}｝]\s*/;
  KY.STORY=(function(){ var m=String(store.get('ky_story')||KY.STORY_START||'').match(/(\d+)-(\d+)-(\d+)/);
    return m?new Date(+m[1],+m[2]-1,+m[3]):null; })();
  function storyPaint(){ var d=KY.STORY; if(!d) return;
    var el=$('storyDate'), z=function(n){return (n<10?'0':'')+n};
    if(!el) [].some.call(document.querySelectorAll('.stbar>span'),function(x){ if(!x.children.length && /\d{4}年\s*\d{1,2}月\s*\d{1,2}日/.test(x.textContent)){ el=x; return true; } });
    if(el) el.textContent=d.getFullYear()+'年'+z(d.getMonth()+1)+'月'+z(d.getDate())+'日 ('+'日月火水木金土'.charAt(d.getDay())+')'; }
  KY.STORY_FROM=function(titles){ var y0=(KY.CAL_FROM||[2014])[0], best=null;
    titles.forEach(function(t){ var mm=String(t).match(SRE); if(!mm) return;
      var q=KY.DAYS_OF(mm,y0).pop(), d=new Date(q[0],q[1]-1,q[2]); if(!best||d>best) best=d; });   // 기간이면 끝나는 날 기준
    if(!best) return;
    KY.STORY=best; store.set('ky_story',best.getFullYear()+'-'+(best.getMonth()+1)+'-'+best.getDate()); store.set('ky_story_t',String(Date.now())); storyPaint(); };
  /* =========================== 📅 캘린더 공용 (홈 이번 주 띠 + カレンダー 화면) ===========================
       ⚾ 2014 시즌 일정 (실제 NPB 2014 + 블루윙스 행사) · KY.CAL_SEASON 이 있으면 그걸 써요
         하루짜리: {d:'2014-03-28', e:'⚾', t:'개막전', s:'짧게'} · 기간: {from:'…', to:'…', t:'교류전', c:'색'} */
  KY.SEASON_DEF=KY.CAL_SEASON||[
    {from:'2014-02-01',to:'2014-02-28',t:'🌺 오키나와 스프링캠프',c:'#ffd7e4'},
    {from:'2014-03-01',to:'2014-03-23',t:'🧢 오픈전',c:'#d8ecd2'},
    {from:'2014-05-20',to:'2014-06-22',t:'🤝 세·파 교류전',c:'#d6e6f7'},
    {from:'2014-10-11',to:'2014-10-20',t:'🔥 클라이맥스 시리즈',c:'#ffe2c4'},
    {from:'2014-10-25',to:'2014-11-02',t:'🏆 일본시리즈',c:'#fff1b8'},
    {from:'2014-11-03',to:'2014-11-20',t:'🍂 가을 캠프',c:'#f3e0d2'},
    {from:'2014-12-01',to:'2014-12-25',t:'💰 연봉협상 · 스토브리그',c:'#e8e0f5'},
    {d:'2014-02-01',e:'🌺',t:'캠프 인! 오키나와 스프링캠프 시작'},
    {d:'2014-03-28',e:'⚾',t:'정규 시즌 개막'},
    {d:'2014-07-17',e:'🌱',t:'프레시 올스타'},
    {d:'2014-07-18',e:'⭐',t:'올스타전 1차전'},
    {d:'2014-07-19',e:'⭐',t:'올스타전 2차전'},
    {d:'2014-10-07',e:'🏁',t:'정규 시즌 마지막 경기'},
    {d:'2014-10-23',e:'📝',t:'드래프트 회의'},
    {d:'2014-11-23',e:'🎉',t:'블루윙스 팬감사제'}
  ];
  (function(){
    var z=function(n){return (n<10?'0':'')+n}, K=function(y,m,d){return y+'-'+z(m)+'-'+z(d)};
    var BAND={}, ONE={}, EVX={}, SCH={};
    KY.SEASON_DEF.forEach(function(x){
      if(x.d){ (ONE[x.d]=ONE[x.d]||[]).push([(x.e||'⚾')+' '+(x.s||x.t),x.t]); return; }
      for(var dt=new Date(x.from+'T00:00:00'), end=new Date(x.to+'T00:00:00'); dt<=end; dt.setDate(dt.getDate()+1)){
        var k=K(dt.getFullYear(),dt.getMonth()+1,dt.getDate()); if(!BAND[k]) BAND[k]=x; }
    });
    Object.keys(KY.CAL_EV||{}).forEach(function(k){ var p=k.split('-'), kk=K(+p[0],+p[1],+p[2]);
      [].concat(KY.CAL_EV[k]).forEach(function(v){ v=[].concat(v); (EVX[kk]=EVX[kk]||[]).push([v[0],v[1]||'']); }); });
    KY.CAL_KEY=K;
    KY.CAL_BAND=function(y,m,d){ return BAND[K(y,m,d)]; };
    /* 그날 일정 = 매년 같은 날 + 시즌 하루짜리 + CAL_EV + 「주간 일정」 글 */
    KY.CAL_DAY=function(y,m,d){ var k=K(y,m,d), fix=(KY.CAL_DAYS||{})[m+'-'+d];
      var seen={};   // 같은 일정이 두 군데 적혀 있으면 한 번만
      return [].concat(fix?[[fix[0]+' '+fix[1],'']]:[], ONE[k]||[], EVX[k]||[], SCH[k]||[]).filter(function(x){ var q=String(x[0]).replace(/\s+/g,''); if(seen[q]) return false; seen[q]=1; return true; }); };
    /* 「주간 일정」 글 읽기 — 줄마다 「02/11 ⚾ 연습경기 | vs 이글스 · 13:00」 */
    /* 「주간 일정」 글 → {ev 일정, note 구단 전달사항, hap 🎲 해프닝} (날짜 키마다)
         일정 줄 「02/11 (화) ⚾ 연습경기 | vs 이글스 · 13:00」
         📋 구단 전달사항 아래 줄 「02/11 · 버스 07:00 출발」 · 🎲 해프닝 추천 아래 줄 「1. 02/13 · 비가 와서…」 */
    KY.CAL_PARSE_X=function(t){ var o={ev:{},note:{},hap:{}}, sec='ev', y0=(KY.CAL_FROM||[2014])[0], ym=String(t).match(/(20\d\d)\s*[\/.년-]/); if(ym) y0=+ym[1];
      String(t).replace(/\r/g,'').split('\n').forEach(function(l){
        if(/^\s*🎲/.test(l)){ sec='hap'; return; }
        if(/^\s*📋?\s*\[?\s*구단\s*전달\s*사항/.test(l)){ sec='note'; return; }
        var m=l.match(/^\s*(?:\d+\s*[.)]\s*)?[-*•]?\s*(\d{1,2})\s*[\/.월]\s*(\d{1,2})\s*일?\s*(?:[(（][^)）]*[)）])?\s*[:：·・\-]?\s*(.+?)\s*$/); if(!m) return;
        var k=K(y0,+m[1],+m[2]), body=m[3];
        if(sec==='ev'){ var b=body.split(/\s*[|｜]\s*/); if(b[0]) (o.ev[k]=o.ev[k]||[]).push([b[0],b.slice(1).join(' · ')]); }
        else (o[sec][k]=o[sec][k]||[]).push(body); });
      return o; };
    KY.CAL_PARSE=function(t){ return KY.CAL_PARSE_X(t).ev; };
    var CK='ky_calsched', CAT=KY.CAL_CAT||'カレンダー', busy=null;
    var NOTE={}, HAP={};
    function use(ev,note,hap){ SCH={}; for(var k in ev) SCH[k]=ev[k]; NOTE=note||{}; HAP=hap||{}; }
    KY.CAL_NOTE=function(y,m,d){ return NOTE[K(y,m,d)]||[]; };
    KY.CAL_HAP=function(y,m,d){ return HAP[K(y,m,d)]||[]; };
    try{ var c0=JSON.parse(localStorage.getItem(CK)||'null'); if(c0) use(c0.ev,c0.note,c0.hap); }catch(e){}
    KY.CAL_SCHED=function(cb,force){
      var c=null; try{ c=JSON.parse(localStorage.getItem(CK)||'null'); }catch(e){}
      if(c && !force && Date.now()-c.at<10*60e3){ use(c.ev,c.note,c.hap); if(cb) cb(); return; }
      if(PREVIEW){ if(KY.DEMO_SCHED){ var dx=KY.CAL_PARSE_X(KY.DEMO_SCHED); use(dx.ev,dx.note,dx.hap); } if(cb) cb(); return; }
      if(!busy) busy=new Promise(function(ok){
        var links=[], seen={};
        function page(n){ return fetch('/category/'+encodeURIComponent(CAT)+'?page='+n,{credentials:'same-origin'}).then(function(r){return r.text()}).then(function(h){
            var doc=new DOMParser().parseFromString(h,'text/html'), got=0;
            [].forEach.call(doc.querySelectorAll('.la-list li a'),function(a){ var u=a.getAttribute('href'); if(u && !seen[u]){ seen[u]=1; links.push(u); got++; } });
            return got && n<20 ? page(n+1) : links; }).catch(function(){ return links; }); }
        page(1).then(function(L){ var ev={}, note={}, hap={};
          return Promise.all(L.map(function(u){ return fetch(u,{credentials:'same-origin'}).then(function(r){return r.text()}).then(function(h){
            var doc=new DOMParser().parseFromString(h,'text/html'), b=doc.querySelector('.la-post .la-body'); if(!b) return;
            var pre=b.querySelector('pre.cal-wk'), t=pre?pre.textContent:(KY.PLAIN?KY.PLAIN(b):b.textContent);
            if(!/주간\s*일정/.test(t.slice(0,200))) return;
            var one=KY.CAL_PARSE_X(t); [['ev',ev],['note',note],['hap',hap]].forEach(function(q){ for(var k in one[q[0]]) q[1][k]=(q[1][k]||[]).concat(one[q[0]][k]); });
            }).catch(function(){}); })).then(function(){ return [ev,note,hap]; });
        }).then(function(r){ use(r[0],r[1],r[2]); try{ localStorage.setItem(CK,JSON.stringify({at:Date.now(),ev:r[0],note:r[1],hap:r[2]})); }catch(e){} ok(); });
      });
      busy.then(function(){ busy=null; if(cb) cb(); });
    };
  })();
  /* =========================== 📰 흐르는 띠 (자동) ===========================
       [오늘] 작품 속 오늘 일정 · [구단 공지] 그날 전달사항 · [D-n] 다음 시즌 일정까지 · [NEW] 새 글 · [뉴스] · [同好会] · 그리고 kyonya-data.js TICKER (직접 쓴 문구·가짜 광고) */
  KY.TICK_BUILD=function(all){
    var el=$('tickTx'); if(!el) return;
    var C=KY.CAT||{}, NEWS=C.news||'にゃにゃニュース', MICRO=C.micro||'ひとりごと', CLUB=KY.CLUB_CAT||'同好会', CAL=KY.CAL_CAT||'カレンダー';
    var strip=function(t){ return String(t).replace(/^\s*[【{｛]\s*\*?\s*(?:\d{4}\s*[\/.\-]\s*)?\d{1,2}\s*[\/.\-]\s*\d{1,2}(?:\s*[~\-–〜～]\s*(?:\d{4}\s*[\/.\-]\s*)?\d{1,2}\s*[\/.\-]\s*\d{1,2})?\s*[】}｝]\s*/,''); };
    var build=function(){
      var it=[], s=KY.STORY, WD='日月火水木金土';
      if(s && KY.CAL_DAY){ var y=s.getFullYear(), m=s.getMonth()+1, d=s.getDate(), ev=KY.CAL_DAY(y,m,d).slice(0,2).map(function(x){return esc(x[0])});
        if(ev.length) it.push('[오늘] '+m+'/'+d+'('+WD[s.getDay()]+') '+ev.join(' · '));
        var nt=KY.CAL_NOTE?KY.CAL_NOTE(y,m,d):[]; if(nt.length) it.push('[구단 공지] '+nt.map(esc).join(' · '));
        var nx=null, today=new Date(y,m-1,d);
        (KY.SEASON_DEF||[]).forEach(function(x){ if(!x.d) return; var t=new Date(x.d+'T00:00:00'); if(t>today && (!nx || t<nx.t)) nx={t:t,x:x}; });
        if(nx){ var n=Math.round((nx.t-today)/864e5); it.push('[D-'+n+'] '+esc(nx.x.t)+'까지'); } }
      var mine=all.filter(function(p){ var c=p.cat||''; return c.indexOf(NEWS)<0 && c.indexOf(MICRO)<0 && c.indexOf(CAL)<0 && c.indexOf(CLUB)<0; }).slice(0,2);
      mine.forEach(function(p){ it.push('[NEW] '+esc(strip(p.title))+' 업데이트!'); });
      all.filter(function(p){ return (p.cat||'').indexOf(NEWS)>=0; }).slice(0,2).forEach(function(p){ it.push('[뉴스] '+esc(strip(p.title))); });
      var cl=all.filter(function(p){ return (p.cat||'').indexOf(CLUB)>=0; })[0]; if(cl) it.push('[同好会] '+esc(strip(cl.title)));
      if(KY.TICKER) it=it.concat([].concat(KY.TICKER));
      if(it.length){ var h=it.join(' ♥ ')+' ♥ '; KY.TICK_SET(h);
        try{ localStorage.setItem('ky_tick',JSON.stringify({h:h,t:Date.now()})); }catch(e){} }   // 다른 페이지에서도 같은 띠가 흐르게 저장
    };
    build(); if(KY.CAL_SCHED) KY.CAL_SCHED(build);
  };
  /* =========================== 🔍 실시간 검색어 (뉴스 글의 [실시간 검색어]) ===========================
       뉴스 OOC 끝에 붙는 「1. 검색어 | ▲2」 10줄 → 제일 최근 뉴스 글에서 읽어요 (없으면 kyonya-data.js HOT 그대로) */
  KY.HOT_PARSE=function(t){ var m=String(t).split(/\[\s*실시간\s*검색어\s*\]/)[1]; if(!m) return null; var L=[];
    // 「1. 검색어 | ▲2」 — 티스토리가 「1.」을 번호 목록으로 바꿔서 숫자가 사라져도 「검색어 | ▲2」면 읽어요
    m.split('\n').some(function(l){ l=l.replace(/\u00a0/g,' ').trim(); if(!l) return false; if(/^\[/.test(l) || /^```/.test(l)) return L.length>0;
      var x=l.match(/^(?:(\d+)\s*[.)．]\s*)?(.+?)\s*[|｜]\s*(\S+)\s*$/) || l.match(/^(\d+)\s*[.)．]\s*(.+?)\s*$/);
      if(!x) return L.length>0; L.push([x[2],x[3]||'-']); return L.length>=10; });
    return L.length?L:null; };
  KY.HOT_LOAD=function(all){
    if(!$('hotList') && !$('hotRoll')) return;
    var NEWS=(KY.CAT&&KY.CAT.news)||'にゃにゃニュース', news=all.filter(function(p){ return (p.cat||'').indexOf(NEWS)>=0; }).slice(0,3);
    if(!news.length || PREVIEW) return;
    var c=null; try{ c=JSON.parse(localStorage.getItem('ky_hot')||'null'); }catch(e){}
    if(c && c.link===news[0].link){ KY.HOT_DRAW(c.list); return; }
    (function next(i){ if(i>=news.length) return;
      fetch(news[i].link,{credentials:'same-origin'}).then(function(r){return r.text()}).then(function(h){
        var doc=new DOMParser().parseFromString(h,'text/html'), b=doc.querySelector('.la-post .la-body'), L=b?KY.HOT_PARSE(KY.PLAIN?KY.PLAIN(b):b.textContent):null;
        if(!L){ console.log('[실검] '+news[i].link+' 에서 [실시간 검색어]를 못 찾았어요'); return next(i+1); }
        KY.HOT_DRAW(L); try{ localStorage.setItem('ky_hot',JSON.stringify({link:news[0].link,list:L})); }catch(e){} }).catch(function(){ next(i+1); });
    })(0);
  };
  storyPaint();
  if(!isHome && Date.now()-(+store.get('ky_story_t')||0)>30*60000)   // 홈이 아니면 30분에 한 번만 살짝 확인
    fetch('/rss').then(function(r){return r.text()}).then(function(xml){
      var doc=new DOMParser().parseFromString(xml,'text/xml'), ta=document.createElement('textarea');
      KY.STORY_FROM([].map.call(doc.querySelectorAll('item>title'),function(e){ ta.innerHTML=e.textContent; return ta.value; }));
    }).catch(function(){});
  function drawOnline(){ var L=(KY.ONLINE||[]).slice(), me2=store.get('ky_login');
    if(me2){ var u=USERS[me2.toLowerCase()]; L.unshift([u?u.av:'🐣',esc(me2),'나']); } else L.push(['👀','손님','나']);
    var seen={}; L=L.filter(function(x){ var k=String(x[1]).toLowerCase(); if(seen[k]) return false; seen[k]=1; return true; });
    if($('onN')) $('onN').innerHTML=L.length;
    if($('onList')) $('onList').innerHTML=L.map(function(x){return '<div>'+x[0]+' '+x[1]+' <em>'+x[2]+'</em></div>'}).join(''); }
  drawOnline();
  on('onBtn','click',function(e){ e.stopPropagation(); $('onList').classList.toggle('show'); });
  /* =========================== 흐르는 띠·인기 검색어·패밀리 =========================== */
  /* 흐르는 속도는 글 길이와 상관없이 일정하게 — 1초에 TICK_SPEED px (kyonya-data.js 에서 바꿀 수 있어요 · 작을수록 느려요) */
  KY.TICK_SET=function(html){ var el=$('tickTx'); if(!el) return; el.innerHTML=html;
    requestAnimationFrame(function(){ el.style.animationDuration=Math.max(10,el.scrollWidth/(KY.TICK_SPEED||45))+'s'; }); };
  if($('tickTx') && KY.TICKER) KY.TICK_SET([].concat(KY.TICKER).join(' ♥ '));
  /* 🔍 실시간 검색어 — 처음엔 kyonya-data.js HOT, 뉴스 글에 [실시간 검색어] 가 있으면 그걸로 바꿔요 */
  var hotRI=0, hotTimer=null;
  KY.HOT_DRAW=function(L){
    if(!L || !L.length) return;
    if($('hotList')) $('hotList').innerHTML=L.map(function(h,i){
      var v=h[1]==='NEW'?'<em class="n">NEW</em>':'<em>'+esc(h[1]||'-')+'</em>';
      return '<li><b>'+(i+1)+'</b><a href="/search/'+encodeURIComponent(h[0])+'">'+esc(h[0])+'</a>'+v+'</li>'; }).join('');
    if($('hotRoll')){ var hr=$('hotRoll'); hotRI=0; hr.style.transform='';
      hr.innerHTML=L.map(function(h,i){ return '<p><b>'+(i+1)+'</b>'+esc(h[0])+'</p>'; }).join('');
      clearInterval(hotTimer); hotTimer=setInterval(function(){ hotRI=(hotRI+1)%L.length; hr.style.transform='translateY('+(-18*hotRI)+'px)'; },2500); }
  };
  KY.HOT_DRAW(KY.HOT);
  on('hotRollBtn','click',function(){ $('hotBox').classList.toggle('fold'); });
  if($('famSel')){ var fam=KY.FAMILY||[];
    if(!fam.length){ var fb=$('famSel').closest('.fam'); if(fb) fb.style.display='none'; }   // 패밀리 사이트가 없으면 칸째 숨기기
    fam.forEach(function(f){ var o=document.createElement('option'); o.value=f[1]; o.innerHTML=f[0]; $('famSel').appendChild(o); }); }
  on('famGo','click',function(){ var v=$('famSel').value; if(!v){ pop('패밀리 사이트','🔗','갈 곳을 골라 주세요!'); return; } window.open(v,'_blank'); });



  /* 📰🔍 홈이 아닌 페이지: 홈에서 만들어 둔 흐르는 띠 · 실시간 검색어를 꺼내 보여요
         저장된 게 없거나 30분이 지났으면 RSS를 한 번만 읽어서 새로 만들어요 */
  if(!isHome && !PREVIEW){
    var tc=null; try{ tc=JSON.parse(localStorage.getItem('ky_tick')||'null'); }catch(e){}
    if(tc && tc.h) KY.TICK_SET(tc.h);
    try{ var hc=JSON.parse(localStorage.getItem('ky_hot')||'null'); if(hc && hc.list && KY.HOT_DRAW) KY.HOT_DRAW(hc.list); }catch(e){}
    if(!tc || Date.now()-(+tc.t||0)>30*60000)
      fetch('/rss').then(function(r){return r.text()}).then(function(xml){
        var doc=new DOMParser().parseFromString(xml,'text/xml'), ta=document.createElement('textarea'), un=function(t){ ta.innerHTML=t; return ta.value; };
        var all=[].map.call(doc.querySelectorAll('item'),function(it){ var g=function(q){ var e=it.querySelector(q); return e?e.textContent:''; };
          return {title:un(g('title')),link:g('link'),cat:un(g('category')),date:new Date(g('pubDate'))}; });
        if(KY.TICK_BUILD) KY.TICK_BUILD(all);
        if(KY.HOT_LOAD) KY.HOT_LOAD(all);
      }).catch(function(){});
  }

  /* =========================== 홈 전용 =========================== */
  if(isHome){
    /* 갱신내역·알림 */
        if($('updList')) $('updList').innerHTML=(KY.UPDATES||[]).map(function(u){
      return '<div><time>'+u.d+'</time><span class="tx">'+u.t+(u.new?'<span class="n">NEW</span>':'')+'</span></div>'; }).join('');   // 날짜 칸 | 내용 칸 따로 (두 줄이 돼도 날짜 밑으로 안 내려가요)
          /* 투두 — kyonya-data.js 의 TODO */
    if($('todoList')) $('todoList').innerHTML=(KY.TODO||[]).map(function(t){
      return '<li'+(t[1]?' class="done"':'')+'>'+t[0]+'</li>'; }).join('') || '<li>할 일 없음 ♡</li>';
    /* 📱 2×2 그림 키패드 + 今日の予定 카드 (12/08 F안)
         키패드 그림·주소는 kyonya-data.js 의 KY.QUICK:[{t:'이름', u:'주소', img:'그림 주소'}, …] 로 바꿀 수 있어요
         PC: 오른쪽 칸(UPDATE LOG 밑)에 키패드 · 폰: 키패드 | 今日の予定 나란히 (kyonya-mob.js 가 옮겨요) */
    (function(){
      var side=document.querySelector('.main-row .side'); if(!side) return;
      var Q=KY.QUICK||[
        {t:'아카이브',u:'/category/アーカイブ',img:'https://i.pinimg.com/736x/2e/03/b8/2e03b88de9a84f6165f9c731b2396ed3.jpg'},
        {t:'연구실',u:'/category/研究室',img:'https://i.pinimg.com/736x/72/f4/eb/72f4eb5fa428f048457f37f02aac808f.jpg'},
        {t:'401채널',u:'/category/401ch',img:'https://i.pinimg.com/736x/3d/a9/00/3da9006a04355d4bf3e5310f8a0a2d5f.jpg'},
        {t:'쿄헤이 폰 (준비 중)',u:'#soon',img:'https://i.pinimg.com/1200x/7b/a2/fb/7ba2fb543eaf2f33fcda24ad12d549ab.jpg'}];
      var kp=document.createElement('div'); kp.className='kyq';
      kp.innerHTML=Q.map(function(q){ return '<a href="'+esc(q.u||'#soon')+'" title="'+esc(q.t)+'" aria-label="'+esc(q.t)+'"><span class="pic" style="background-image:url(\''+esc(q.img)+'\')"></span></a>'; }).join('');
      var day=document.createElement('div'); day.className='kyd'; day.id='kDay';
      side.appendChild(kp); side.appendChild(day);
      var wk=$('kWeek');
      function paint(){ if(!wk) return;
        var g=function(s){ var e=wk.querySelector(s); return e?e.textContent:''; };
        var m=g('.kwk-day .kwk-ttl').match(/(\d+)月\s*(\d+)日\s*\(([^)]+)\)/), col=wk.querySelector('.kwk-c.show')||wk.querySelector('.kwk-c.today');
        if(!m) return;
        var li=col?[].filter.call(col.querySelectorAll('li'),function(x){ return x.textContent.trim() && !x.classList.contains('kwk-mr'); }).map(function(x){
          var e=x.querySelector('.kwk-e'), em=e?e.textContent:'', tm=(x.getAttribute('data-t')||'').match(/\d{1,2}:\d{2}/);
          return '<li><i>'+esc(em)+'</i>'+(tm?'<em>'+tm[0]+'</em>':'')+'<span>'+esc(x.textContent.replace(em,'').trim())+'</span></li>'; }).join(''):'';
        var more=wk.querySelector('.kwk-more'), ssn=g('.kwk-ssn').trim();
        day.innerHTML='<span class="kyd-rb">♡ 今日の予定 ♡</span>'+
          '<div class="kyd-day"><span class="kyd-nv" data-x="-1" title="전날">◁</span><span>'+m[1]+'/'+m[2]+' ('+esc(m[3])+')</span><span class="kyd-nv" data-x="1" title="다음 날">▷</span></div>'+
          (ssn?'<div class="kyd-ssn">'+esc(ssn)+'</div>':'')+
          (li?'<ul>'+li+'</ul>':'<div class="kyd-none">일정 없음 ♡</div>')+
          '<a class="kyd-more" href="'+esc(more?more.getAttribute('href'):'/category/カレンダー')+'">カレンダー →</a>'; }
      day.addEventListener('click',function(e){ var n=e.target.closest('.kyd-nv'); if(!n||!wk) return;
        var r=wk.querySelector('.kwk-day .kwk-nav[data-x="'+n.dataset.x+'"]'); if(r) r.click(); });
      if(wk){ new MutationObserver(paint).observe(wk,{childList:true,subtree:true}); paint(); }
    })();
    if($('ntcD') && KY.NOTICE){ $('ntcD').innerHTML=KY.NOTICE.d; $('ntcT').innerHTML=KY.NOTICE.t; }

        /* ---- 🗓 달력 (2014 이야기 달력) — 제목 맨 앞 【2/14】 를 읽어서 스티커 ---- */
    (function(){
      var el=$('kCal'), wk=$('kWeek'); if(!el&&!wk) return;
      var RE=/^\s*[【{｛]\s*\*?\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[~\-–〜～]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2}))?\s*[】}｝]\s*/;
      var F=KY.CAL_FROM||[2014,2], T=KY.CAL_TO||[2014,12], STK=KY.CAL_STK||{}, DAYS=KY.CAL_DAYS||{}, EV={}, cur=F.slice(), CH={}, WEV={};
      /* ⚾ 2014 시즌 일정 (실제 NPB 2014 + 블루윙스 행사) · KY.CAL_SEASON 이 있으면 그걸 써요
           하루짜리: {d:'2014-03-28', e:'⚾', t:'개막전'} · 기간: {from:'…', to:'…', t:'교류전', c:'색'} (날짜 밑에 색 띠) */
      var SEASON=KY.SEASON_DEF;
      var BAND={};
      SEASON.forEach(function(x){
        if(x.d){ (EV[x.d]=EV[x.d]||[]).push({e:x.e||'⚾',t:x.t,season:1}); (WEV[x.d]=WEV[x.d]||[]).push([(x.e||'⚾')+' '+(x.s||x.t),x.t]); return; }
        for(var dt=new Date(x.from+'T00:00:00'), end=new Date(x.to+'T00:00:00'); dt<=end; dt.setDate(dt.getDate()+1)){
          var k=dt.getFullYear()+'-'+(dt.getMonth()<9?'0':'')+(dt.getMonth()+1)+'-'+(dt.getDate()<10?'0':'')+dt.getDate();
          if(!BAND[k]) BAND[k]=x; }
      });
      /* ✏ 일정 (kyonya-data.js CAL_EV) — '2014-02-11':[['⚾ 연습경기','vs 이글스 · 기노자 13:00'], …] */
      Object.keys(KY.CAL_EV||{}).forEach(function(k){
        var p=k.split('-'), kk=p[0]+'-'+(p[1].length<2?'0':'')+p[1]+'-'+(p[2].length<2?'0':'')+p[2];
        [].concat(KY.CAL_EV[k]).forEach(function(v){ v=[].concat(v); (WEV[kk]=WEV[kk]||[]).push([v[0],v[1]||v[0]]);
          var e=String(v[0]).split(' ')[0]; (EV[kk]=EV[kk]||[]).push({e:e,t:String(v[0]).replace(e,'').trim()+(v[1]?' · '+v[1]:''),season:1}); });
      });
      var YK='日月火水木金土'.split('');
      function pad(n){ return (n<10?'0':'')+n; }
      function key(y,m,d){ return y+'-'+pad(m)+'-'+pad(d); }
      function idx(a){ return a[0]*12+a[1]; }
      function stk(s,i,r){
        var face=/^https?:/.test(s.e)?'<img src="'+s.e+'" alt="">':s.e, tag=s.link?'a':'span';
        return '<'+tag+(s.link?' href="'+s.link+'"':'')+' class="kcal-stk'+(i?' two':'')+'" style="--r:'+r+'deg" data-t="'+esc(s.t)+'">'+face+'</'+tag+'>';
      }
      function isToday(y,m,d){ var s=KY.STORY; return s && s.getFullYear()===y && s.getMonth()+1===m && s.getDate()===d; }
      function draw(){ if(!el) return;
        var y=cur[0], m=cur[1], first=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate(), h='', d=1-first;
        for(var w=0;w<6&&d<=days;w++){ h+='<tr>';
          for(var k=0;k<7;k++,d++){
            if(d<1||d>days){ h+='<td class="out"><span class="n">0</span></td>'; continue; }
            var fix=DAYS[m+'-'+d], st=(fix?[{e:fix[0],t:fix[1]}]:[]).concat(EV[key(y,m,d)]||[]), r=[-12,8,-6,12,-9][d%5], bd=BAND[key(y,m,d)];
            st.sort(function(a,b){ return (a.season?1:0)-(b.season?1:0); });   // 글 스티커가 먼저, 시즌 일정은 그다음
            var cl=(st.length?'ev ':'')+(isToday(y,m,d)?'today':'');
            h+='<td'+(cl?' class="'+cl.trim()+'"':'')+'><span class="n">'+d+'</span>'+st.slice(0,2).map(function(s,i){ return stk(s,i,i?-r:r); }).join('')+
              (bd?'<i class="kcal-band" style="background:'+bd.c+'" data-t="'+esc(bd.t)+'"></i>':'')+'</td>';
          }
          h+='</tr>'; }
        el.innerHTML='<div class="kcal-nav"><span class="kcal-arw'+(idx(cur)<=idx(F)?' off':'')+'" data-d="-1">◀</span>'+
          '<span class="kcal-rb">'+y+'年 '+m+'月</span>'+
          '<span class="kcal-arw'+(idx(cur)>=idx(T)?' off':'')+'" data-d="1">▶</span></div>'+
          '<table><thead><tr>'+YK.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+h+'</tbody></table>';
      }
      if(el) el.addEventListener('click',function(e){
        var a=e.target.closest('[data-d]'); if(!a) return;
        var n=[cur[0],cur[1]+(+a.dataset.d)]; if(n[1]<1){n=[n[0]-1,12];} if(n[1]>12){n=[n[0]+1,1];}
        if(idx(n)<idx(F)||idx(n)>idx(T)) return; cur=n; draw();
      });
      /* 말풍선 */
      if(el){ var tip=document.createElement('div'); tip.className='kcal-tip'; document.body.appendChild(tip); }
      if(el) el.addEventListener('mouseover',function(e){ var s=e.target.closest('.kcal-stk,.kcal-band'), td=e.target.closest('td'), b=!s&&td&&td.querySelector('.kcal-band'); s=s||b; tip.style.display=s?'block':'none'; if(s) tip.textContent=s.dataset.t; });
      if(el) el.addEventListener('mouseleave',function(){ tip.style.display='none'; });
      if(el) el.addEventListener('mousemove',function(e){ tip.style.left=e.clientX+12+'px'; tip.style.top=e.clientY+12+'px'; });
      /* 글 목록을 받으면: 제목에서 【날짜】를 떼고 → 달력에 기록 */
      KY.CAL_PREP=function(all){
        if(KY.STORY_FROM) KY.STORY_FROM(all.map(function(p){return p.title}));   // 📅 작품 속 오늘 갱신
        all.forEach(function(p){
          var mm=p.title.match(RE); if(!mm) return;
          p.title=p.title.replace(RE,'');
          var ds=KY.DAYS_OF(mm,F[0]), y=ds[0][0], m=ds[0][1], d=ds[0][2], top=(p.cat||'').split('/')[0];
          ds.forEach(function(q){ var kk=key(q[0],q[1],q[2]); (EV[kk]=EV[kk]||[]).push({e:STK[top]||STK['']||'📝', t:p.title, link:p.link}); });   // 기간 글은 모든 날에
          /* 🚩 새 챕터 = 제목이 「챕터명 01 : 소제목」 */
          var cm=p.title.match(/^\s*(.+?)\s*0*1\s*[:：]/); if(cm && /\d\s*[:：]/.test(p.title)) CH[key(y,m,d)]=cm[1];
        });
        goStory(); draw(); drawWeek();
      };

      /* ---- 📅 이번 주 띠 (홈 2단) — 작품 속 오늘이 있는 주 · 일정만 (글은 안 나와요) ---- */
      var ws=null, wcur=0, LINES=3, mq=window.matchMedia?matchMedia('(max-width:640px)'):{matches:false};
      /* 이모지만 Mona12 이모지 폰트로 (.kwk-e) */
      var EMO=/(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u3297\u3299])(?:\uFE0F|\u200D(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]))*/g;
      function emo(t){ return esc(t).replace(EMO,'<i class="kwk-e">$&</i>'); }
      function sun(d){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()); x.setDate(x.getDate()-x.getDay()); return x; }
      function goStory(){ var s=KY.STORY; if(!s) return;
        var a=[s.getFullYear(),s.getMonth()+1]; if(idx(a)>=idx(F)&&idx(a)<=idx(T)) cur=a;   // 달력: 작품 속 오늘의 달
        ws=sun(s); wcur=s.getDay(); }
      function drawWeek(){ if(!wk) return;
        if(!ws) ws=sun(KY.STORY||new Date(F[0],F[1]-1,1));
        var phone=mq.matches, max=phone?99:LINES, mid=new Date(ws); mid.setDate(mid.getDate()+3);
        var mm=mid.getMonth()+1, nth=Math.ceil((mid.getDate()+new Date(mid.getFullYear(),mid.getMonth(),1).getDay())/7);
        var bd=KY.CAL_BAND(mid.getFullYear(),mm,mid.getDate()), cols='', dd=[];
        for(var i=0;i<7;i++){
          var t=new Date(ws); t.setDate(t.getDate()+i); dd.push(t);
          var y=t.getFullYear(), m=t.getMonth()+1, d=t.getDate(), k=key(y,m,d);
          var ev=(CH[k]?[['🚩 New 챕터',CH[k],1]]:[]).concat(KY.CAL_DAY(y,m,d));
          var show=ev.length>max?ev.slice(0,max-1):ev, rest=ev.slice(show.length), h='';
          show.forEach(function(e){ h+='<li'+(e[2]?' class="kwk-ch"':'')+' data-t="'+esc(e[1])+'">'+emo(e[0])+'</li>'; });
          if(rest.length) h+='<li class="kwk-mr" data-t="'+esc(rest.map(function(e){return e[0]+' · '+e[1]}).join('\n'))+'">+'+rest.length+'개 더</li>';
          for(var n=show.length+(rest.length?1:0);n<Math.min(max,LINES);n++) h+='<li></li>';
          cols+='<div class="kwk-c'+(i==0?' sun':i==6?' sat':'')+(isToday(y,m,d)?' today':'')+(i==wcur?' show':'')+'">'+
            '<div class="kwk-h">'+YK[i]+' <b>'+d+'</b></div><ul>'+h+'</ul></div>';
        }
        var first=ws<=sun(new Date(F[0],F[1]-1,1)), last=ws>=sun(new Date(T[0],T[1],0)), c=dd[wcur];
        wk.innerHTML='<div class="kwk-hd">'+
          '<span class="kwk-week"><span class="kwk-nav'+(first?' off':'')+'" data-w="-1">◀</span><span class="kwk-ttl">'+mid.getFullYear()+'年 '+mm+'月 第'+nth+'週</span><span class="kwk-nav'+(last?' off':'')+'" data-w="1">▶</span></span>'+
          '<span class="kwk-day"><span class="kwk-nav" data-x="-1">◀</span><span class="kwk-ttl">'+(c.getMonth()+1)+'月 '+c.getDate()+'日 ('+YK[wcur]+')</span><span class="kwk-nav" data-x="1">▶</span></span>'+
          (bd?'<span class="kwk-ssn">'+emo(bd.t)+'</span>':'')+'<a class="kwk-more" href="'+(KY.CAL_LINK||'/category/カレンダー')+'">カレンダー →</a></div>'+
          '<div class="kwk-tb">'+cols+'</div>';
      }
      if(wk){
        wk.addEventListener('click',function(e){
          var a=e.target.closest('[data-w],[data-x]'); if(!a||a.classList.contains('off')) return;
          if(a.dataset.w){ ws.setDate(ws.getDate()+7*(+a.dataset.w)); wcur=0;
            var s=KY.STORY; if(s && sun(s).getTime()===ws.getTime()) wcur=s.getDay(); }
          else { wcur+=(+a.dataset.x); if(wcur<0){ ws.setDate(ws.getDate()-7); wcur=6; } if(wcur>6){ ws.setDate(ws.getDate()+7); wcur=0; } }
          drawWeek();
        });
        if(mq.addEventListener) mq.addEventListener('change',drawWeek);
        var wtip=document.createElement('div'); wtip.className='kwk-tip'; document.body.appendChild(wtip);
        wk.addEventListener('mouseover',function(e){
          var t=e.target.closest('li[data-t]'); if(!t){ wtip.style.display='none'; return; }
          var r=t.getBoundingClientRect();
          wtip.innerHTML=(t.classList.contains('kwk-mr')?'':'<em>'+esc(t.textContent)+'</em> ')+esc(t.dataset.t).replace(/\n/g,'<br>');
          wtip.style.display='block'; wtip.style.left=Math.min(r.left,innerWidth-wtip.offsetWidth-8)+'px'; wtip.style.top=(r.bottom+6)+'px';
        });
        wk.addEventListener('mouseleave',function(){ wtip.style.display='none'; });
      }
      goStory(); draw(); drawWeek();
      if(wk && KY.CAL_SCHED) KY.CAL_SCHED(drawWeek);   // 📅 カレンダー의 「주간 일정」 글 → 띠
    })();

    /* ---- ♡ これ好き (세이의 한마디 자리) — 작업대 「⭐ 즐겨찾기」에서 🌐 켠 장면이 랜덤으로 ----
         · kyonya-fav.js 를 읽어요 (작업대에서 담고 1~2분 뒤 반영)
         · KY.FAV_WIDGET:false 면 예전 세이의 한마디 그대로 / KY.FAV_CAT 을 적으면 「全部見る」가 그 카테고리로
         · 블로그 글 목록을 안 기다리고 바로 그려요 (예전 한마디가 잠깐 보였다 사라지는 것 방지) */
    (function favCake(){
      var cake=document.querySelector('.mbk'), box=cake&&cake.querySelector('.mbk-in'); if(!box) return;
      if(KY.FAV_WIDGET===false){ cake.classList.add('fvk-off'); return; }
      cake.classList.add('fvk-on');
      var last=-1, L=[], POSTS=[], cur=null;
      // 로그 제목 → 블로그 글 주소 (직접 넣은 주소 > 최근 글 중 같은 제목 > 블로그 검색)
      var url=function(f){ if(f.u) return f.u; var t=String(f.t||'').replace(/\s+/g,''); if(!t) return '';
        for(var i=0;i<POSTS.length;i++){ if(String(POSTS[i].title).replace(/\s+/g,'').indexOf(t)>=0) return POSTS[i].link; }
        return '/search/'+encodeURIComponent(f.t); };
      var JP=/[぀-ヿｦ-ﾟ]/;   // 히라가나·가타카나가 있는 줄 = 일본어 → Mona12
      var line=function(l){ var s=l.trim(); if(!s) return '<p class="e"></p>';
        var jp=JP.test(s)?' jp':'';
        if(/^\*.*\*$/.test(s)) return '<p class="n'+jp+'">'+esc(s.slice(1,-1))+'</p>';
        var m=s.match(/^([^｜|「」]{1,12})\s*[｜|]\s*(.*)$/);
        if(m) return '<p class="d'+jp+'"><b>'+esc(m[1])+'</b>'+esc(m[2])+'</p>';
        if(/^[(（].*[)）]$/.test(s)) return '<p class="d">'+esc(s)+'</p>';   // 괄호 해석 줄 = 대사랑 같은 색
        return '<p class="'+(/「|」|『/.test(s)?'d':'n')+jp+'">'+esc(s)+'</p>'; };
      function bt(){ var u=cur?url(cur):'';
        return '<a href="#" class="fvk-sh">もう一枚</a>'+(u?'<a href="'+esc(u)+'" class="fvk-go">この話へ</a>':'')+
          (KY.FAV_CAT?'<a href="/category/'+encodeURIComponent(KY.FAV_CAT)+'">全部見る</a>':''); }
      function draw(){
        if(!L.length){ cur=null; box.innerHTML='<div class="fvk-sign">これ好き<em>♡</em></div><div class="fvk-none">아직 담은 장면이 없어요 ♡<br><small>작업대 「⭐ 즐겨찾기」에서 담으면 여기에 떠요</small></div>'; box.classList.add('fvk-ready'); return; }
        var i=L.length<2?0:Math.floor(Math.random()*L.length); if(L.length>1 && i===last) i=(i+1)%L.length; last=i;
        var f=cur=L[i], who='';   // 누가 딱지는 안 보여요
        box.innerHTML='<div class="fvk-sign">これ好き<em>♡</em><small>'+(i+1)+'/'+L.length+'</small></div>'+
          '<div class="fvk-q">'+String(f.b||'').split('\n').map(line).join('')+'</div>'+
          (f.c?'<div class="fvk-memo">'+esc(f.c)+'</div>':'')+
          '<div class="fvk-src">'+(f.t?'<span class="t">📖 '+esc(f.t)+(f.d?' · '+esc(f.d):'')+'</span>':'')+(who?'<span class="fvk-who">'+who+'</span>':'')+'</div>'+
          '<div class="fvk-bt">'+bt()+'</div>';
        box.classList.add('fvk-ready');
      }
      box.addEventListener('click',function(e){ if(!e.target.closest('.fvk-sh')) return; e.preventDefault();
        box.classList.remove('fvk-pop'); void box.offsetWidth; draw(); box.classList.add('fvk-pop'); });
      KY.FAV_RELINK=function(all){ POSTS=all||[]; var b=box.querySelector('.fvk-bt'); if(b && cur) b.innerHTML=bt(); };
      var go=function(){ L=(KY.FAVS||[]).filter(function(f){return f && f.b;}); draw(); };
      setTimeout(function(){ if(!box.classList.contains('fvk-ready')) go(); },4000);   // 파일이 늦으면 4초 뒤 그냥
      if(KY.FAVS) return go();
      var sc=document.createElement('script'); sc.src=(KY.FAV_URL||'https://miruxoz.github.io/workshop/kyonya/kyonya-fav.js')+'?t='+Math.floor(Date.now()/60000);
      sc.onload=sc.onerror=function(){ if(!box.classList.contains('fvk-ready')) go(); }; document.body.appendChild(sc);
    })();

    /* ---- 글 불러오기 (티스토리 RSS) ---- */
    function ago(ms){ var m=Math.floor(ms/60000); if(m<60) return Math.max(m,1)+'분 전'; var h=Math.floor(m/60); if(h<24) return h+'시간 전';
      var d=Math.floor(h/24); return d<7? d+'일 전' : ''; }
    function md(dt){ return ('0'+(dt.getMonth()+1)).slice(-2)+'.'+('0'+dt.getDate()).slice(-2); }
    function prefix(t){ var m=t.match(/^\s*\[([^\]]+)\]\s*/); return m?{p:m[1],t:t.slice(m[0].length)}:{p:'',t:t}; }
    /* &quot; &hellip; 같은 글자를 원래 문장부호로 */
    var _ta=document.createElement('textarea');
    function unent(t){ _ta.innerHTML=t; return _ta.value; }
    function loadPosts(cb){
      if(PREVIEW){ cb((KY.DEMO_RSS||[]).map(function(x){ var dt=new Date(Date.now()-x.ago*60000);
        return {title:x.title,link:'#',cat:x.cat,date:dt,img:x.img||''}; })); return; }
      fetch('/rss').then(function(r){return r.text()}).then(function(xml){
        var doc=new DOMParser().parseFromString(xml,'text/xml');
        cb([].slice.call(doc.querySelectorAll('item')).map(function(it){
          var g=function(s){ var e=it.querySelector(s); return e?e.textContent:''; };
          var desc=g('description'), im=desc.match(/<img[^>]+src=["']([^"']+)/i);
          return {title:unent(g('title')),link:g('link'),cat:unent(g('category')),date:new Date(g('pubDate')),img:im?unent(im[1]):''}; }));
      }).catch(function(){ cb([]); });
    }
    loadPosts(function(all){
      if(KY.TICK_BUILD) KY.TICK_BUILD(all);   // 📰 흐르는 띠 · 🔍 실시간 검색어
      if(KY.HOT_LOAD) KY.HOT_LOAD(all);
            if(KY.CAL_PREP) KY.CAL_PREP(all);   // 🗓 제목의 【날짜】 → 달력 (다른 칸보다 먼저!)
      var C=KY.CAT||{};
        /* 세이의 한마디 — 제목 = 한마디 / 본문 첫 그림 = 오늘의 기분 */
      var micro=all.filter(function(p){return p.cat.indexOf(C.micro)===0});
      var WK=['日','月','火','水','木','金','土'], p2=function(n){return ('0'+n).slice(-2)};
      KY.MICRO_SET=function(){   // 로그인·로그아웃 때도 불려요 (예전 탭 자리)
        var el=$('mbList'); if(!el) return;
        if($('mbN')) $('mbN').textContent='('+micro.length+')';
        el.innerHTML=micro.length?micro.map(function(p,i){ var d=p.date, x=prefix(p.title);
          var dt=(KY.MICRO_YEAR||d.getFullYear())+'/'+p2(d.getMonth()+1)+'/'+p2(d.getDate())+'('+WK[d.getDay()]+') '+p2(d.getHours())+':'+p2(d.getMinutes());
          return '<dt>'+(micro.length-i)+' ：<span class="nm">'+(KY.MICRO_NAME||'세이')+'</span> ：오늘의 기분: '+
            (p.img?'<img class="text-emoji" src="'+esc(p.img)+'" alt="">':'－')+' ：'+dt+'</dt><dd><a href="'+p.link+'">'+esc(x.t)+'</a></dd>'; }).join('')
          :'<dd style="color:#888;margin-left:0">아직 한마디가 없어요</dd>';
      };
      KY.MICRO_SET();

      if(KY.FAV_RELINK) KY.FAV_RELINK(all);   // ⭐ これ好き: 최근 글 목록이 오면 「この話へ」를 그 글 주소로

            /* 새 소식 (푸딩) — 최근 글 7개 · 이틀 안에 쓴 글은 NEW */
      var pl=$('pudList');
      if(pl) pl.innerHTML=all.slice(0,4).map(function(p){ var top=p.cat.split('/')[0], L=(KY.CAT_LABEL||{})[top]||[top||'글',''], x=prefix(p.title);
          var isNew=(Date.now()-p.date)<2*86400000;
          return '<li><span class="cat '+L[1]+'">'+esc(L[0])+'</span><a href="'+p.link+'">'+esc(x.t)+'</a>'+(isNew?'<span class="new">NEW</span>':'')+'<time>'+md(p.date)+'</time></li>'; }).join('')
        || '<li style="color:#888">아직 글이 없어요</li>';
        });


    /* ---- 투표 (깡통: 내 표만 더해짐 / 나중에 VOTE만 구글 시트로 교체) ---- */
    var P=KY.POLL;
    var VOTE={ get:function(cb){ var mine=store.get('ky_vote'); var c=P.opts.map(function(o){return o[1]}); if(mine!==null&&mine!=='') c[+mine]++; cb(c); },
               send:function(i,cb){ store.set('ky_vote',i); VOTE.get(cb); } };
    if(P && $('pollQ')){
      $('pollQ').innerHTML='Q. '+P.q;
      $('pollOpts').innerHTML=P.opts.map(function(o,i){ return '<label><input type="radio" name="pv" value="'+i+'">'+o[0]+'</label>'; }).join('');
      var showRes=function(c,mine){ var tot=c.reduce(function(a,b){return a+b},0);
        $('pollRes').innerHTML=P.opts.map(function(o,i){ var p=Math.round(c[i]/tot*100);
          return '<div class="pr'+(i===mine?' mine':'')+'"><div class="pl"><b>'+o[0]+(i===mine?' ✔':'')+'</b><small>'+c[i]+'표 · '+p+'%</small></div><div class="pb2"><i data-w="'+p+'"></i></div></div>'; }).join('')+
          '<div class="tot">총 '+tot+'명 참여</div>';
        $('pollForm').hidden=true; $('pollRes').hidden=false;
        setTimeout(function(){ document.querySelectorAll('.pb2 i').forEach(function(x){ x.style.width=x.dataset.w+'%'; }); },30); };
      on('pollGo','click',function(){ var sel=document.querySelector('input[name=pv]:checked');
        if(!sel){ pop('쿄냐 투표','🗳','하나를 골라 주세요!'); return; }
        var i=+sel.value; VOTE.send(i,function(c){ showRes(c,i); pop('쿄냐 투표','🎉','투표 완료!<br><b>'+P.opts[i][0]+'</b>에 한 표 ♡'); }); });
      on('pollPeek','click',function(){ VOTE.get(function(c){ var m=store.get('ky_vote'); showRes(c,m?+m:-1); }); });
      var voted=store.get('ky_vote'); if(voted!==null && voted!=='') VOTE.get(function(c){ showRes(c,+voted); });
    }
  }

  /* ---------- 🔢 방문자 카운터 (숫자 → gif) ---------- */
(function(){
  var D=KY.CNT_DIGITS; if(!D) return;
  document.querySelectorAll('.kcnt-d').forEach(function(e){
    var s=String(e.dataset.n||'0').replace(/\D/g,'')||'0';      // 쉼표 등 숫자 아닌 건 빼기
    while(s.length<(+e.dataset.p||0)) s='0'+s;                  // data-p 자리수만큼 앞에 0 채우기
    e.innerHTML=s.split('').map(function(c){ return '<img src="'+D[c]+'" alt="'+c+'">'; }).join('');
  });
})();

  /* ---- 운세 (날짜 + 아이디로 정해짐) ---- */
  function hash(s){ var h=0; for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; }
  function resetOmk(){ if($('omk')){ $('omk').style.display=''; $('omkRes').style.display='none'; } }
  on('omk','click',function(){ var F=KY.FORTUNE, name=me?me.name.replace(/<[^>]*>/g,''):'손님', h=hash(today.toDateString()+name);
    var pick=function(a,n){ return a[(h>>>n)%a.length]; }, love=60+(h>>>3)%41;
    $('omkRes').innerHTML='<small>'+esc(name)+'님의 오늘</small><div class="big">'+pick(F.luck,0)+'</div>'+
      '<dl><dt>행운템</dt><dd>'+pick(F.item,5)+'</dd><dt>쿄냐지수</dt><dd>'+love+'%</dd><dt>한마디</dt><dd>'+pick(F.tip,9)+'</dd></dl>';
    this.style.display='none'; $('omkRes').style.display='block'; });



  /* =========================== 🎧 BGM (유튜브) + 따라오는 메뉴 =========================== */
  // 곡은 kyonya-data.js 의 BGM_LIST 에서 { title:'곡 이름', yt:'유튜브 주소' }
  var BGM=(KY.BGM_LIST||[]).filter(function(b){ return ytId(b.yt); });
  var bi=(+(sess.get('ky_bgm_i')||0))%Math.max(1,BGM.length), resumeAt=+(sess.get('ky_bgm_t')||0);
  var yt=null, ytReady=false, wantPlay=false, playing=false, SM=null;
  function ytId(u){ u=String(u||'').trim(); var m=u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/); return m?m[1]:(/^[\w-]{11}$/.test(u)?u:''); }
  function loadYT(){
    if(!BGM.length || yt) return;
    if(window.YT && YT.Player) return mkYT();
    if(loadYT.s) return; loadYT.s=1;
    var prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){ if(prev) prev(); mkYT(); };
    var sc=document.createElement('script'); sc.src='https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  }
  function mkYT(){
    if(yt) return;
    var box=document.createElement('div'); box.className='ky-yt'; box.innerHTML='<div id="kyYT"></div>'; document.body.appendChild(box);
    yt=new YT.Player('kyYT',{ width:200, height:200, videoId:ytId(BGM[bi].yt),
      playerVars:{ playsinline:1, controls:0, disablekb:1, start:Math.floor(resumeAt) },
      events:{
        onReady:function(){ ytReady=true; yt.setVolume(KY.BGM_VOL||40); if(wantPlay) yt.playVideo(); },
        onStateChange:function(e){ if(e.data===1){ playing=true; bgmUI(); } else if(e.data===2){ playing=false; bgmUI(); } else if(e.data===0){ next(1); } },
        onError:function(){ setTitle('⚠ 「'+BGM[bi].title+'」은 여기서 못 틀어요 (퍼가기 금지 영상)'); if(BGM.length>1) setTimeout(function(){ next(1); },2500); }
      } });
  }
  function play(){
    if(!BGM.length){ setTitle('♪ 아직 곡이 없어요 (BGM_LIST에 유튜브 주소를 넣어 주세요)',true); return; }
    wantPlay=true; store.set('ky_bgm','on');
    if(ytReady) yt.playVideo(); else loadYT();
    bgmUI();
  }
  function pause(){ wantPlay=false; playing=false; store.set('ky_bgm','off'); if(ytReady) yt.pauseVideo(); bgmUI(); }
  function next(d){
    if(!BGM.length) return;
    bi=(bi+d+BGM.length)%BGM.length; sess.set('ky_bgm_i',bi); sess.set('ky_bgm_t',0);
    if(ytReady){ var id=ytId(BGM[bi].yt); if(wantPlay) yt.loadVideoById(id); else yt.cueVideoById(id); }
    bgmUI();
  }
  function setTitle(t,open){ var e=$('smT'); if(e) e.textContent=t; if(open && SM) SM.classList.add('open'); }
  function bgmUI(){
    if(BGM.length) setTitle('♪ '+BGM[bi].title+' ♪');
    var p=$('smP'); if(p) p.textContent=wantPlay?'❚❚':'▶';
    if(SM) SM.classList.toggle('playing',wantPlay);
  }
  addEventListener('pagehide',function(){ sess.set('ky_bgm_i',bi); if(ytReady && yt.getCurrentTime) sess.set('ky_bgm_t',yt.getCurrentTime()||0); });

  // 따라오는 메뉴 (오른쪽 가운데) — 기본 디자인 화면(홈·목록·글·방명록·뉴스…)엔 다 떠요
  //   따로 디자인한 전체 화면(2ch·연구실…)은 그 화면 CSS가 숨겨요 · 더 숨길 카테고리는 KY.SIDE_HIDE:['…']
  function sideOK(){
    var hide=KY.SIDE_HIDE||[], p=decodeURIComponent(location.pathname), c=document.querySelector('.la-post .la-cat'), ct=c?c.textContent.trim():'';
    return !hide.some(function(n){ return p.indexOf('/category/'+n)>-1 || ct.indexOf(n)===0; });
  }
  if(window.self===window.top && sideOK()){
    SM=document.createElement('div'); SM.className='sidem'; SM.id='sidem';
    SM.innerHTML='<img class="sidem-pot" src="'+esc(KY.SIDE_POT||'https://yokai.crd.co/assets/images/image20.png?v=b4df531c')+'" alt="">'+
      '<div class="sidem-box"><div class="sidem-top"></div><div class="sidem-ttl">MENU</div><ul>'+
      '<li><a href="/">홈</a></li>'+
      '<li><a href="/guestbook">고객센터</a></li>'+
      '<li><a href="#" data-sm="bgm">BGM<span class="eq">♪</span></a></li>'+
      '<li class="bgm-in"><div class="mqw"><span class="mq" id="smT"></span></div>'+
        '<div class="row"><a href="#" data-sm="prev" title="이전 곡">⏮</a><a href="#" data-sm="toggle" id="smP" title="재생 / 멈춤">▶</a><a href="#" data-sm="next" title="다음 곡">⏭</a></div></li>'+
      '<li><a href="#" data-sm="login">로그인</a></li>'+
      '<li class="top"><a href="#" data-sm="top">TOP</a></li>'+
      '</ul><div class="sidem-bot"></div></div>';
    document.body.appendChild(SM);
    SM.addEventListener('click',function(e){
      var a=e.target.closest('[data-sm]'); if(!a) return; e.preventDefault();
      var k=a.getAttribute('data-sm');
      if(k==='top') scrollTo({top:0,behavior:'smooth'});
      else if(k==='bgm'){ if(SM.classList.toggle('open') && !wantPlay) play(); }
      else if(k==='toggle') (wantPlay?pause:play)();
      else if(k==='prev') next(-1);
      else if(k==='next') next(1);
      else if(k==='login'){
        var b=$('loginBox'); if(!b){ location.href='/'; return; }
        b.scrollIntoView({behavior:'smooth',block:'center'});
        var ip=$('lgId'); if(ip && !b.classList.contains('on')) setTimeout(function(){ ip.focus({preventScroll:true}); },450);
      }
    });
    bgmUI();
  }
  // 「네」를 골랐던 사람은 미리 플레이어를 준비 → 처음 누를 때 바로 이어서 재생
  if(store.get('ky_bgm')==='on') setTimeout(loadYT,800);

  /* =========================== BGM: 메뉴에서 켠 사람만 ===========================
     (처음 들어올 때 묻는 창 · 팝업 광고는 11/30에 없앴어요)
     켜 둔 사람은 다른 페이지에서 화면 아무 데나 처음 누를 때 이어서 재생 */
  if(store.get('ky_bgm')==='on'){ setTitle('♪ 아무 데나 누르면 이어서 재생돼요',true);
    var first=function(){ document.removeEventListener('pointerdown',first,true); play(); };
    document.addEventListener('pointerdown',first,true); }
    /* =========================== 박수 (구글 시트에 모아요) =========================== */
  (function(){
    var W=$('wClap'); if(!W) return;
    // 🎨 순서 정리 (11/30): 사진 → 박수 고마워·크리스마스까지(붙여서) → 한 번 더 → 지금까지 n번 → 한마디
    (function(){ var ty=W.querySelector('.clap-ty'), cnt=W.querySelector('.clap-cnt'), more=$('clapMore');
      if(ty) ty.querySelectorAll('br').forEach(function(b){ b.remove(); });
      if(cnt && more && cnt.parentNode) cnt.parentNode.insertBefore(more,cnt); })();
    var URL=KY.CLAP_URL||'', MAX=10, key='ky_clap_'+new Date().toDateString();
    var mine=+(store.get(key)||0), total=null;
    function show(){
      if(total!==null){ if($('clapN')) $('clapN').innerHTML=total; $('clapAll').innerHTML=total; }
      $('clapMe').innerHTML=mine;
      var b=$('clapMore'); b.disabled=mine>=MAX;
      b.innerHTML=mine>=MAX?'오늘은 여기까지! 고마워요 ♡':'👏 한 번 더 (최대 '+MAX+'번)'; }
    function call(q,cb){
      if(!URL){   // 구글 시트 연결 전: 이 브라우저에만 세어 둠
        var t=+(store.get('ky_clap_demo')||0); if(q==='a=clap'){ t++; store.set('ky_clap_demo',t); }
        if(cb) cb({total:t}); return; }
      fetch(URL+'?'+q).then(function(r){return r.json()}).then(function(d){ if(cb) cb(d); }).catch(function(){}); }
    function pulse(){ var bd=$('clapBd'); bd.classList.remove('clap-pop'); void bd.offsetWidth; bd.classList.add('clap-pop'); }
    function clap(){ if(mine>=MAX) return; mine++; store.set(key,mine); if(total!==null) total++; show(); pulse();
      call('a=clap',function(d){ total=d.total; show(); }); }
    function xmas(){ var t=new Date(); t.setHours(0,0,0,0); var x=new Date(t.getFullYear(),11,25); if(t>x) x=new Date(t.getFullYear()+1,11,25);
      var d=Math.round((x-t)/864e5); $('clapX').innerHTML=d===0?'메리 크리스마스! 🎄':'크리스마스까지 앞으로 <b>'+d+'</b>일!'; }
    document.addEventListener('click',function(e){ if(!e.target.closest('[data-clap]')) return;
      e.preventDefault(); xmas(); openWin(W); clap(); });
    on('clapMore','click',clap);
    on('clapTx','input',function(){ $('clapLen').innerHTML=this.value.length+' / 200'; });
    on('clapSend','click',function(){ var t=$('clapTx').value.trim(); if(!t) return;
      call('a=msg&t='+encodeURIComponent(t.slice(0,200))); $('clapTx').value='';
      $('clapLen').innerHTML='<span class="sent">보냈어요! 고마워요 ♡</span>'; });
    call('a=get',function(d){ total=d.total; show(); });
    show();
  })();

  /* ---------- 🍡 오늘의 앙케이트 (당고 접시) ---------- */
(function(){
  var box=$('voteArea'), P=KY.VOTE; if(!box||!P) return;
  var URL=KY.CLAP_URL||'', N=P.ops.length, KEY='kyVote_'+P.id, mine=null, V=P.ops.map(function(){return 0});
  var DAY=new Date().toDateString();   // 오늘 날짜 (밤 12시 지나면 바뀜)
  try{ var s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s&&s.d==DAY) mine=String(s.o); }catch(x){}
  function draw(newI){
    var mx=Math.max.apply(null,V)||1, t=V.reduce(function(a,b){return a+b},0);
    box.classList.toggle('done',mine!==null);
    box.innerHTML='<div class="vt-roof"><span class="vt-sign">'+P.q+'</span></div>'+
      '<div class="vt-body">'+
      P.ops.map(function(o,i){
        var n=V[i]?Math.max(1,Math.round(V[i]/mx*4)):0, b='';   // 경단은 접시당 최대 4개
        for(var k=0;k<n;k++) b+='<span class="vt-ball '+(o[1]||'')+(i==newI&&k==n-1?' new':'')+'"></span>';
        return '<div class="vt-op'+(mine==i&&mine!==null?' me':'')+'" data-i="'+i+'"><em class="vt-cnt">'+V[i]+'표</em>'+
          '<div class="vt-plate"><div class="vt-stk">'+b+'</div></div><div class="vt-nm">'+o[0]+'</div></div>';
      }).join('')+'</div>'+
      '<div class="vt-hint">'+(mine!==null?'총 '+t+'표 · 잘 먹겠습니다 ♡':'먹고 싶은 걸 골라 주세요 🍡')+'</div>';
  }
  function ask(q,newI){
    if(!URL){ draw(newI); return; }
    fetch(URL+'?'+q+'&id='+encodeURIComponent(P.id)+'&n='+N+'&_='+Date.now())
      .then(function(r){return r.json()})
      .then(function(d){ if(d&&d.counts){ V=P.ops.map(function(o,i){return Number(d.counts[i])||0}); } draw(newI); })
      .catch(function(){ draw(newI); });
  }
  box.addEventListener('click',function(e){
    var op=e.target.closest('.vt-op'); if(!op||mine!==null) return;
    var i=+op.dataset.i; mine=String(i);
    try{ localStorage.setItem(KEY,JSON.stringify({d:DAY,o:i})); }catch(x){}
    V[i]++; draw(i);                 // 화면에 먼저 보여 주고
    ask('a=vote&o='+i,i);            // 시트에 저장
  });
  draw(); ask('a=vget');
})();

  /* =========================== TOP · 커서 =========================== */
  addEventListener('scroll',function(){ var t=$('toTop'); if(t) t.classList.toggle('on',scrollY>300); },{passive:true});
  on('toTop','click',function(){ scrollTo({top:0,behavior:'smooth'}); });
  if(matchMedia('(pointer:fine)').matches){
    var last=0, SP=['✦','✧','⋆','·'], CL=['','s','y'];
    addEventListener('mousemove',function(e){ var n=Date.now(); if(n-last<45) return; last=n;
      var d=document.createElement('span'); d.className='spk '+CL[Math.floor(Math.random()*3)];
      d.innerHTML=SP[Math.floor(Math.random()*SP.length)];
      d.style.left=(e.clientX+(Math.random()*10-5))+'px'; d.style.top=(e.clientY+8)+'px';
      document.body.appendChild(d); setTimeout(function(){d.remove()},800); });
    addEventListener('mousedown',function(e){ var d=document.createElement('span'); d.className='hrt'; d.innerHTML='♥';
      d.style.left=e.clientX+'px'; d.style.top=e.clientY+'px'; document.body.appendChild(d); setTimeout(function(){d.remove()},700); });
  }
})();

/* =========================== 🗂 로그 아카이브: 제목의 {날짜} → 日付 · 비밀글 🔒 =========================== */
(function(){
  var KY=window.KY||{}, Y0=(KY.CAL_FROM||[2014])[0], YK='日月火水木金土';
  var RE=/^\s*[【{｛]\s*\*?\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[~\-–〜～]\s*(?:(\d{4})\s*[\/.\-]\s*)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2}))?\s*[】}｝]\s*/;   // {2/14} 또는 {2014/2/14} (【】도 그대로 돼요)
  var p2=function(n){ return ('0'+n).slice(-2); };
  function sd(y,mo,d){ return y+'.'+mo+'.'+d+' ('+YK.charAt(new Date(y,mo-1,d).getDay())+')'; }
  function story(m){ var s=sd(+(m[1]||Y0),+m[2],+m[3]); if(!m[6] || !KY.DAYS_OF) return s;
    var q=KY.DAYS_OF(m,Y0).pop(); return s+' ~ '+(q[0]!==+(m[1]||Y0)?q[0]+'.':'')+q[1]+'.'+q[2]; }   // 기간 글: 시작 ~ 끝
  function cut(el){   // 맨 앞 글자 덩어리에서만 {날짜}를 떼요 (뒤에 붙는 N 아이콘 같은 건 그대로)
    if(!el) return null; var t=el.firstChild; while(t && !(t.nodeType===3 && t.nodeValue.trim())) t=t.firstChild||t.nextSibling;
    if(!t) return null; var m=t.nodeValue.match(RE); if(m) t.nodeValue=t.nodeValue.replace(RE,''); return m;
  }
  function real(t){   // 티스토리 날짜 "2026. 11. 28. 15:38" / 오늘 글은 "15:38:36" 처럼 시간만 와요
    var m=String(t).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if(m) return [+m[1],+m[2],+m[3]];
    var n=new Date(); return [n.getFullYear(),n.getMonth()+1,n.getDate()];
  }
  /* 글 목록 */
  document.querySelectorAll('.la-list li').forEach(function(li){
    var a=li.querySelector('a'), m=cut(a), d=li.querySelector('.d'), w=li.querySelector('.w'), s=li.querySelector('.sum');
    if(m && m[0].indexOf('*')>=0) li.classList.add('ar-star');   // {*날짜} → 글머리 H
    if(d){ if(m) d.textContent=story(m); else { d.textContent='―'; d.classList.add('no'); } }
    if(w){ var r=real(w.textContent); w.textContent=p2(r[1])+'.'+p2(r[2]); }
    if(s && /보호되어 있는 글|보호된 글|protected/i.test(s.textContent)){ li.classList.add('lock'); a.insertAdjacentText('afterbegin','🔒 '); }
  });
  /* 글 보기 */
  var m=cut(document.querySelector('.la-post .tt')), dt=document.querySelector('.la-post .la-date');
  if(dt){ if(m) dt.textContent=story(m); else { var r=real(dt.textContent); dt.textContent=sd(r[0],r[1],r[2]); } }
  if(m && KY.DAYS_OF) (window.KY=window.KY||{}).POST_DAYS=KY.DAYS_OF(m,Y0);   // 📱 이 글의 이야기 날짜 (쿄헤이 폰 「이 날의 단톡」용)
  /* 目次 = 이 글의 카테고리 목록으로 */
  var toc=document.querySelector('.la-nav .toc'), ca=document.querySelector('.la-post .la-cat');
  if(toc && ca){
    var href=ca.getAttribute('href');
    if(!href || href==='#') href='/category/'+ca.textContent.trim().split('/').map(encodeURIComponent).join('/');
    toc.href=ca.href=href;
  }
  /* 비번 화면 · 이전/다음 · 탭 제목 */
  cut(document.querySelector('.la-lkt'));
  document.querySelectorAll('.la-nav .t').forEach(cut);
  document.title=document.title.replace(/^\s*[【{｛]\s*\*?\s*(?:\d{4}\D)?\d{1,2}\D\d{1,2}(?:\s*[~\-–〜～]\s*(?:\d{4}\D)?\d{1,2}\D\d{1,2})?\s*[】}｝]\s*/,'');
})();

/* =========================== 📱 쿄헤이 폰 (LINE) ===========================
   · 메뉴 주소가 #kyophone 인 곳을 누르면 폰이 열려요 (kyonya-data.js 의 LINKS.phone)
   · 로그 글: 제목 날짜에 저장된 단톡이 있으면 본문 끝에 「이 날의 단톡」 버튼
   · 단톡 내용 = kyonya-line.js (작업대 「📱 쿄헤이 폰」이 저장 · 1~2분 뒤 반영) */
(function(){
  var me=document.currentScript, base=(me&&me.src?me.src.replace(/[^\/]*$/,''):'')||'https://miruxoz.github.io/workshop/kyonya/';
  var V='?v=0102b', got=0, wait=[];
  function js(u,cb){ var s=document.createElement('script'); s.src=u; s.onload=s.onerror=cb; document.body.appendChild(s); }
  function data(cb){ if(window.KY && KY.LINE) return cb(); js(base+'kyonya-line.js?t='+Math.floor(Date.now()/60000),cb); }
  function ready(cb){ if(window.KyPhone) return data(cb); wait.push(cb); if(got) return; got=1;
    var l=document.createElement('link'); l.rel='stylesheet'; l.href=base+'kyonya-phone.css'+V; document.head.appendChild(l);
    data(function(){ js(base+'kyonya-phone.js'+V,function(){ var w=wait; wait=[]; w.forEach(function(f){ f(); }); }); }); }
  function open(day){ ready(function(){ window.KyPhone && KyPhone.open({day:day}); }); }
  window.KyPhoneOpen=open;
  document.addEventListener('click',function(e){ var a=e.target.closest && e.target.closest('a[href$="#kyophone"]'); if(!a) return; e.preventDefault(); open(); },true);
  if(location.hash==='#kyophone') open();
  /* 로그 글 → 이 날 단톡 버튼 */
  var days=(window.KY||{}).POST_DAYS, body=document.querySelector('.not-home>.la-post .la-body');
  if(!days || !days.length || !body) return;
  var p2=function(n){ return ('0'+n).slice(-2); }, keys=days.map(function(d){ return d[0]+'-'+p2(d[1])+'-'+p2(d[2]); });
  data(function(){ var L=(window.KY||{}).LINE||[], hit=null;
    L.some(function(c){ var k=c.d||''; if(keys.indexOf(k)>-1){ hit=k; return true; } });
    if(!hit) return;
    var lk=document.createElement('link'); lk.rel='stylesheet'; lk.href=base+'kyonya-phone.css'+V; if(!got) document.head.appendChild(lk);
    var w=document.createElement('div'); w.className='kp-open';
    var md=hit.split('-');
    w.innerHTML='<button type="button"><svg class="kp-i" viewBox="0 0 24 24" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>이 날의 단톡 <em>'+(+md[1])+'/'+(+md[2])+'</em></button>';
    w.firstChild.onclick=function(){ open(hit); };
    body.appendChild(w); });
})();


/* =========================== 🗂 로그 아카이브 새 모양 (12/21 · 디자인은 kyonya.css 맨 아래 .ky-arc) =========================== */
(function(){
  var B=document.body, nh=document.querySelector('.not-home');
  if(!nh || B.id==='tt-body-index' || B.id==='tt-body-guestbook') return;
  var K=window.KY||{}, p=decodeURIComponent(location.pathname), c=document.querySelector('.la-post .la-cat'), ct=c?c.textContent.trim():'';
  var skip=[(K.CAT&&K.CAT.news)||'にゃにゃニュース',(K.LAB&&K.LAB.cat)||'研究室',K.CAL_CAT||'カレンダー','401채널',(K.BLOG&&K.BLOG.parent)||'ブログ'];   // 자기 화면이 따로 있는 곳은 빼요
  if(skip.some(function(n){ return p.indexOf('/category/'+n)>-1 || (ct && ct.indexOf(n)===0); })) return;
  if(!document.querySelector('.la-list, .not-home>.la-post, .not-home>.la-lk, .not-home>article.la-tw')) return;
  B.classList.add('ky-arc');
  /* 제목 아래 별 점선 */
  var tb=document.querySelector('.not-home>.la-post .la-tb');
  if(tb){ var r=document.createElement('div'); r.className='ar-rule'; r.textContent='☆'; tb.parentNode.insertBefore(r,tb.nextSibling); }
  /* 목록 머리글: 「の記事一覧」 글자만 빼기 */
  var hb=document.querySelector('.la-list .la-hb');
  if(hb) [].forEach.call(hb.childNodes,function(t){ if(t.nodeType===3) t.nodeValue=t.nodeValue.replace(/\s*の記事一覧\s*/,' '); });
  /* 폴더 그림 → gif (📂·📁 글자나 원래 그림을 바꿔요) */
  if(hb){ var had=false;
    [].forEach.call(hb.childNodes,function(t){ if(t.nodeType===3 && /📂|📁/.test(t.nodeValue)){ t.nodeValue=t.nodeValue.replace(/(📂|📁)\uFE0F?\s*/g,''); had=true; } });
    [].forEach.call(hb.querySelectorAll('img'),function(im){ im.parentNode.removeChild(im); had=true; });
    hb.insertAdjacentHTML('afterbegin','<img class="text-emoji ar-fd" src="https://64.media.tumblr.com/dcb8c1b66015a3dac1c8450d574d34f1/1d7dff280dffe7e9-07/s75x75_c1/cb0948a18e86b2a56e10f6c56a5ce0ba328d9e45.gifv" alt="">'); }
  /* 카테고리 이름 앞 「アーカイブ/」 빼기 (목록 머리글 · 글 정보 줄) */
  [].forEach.call(document.querySelectorAll('.la-list .la-hb, .la-post .la-cat'),function(el){
    [].forEach.call(el.childNodes,function(t){ if(t.nodeType===3) t.nodeValue=t.nodeValue.replace(/アーカイブ\s*\/\s*/,''); }); });
  /* 쪽 번호를 목록 상자 안으로 */
  var pg=document.querySelector('.not-home>.paging'), list=document.querySelector('.la-list');
  if(pg && list) list.appendChild(pg);
  /* ◀ ▶ 쪽 넘김 화살표 → gif (채도는 CSS 에서 살짝 낮춰요 · 12/22) */
  if(pg){ var ARW={p:'https://file.garden/Z4-KIXj5okOfzeyR/STASH/Pixels/tumblr_682c474089c32488d7702edef6082a7e_94716759_75.png',n:'https://file.garden/Z4-KIXj5okOfzeyR/STASH/Pixels/tumblr_91bef3fd33fedf0208e3d785f947b60c_7e91aa9f_75.png'};
    var as=pg.querySelectorAll('a'), fa=as[0], la=as[as.length-1];
    [[fa,'p'],[la,'n']].forEach(function(x){ var a=x[0]; if(!a || /\d/.test(a.textContent)) return;
      a.classList.add('ar-arw'); a.innerHTML='<img src="'+ARW[x[1]]+'" alt="'+(x[1]==='p'?'이전':'다음')+'">'; }); }
  /* 🎪 차양(상자 맨 위) · 밑변 줄무늬(상자 맨 아래) — 글 목록 · 로그 글 (12/22) */
  [list,document.querySelector('.not-home>.la-post')].forEach(function(box){ if(!box) return;
    var a=document.createElement('div'); a.className='ar-awn'; box.insertBefore(a,box.firstChild);
    var z=document.createElement('div'); z.className='ar-btm'; box.appendChild(z); });
  /* 🔒 → 픽셀 자물쇠 그림 */
  var LOCK='<span class="ar-lk" aria-hidden="true">t</span>';   // 🔒 대신 EmojiFont 글자 (12/22)
  [].forEach.call(document.querySelectorAll('.la-list li.lock a'),function(a){ var t=a.firstChild;
    if(t && t.nodeType===3 && t.nodeValue.indexOf('🔒')===0){ t.nodeValue=t.nodeValue.replace(/^🔒\s*/,''); a.insertAdjacentHTML('afterbegin',LOCK); } });
  /* 글머리 EmojiFont E (곰 E → 자물쇠 t → 제목 = 자는 곰) */
  /* 제목이 {*날짜} 로 시작하면 글머리 H (날짜는 그대로 읽어요 · 12/22) */
  [].forEach.call(document.querySelectorAll('.la-list ul>li>a'),function(a){
    var h=a.parentNode.classList.contains('ar-star')?'H':'E';
    a.insertAdjacentHTML('afterbegin','<span class="ar-hd" aria-hidden="true">'+h+'</span>'); });
  /* 로그 글 보기 → NEWS 줄 숨김용 표시 (헤더는 고정) */
  if(document.querySelector('.not-home>.la-post, .not-home>.la-lk')) B.classList.add('ar-post');
})();

/* =========================== 🗂 아카이브 꽉 채우기 + 📁 폴더 목록 (01/01 · 시안 ?mock=arcfull 에서 고름) ===========================
   · 상자 테두리 없이 NEWS 줄 아래부터 화면 양끝 · 푸터까지 (PC 는 바탕만 꽉 · 글 칸은 가운데 680px)
   · /category/アーカイブ 첫 화면 = 하위 카테고리 폴더 목록 (kyonya-data.js 의 KY.ARC_SUB) · 「☆ 전체 글 보기」= 섞인 목록 (?all=1)
   · KY.ARC_FULL:false 면 예전 박스 그대로 */
(function(){
  var B=document.body, K=window.KY||{}; if(!B.classList.contains('ky-arc')) return;
  var $=function(s){ return document.querySelector(s); };
  var esc=function(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  /* 📁 폴더 목록 */
  var ARC=K.ARC_CAT||'アーカイブ', SUBS=K.ARC_SUB||[], list=$('.la-list');
  var p=decodeURIComponent(location.pathname).replace(/\/+$/,''), q=location.search;
  if(list && SUBS.length && p==='/category/'+ARC && !/[?&]all=1/.test(q) && !/[?&]page=([2-9]|\d\d)/.test(q)){
    [].forEach.call(list.children,function(n){ if(!/\b(ar-awn|ar-btm|la-hb)\b/.test(n.className)) n.style.display='none'; });
    var ICON=K.ARC_ICON||'https://64.media.tumblr.com/44e3c9fa434d48587a0423b5adec5121/e1a8b35a1827afd1-7d/s75x75_c1/0f3493b005ffe80015a7e8784ce33ef754536cd7.gifv';
    var enc=function(x){ return encodeURIComponent(x).replace(/[!'()*]/g,function(c){ return '%'+c.charCodeAt(0).toString(16).toUpperCase(); }); };   // 티스토리 주소 모양 그대로 (! → %21)
    var url=function(n){ return '/category/'+enc(ARC)+'/'+enc(n); };
    var fl=document.createElement('div'); fl.className='arf-wrap';
    fl.innerHTML='<div class="arf-list">'+SUBS.map(function(n,i){
      return '<a class="arf-it" href="'+url(n)+'"><img class="text-emoji" src="'+esc(ICON)+'" alt=""><b>'+esc(n)+'</b><i data-i="'+i+'"></i></a>'; }).join('')+
      '</div><a class="arf-all" href="'+esc(location.pathname)+'?all=1">☆ 전체 글 보기</a>';
    list.insertBefore(fl, list.querySelector('.ar-btm'));
    SUBS.forEach(function(n,i){   // 글 수 = 그 카테고리 목록 머리글의 (숫자)
      fetch(url(n),{credentials:'same-origin'}).then(function(r){ return r.text(); }).then(function(h){
        var m=h.match(/class="la-hb"[\s\S]*?\((\d+)\)/); var el=fl.querySelector('[data-i="'+i+'"]'); if(el && m) el.textContent=m[1]; }).catch(function(){}); });
  }
  /* ♡ 하트만 Mona12 로 (카테고리 이름 · 폴더 목록 · 글 정보 줄) */
  [].forEach.call(document.querySelectorAll('.la-hb, .arf-it b, .la-post .la-cat, .la-list li a'),function(el){
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), L=[]; while(w.nextNode()) if(/[♡♥]/.test(w.currentNode.nodeValue)) L.push(w.currentNode);
    L.forEach(function(t){ var f=document.createDocumentFragment(); t.nodeValue.split(/([♡♥])/).forEach(function(x){ if(!x) return;
      if(/^[♡♥]$/.test(x)){ var s=document.createElement('span'); s.className='ar-mh'; s.textContent=x; f.appendChild(s); } else f.appendChild(document.createTextNode(x)); });
      t.parentNode.replaceChild(f,t); }); });
  /* 꽉 채우기 */
  if(K.ARC_FULL===false) return;
  B.classList.add('ar-full');
  var page=$('.page'), FT=$('footer.ft, .ft'), foot=null;   // 폰은 푸터를 숨겨요 (CSS) → 화면 맨 아래까지 · PC 는 푸터 바로 위까지
  var boxes=function(){ return [].slice.call(document.querySelectorAll('.la-list, .not-home>.la-post')); };
  function fit(){
    foot=FT && getComputedStyle(FT).display!=='none' ? FT : null;
    var bs=boxes(); bs.forEach(function(b){ b.style.marginLeft=b.style.marginRight=b.style.minHeight=b.style.marginBottom=''; });
    if(!page) return;
    bs.forEach(function(b){ var pr=page.getBoundingClientRect(), br=b.getBoundingClientRect(), L=pr.left+page.clientLeft, R=L+page.clientWidth;
      b.style.marginLeft=-(br.left-L)+'px'; b.style.marginRight=-(R-br.right)+'px'; });
    var last=bs.pop(); if(!last) return;
    for(var n=last; n && n!==page; n=n.parentElement){ for(var x=n.nextElementSibling; x; x=x.nextElementSibling){   // 뒤에 보이는 칸(댓글 등)이 있으면 안 늘여요
      if(x===foot || x.classList.contains('ft') || /^(SCRIPT|STYLE)$/.test(x.tagName)) continue;
      if(x.offsetHeight>0 && getComputedStyle(x).display!=='none') return; } }
    var fh=foot?foot.offsetHeight:0, top=last.getBoundingClientRect().top+window.scrollY;
    last.style.minHeight=Math.max(0, window.innerHeight-top-fh)+'px';
    if(foot){ var mb=0; for(var k=0;k<3;k++){ var gap=foot.getBoundingClientRect().top-last.getBoundingClientRect().bottom; if(Math.abs(gap)<1) break; mb-=gap; last.style.marginBottom=mb+'px'; } }
  }
  fit(); setTimeout(fit,300);
  window.addEventListener('load',function(){ setTimeout(fit,100); });
  window.addEventListener('resize',function(){ clearTimeout(fit.t); fit.t=setTimeout(fit,120); });
})();

/* =========================== 📑 형광펜 목록 서랍 (12/21 · 디자인은 kyonya.css 맨 아래 .bms) ===========================
   작업대에서 「📑 목록에 넣기」 체크한 형광펜(class="cl-bm")만 모아서 → 화면 오른쪽 아래 탭 → 누르면 그 자리로 + 글자 통통 */
(function(){
  var body=document.querySelector('.la-post .la-body'); if(!body) return;
  var marks=[].slice.call(body.querySelectorAll('.cl-bm')); if(!marks.length) return;
  var ICON='https://64.media.tumblr.com/522a7d3f427ef173513449b200d030e6/8193cb9e4670990a-ec/s75x75_c1/cd81b48d41c60b0bced7583d8ba1044e18efc6cd.png';
  var ICON2='https://mocha.crd.co/assets/images/gallery23/64ccbf75.gif?v=667e73fe';   // 위 그림이 안 불러와지면 대신
  /* 한 번에 칠한 형광펜이 여러 조각으로 나뉘어 있어도 문장 전체를 (01/02)
     · data-hg 가 같은 조각끼리 · 없으면(예전 글) 바로 앞뒤로 붙어 있는 같은 색 형광펜까지 */
  var HLS=function(x){ return x && x.nodeType===1 && x.tagName==='SPAN' && /background/.test(x.getAttribute('style')||'') && !x.classList.contains('hl-popup'); };
  function hlOf(n){ for(var e=n.nodeType===1?n:n.parentNode; e && e!==body; e=e.parentNode) if(HLS(e)) return e; return null; }
  function piece(m){
    var g=m.getAttribute('data-hg'); if(g) return [].slice.call(body.querySelectorAll('span[data-hg="'+g+'"]'));
    var bg=(m.getAttribute('style')||'').replace(/\s/g,''), out=[m];
    var w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT,null);
    var walk=function(dir){ var cur=m; for(;;){
      w.currentNode = dir>0 ? (function(){ var l=cur; while(l.lastChild) l=l.lastChild; return l; })() : cur;
      var t; do { t = dir>0 ? w.nextNode() : w.previousNode(); } while(t && (hlOf(t)===cur || (!hlOf(t) && !t.nodeValue.trim()) || (t.parentNode && t.parentNode.closest && t.parentNode.closest('.hl-popup'))));
      var h=t && hlOf(t); if(!h || h.classList.contains('cl-bm') || h.getAttribute('data-hg') || (h.getAttribute('style')||'').replace(/\s/g,'')!==bg) return;
      if(dir>0) out.push(h); else out.unshift(h); cur=h; } };
    walk(1); walk(-1); return out; }
  function label(m){ var t=m.getAttribute('data-bm'); if(t) return t;
    return piece(m).map(function(p){ var c=p.cloneNode(true); [].forEach.call(c.querySelectorAll('.hl-popup'),function(x){ x.parentNode.removeChild(x); });
      return c.textContent; }).join(' ').replace(/\s+/g,' ').trim(); }
  /* 서랍은 글 속이 아니라 body 바로 밑에 (아이폰에서 자리가 틀어지지 않게) */
  var side=document.createElement('div'); side.className='bms out';
  side.innerHTML='<button type="button" class="bms-t" aria-label="형광펜 목록"><span class="ic"><img src="'+ICON+'" alt=""><i>'+marks.length+'</i></span></button><ol>'+
    marks.map(function(m,i){ return '<li style="--n:'+i+'"><a href="#" data-i="'+i+'"><span></span></a></li>'; }).join('')+'</ol>';
  [].forEach.call(side.querySelectorAll('a span'),function(s,i){ s.textContent=label(marks[i]); });
  document.body.appendChild(side);
  var img=side.querySelector('.ic img'); img.onerror=function(){ img.onerror=null; img.src=ICON2; };
  var ic=side.querySelector('.ic'), log=body.querySelector('.cl-log')||body;

  /* 탭: 누르면 꾹 (34 スカッシュ) + 서랍 스르르 */
  side.querySelector('.bms-t').addEventListener('click',function(){
    side.classList.toggle('on');
    ic.classList.remove('sq'); void ic.offsetWidth; ic.classList.add('sq');
  });
  document.addEventListener('click',function(e){ if(!side.contains(e.target)) side.classList.remove('on'); });

  /* 목록 고르기 → 닫고 그 자리로 */
  side.addEventListener('click',function(e){
    var a=e.target.closest('a[data-i]'); if(!a) return; e.preventDefault();
    side.classList.remove('on'); go(marks[+a.getAttribute('data-i')]);
  });
  /* 이동: 아이폰 미끄러짐(관성)을 먼저 멈추고 → 부드럽게 → 도착했나 확인, 못 갔으면 다시 */
  var goT=0, goN=0;
  function offTop(m){   // 문장이 화면 가운데쯤 (살짝 위) 오게
    var r=m.getBoundingClientRect(); return Math.max(60,innerHeight*0.42-Math.min(r.height,innerHeight*0.3)/2); }
  function go(m){
    var me=++goN; clearTimeout(goT);
    window.scrollTo(0,window.scrollY);
    requestAnimationFrame(function(){
      window.scrollTo({top:m.getBoundingClientRect().top+window.scrollY-offTop(m),behavior:'smooth'});
      var tries=0, lastY=-1;
      (function chk(){ goT=setTimeout(function(){
        if(me!==goN) return;
        var d=m.getBoundingClientRect().top-offTop(m);
        if(Math.abs(d)<30 || tries>=4){ hop(m); return; }
        if(window.scrollY===lastY){ tries++; window.scrollTo({top:window.scrollY+d,behavior:'smooth'}); }
        lastY=window.scrollY; chk();
      },250); })();
    });
  }
  /* 도착: 글자가 하나씩 통통 (60 テキストウェーブ) → 다 튀면 원래대로 */
  function hop(m){
    if(m._hop) return; var n=0, list=[];
    var w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT,{acceptNode:function(t){ return t.parentElement.closest('.hl-popup')?2:1; }});
    while(w.nextNode()) list.push(w.currentNode);
    list.forEach(function(t){ n+=t.nodeValue.replace(/\s/g,'').length; });
    var step=Math.min(45,900/Math.max(n,1)), i=0;
    list.forEach(function(t){ var f=document.createDocumentFragment();
      Array.from(t.nodeValue).forEach(function(ch){
        if(/\s/.test(ch)){ f.appendChild(document.createTextNode(ch)); return; }
        var b=document.createElement('span'); b.className='bmb'; b.textContent=ch; b.style.setProperty('--d',(i++*step)+'ms'); f.appendChild(b); });
      var wr=document.createElement('span'); wr.className='bmw'; wr.appendChild(f); wr._t=t; t.parentNode.replaceChild(wr,t); });
    m._hop=1; setTimeout(function(){ [].forEach.call(m.querySelectorAll('.bmw'),function(wr){ wr.parentNode.replaceChild(wr._t,wr); }); m._hop=0; },i*step+600);
  }
  /* 본문에 들어가면 나타나서 계속 떠 있어요 (제목 근처에선 숨음) · 처음 한 번 살랑 (11 ゆらゆら) */
  var seen=false;
  function tick(){
    var y=window.scrollY, before=y < log.getBoundingClientRect().top+y-innerHeight*0.4;
    side.classList.toggle('out',before);
    if(!before && !seen){ seen=true; setTimeout(function(){ ic.classList.add('yura'); setTimeout(function(){ ic.classList.remove('yura'); },1500); },450); }
  }
  window.addEventListener('scroll',tick,{passive:true}); tick();
})();

/* =========================== 🔐 비밀글 화면 · 로그 본문: 폰에서 아래 3단 위젯 숨기기 + 🔒 → EmojiFont 자물쇠 (12/23) =========================== */
(function(){
  var B=document.body, nh=document.querySelector('.not-home');
  if(!nh || B.id==='tt-body-index' || B.id==='tt-body-guestbook') return;
  var pw=[].filter.call(nh.querySelectorAll('input[type=password]'),function(i){ return !i.closest('.cmt,.tt-comment-cont,form[name=commentForm]'); })[0];
  var LK=function(){ var sp=document.createElement('span'); sp.className='ar-pl'; sp.setAttribute('aria-hidden','true'); sp.innerHTML='<span class="ar-hd">E</span><span class="ar-lk">t</span>'; return sp; };   // 목록 비밀글 제목처럼 곰 E + zZ t
  if(pw){ B.classList.add('ky-solo','ky-prot');
    var w=document.createTreeWalker(nh,NodeFilter.SHOW_TEXT,null,false), hits=[], t;
    while((t=w.nextNode())){ if(t.nodeValue.indexOf('🔒')>-1 && !(t.parentNode.closest&&t.parentNode.closest('.cmt,.la-list'))) hits.push(t); }
    hits.forEach(function(t){ var parts=t.nodeValue.split(/🔒\uFE0F?\s*/), f=document.createDocumentFragment();
      parts.forEach(function(x,i){ if(i){ f.appendChild(LK()); } if(x) f.appendChild(document.createTextNode(x)); });
      t.parentNode.replaceChild(f,t); });
    [].forEach.call(nh.querySelectorAll('img'),function(im){ if(/🔒/.test(im.alt||'') && !im.closest('.cmt')){ im.parentNode.replaceChild(LK(),im); } });
  }
  if(B.classList.contains('ky-arc') && document.querySelector('.not-home>.la-post')) B.classList.add('ky-solo');
  /* 폰: 내용이 짧으면 푸터가 화면 맨 아래에 붙게 */
  if(B.classList.contains('ky-solo')){
    var fit=function(){ var ft=document.querySelector('.ft'); nh.style.minHeight=''; if(!ft || innerWidth>780) return;
      var gap=innerHeight-(ft.getBoundingClientRect().bottom+scrollY); if(gap>0) nh.style.minHeight=(nh.offsetHeight+gap)+'px'; };
    fit(); addEventListener('load',fit); addEventListener('resize',fit); setTimeout(fit,1200);
  }
})();

/* =========================== ☎ 고객센터 (방명록 페이지 + 3단 작은 창) =========================== */
(function(){
  var B=document.body;
  if(B.id!=='tt-body-guestbook') return;
  var FRAME=B.classList.contains('in-frame'), CS=(window.KY||{}).CS||{}, top=document.getElementById('csTop');
  if(top && !FRAME){
    top.innerHTML='<div class="cs-ttl"><span class="bell">☎</span> サポートセンター <small id="csCnt"></small></div>'+
      ((CS.faq||[]).length?'<div class="cs-h">❓ よくあるご質問</div><div class="cs-faq">'+CS.faq.map(function(f){
        return '<details><summary>'+f[0]+'</summary><div class="a">'+f[1]+'</div></details>'}).join('')+'</div>':'')+
      ((CS.info||[]).length?'<div class="la-tw"><table class="la-tb">'+CS.info.map(function(r){
        return '<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>'}).join('')+'</table></div>':'');
  }
  var busy=false;
  function fix(){
    busy=true;
    var box=document.querySelector('.gb-page .tt-comment-cont');
    if(box){
      if(!FRAME){
        var n=box.querySelector('.tt_num_g'), c=document.getElementById('csCnt');
        if(n && c) c.textContent='문의 '+n.textContent+'건';
        var more=box.querySelector('.tt_btn_prev_more');
        box.querySelectorAll('.tt-list-reply > li.tt-item-reply').forEach(function(li,i){
          var meta=li.querySelector(':scope > .tt-wrap-cmt .tt-box-meta');
          if(meta){ var no=more?'':'No.'+(i+1)+' '; if(meta.getAttribute('data-no')!==no) meta.setAttribute('data-no',no); }
          var w=!li.querySelector('.tt-list-reply-comment .tt-item-reply'); if(li.classList.contains('cs-wait')!==w) li.classList.toggle('cs-wait',w);
        });
        box.querySelectorAll('.tt_date').forEach(function(d){           // 2026. 11. 28. 18:20 → 11.28 18:20
          var m=d.textContent.match(/^\s*\d{4}\.\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{1,2}:\d{2})/);
          if(m) d.textContent=('0'+m[1]).slice(-2)+'.'+('0'+m[2]).slice(-2)+' '+m[3];
        });
        box.querySelectorAll('.tt-list-modify li:not(.cs-hide)').forEach(function(li){   // 수정 · 삭제만 남기기
          if(/신고|링크복사/.test(li.textContent)) li.classList.add('cs-hide');
        });
      }
      if(CS.opFrom) box.querySelectorAll('.tt-link-user').forEach(function(u){   // 블로그 주인 이름 → 상담원 이름
        if(u.textContent.trim()===CS.opFrom) u.textContent=CS.op;
      });
    }
    busy=false;
  }
  fix();
  var t; new MutationObserver(function(){ if(busy) return; clearTimeout(t); t=setTimeout(fix,30); })
    .observe(document.querySelector('.gb-page')||B,{childList:true,subtree:true});
})();

/* ---- 🐾 탭 제목 장난 — 다른 탭으로 가면 「戻ってきて…」, 돌아오면 「おかえり♡」 (2초 뒤 원래 제목) ----
     · 문구는 kyonya-data.js 에서 KY.TAB_AWAY / KY.TAB_BACK 으로 바꿀 수 있어요 (여러 개 넣으면 랜덤)
     · KY.TAB_PLAY:false 면 꺼져요 */
(function(){
  var KY=window.KY||{}, orig='', tm=null;
  var pick=function(a,d){ a=a&&a.length?a:d; return a[Math.floor(Math.random()*a.length)]; };
  document.addEventListener('visibilitychange',function(){
    if(KY.TAB_PLAY===false) return;
    clearTimeout(tm);
    if(document.hidden){ orig=orig||document.title; document.title=pick(KY.TAB_AWAY,['戻ってきて…']); }
    else if(orig){ document.title=pick(KY.TAB_BACK,['おかえり♡']); tm=setTimeout(function(){ document.title=orig; orig=''; },2000); }
  });
})();

