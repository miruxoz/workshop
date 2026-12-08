/* =========================================================
   쿄냐통신 — kyonya-mob.js  📱 폰 화면 (12/08)
   폭 780px 이하일 때: 왼쪽 단을 ♡ 메뉴 안으로 옮기고, 홈 순서를 폰에 맞게 바꿔요
   PC 폭으로 돌아가면 전부 원래 자리로 돌려놔요
   ========================================================= */
(function(){
  if(window.KyMob || window.self!==window.top) return; window.KyMob=1;
  var KY=window.KY||{}, mq=matchMedia('(max-width:780px)'), on=false, back=[];
  var $=function(s,r){ return (r||document).querySelector(s); };
  var $$=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var esc=function(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var isHome=document.body.id==='tt-body-index';

  /* 옮기기 (돌려놓을 자리를 기억해 둬요) */
  function move(el,to,before){ if(!el||!to) return;
    var mark=document.createComment('mob'); el.parentNode.insertBefore(mark,el);
    back.push(function(){ mark.parentNode.insertBefore(el,mark); mark.remove(); });
    to.insertBefore(el,before||null); }
  function made(el){ back.push(function(){ el.remove(); }); return el; }
  function undo(fn){ back.push(fn); }

  var tab, menu, dim;
  function openMenu(o){ if(!menu) return; var v=o==null?!menu.classList.contains('on'):o;
    menu.classList.toggle('on',v); tab.classList.toggle('on',v); dim.classList.toggle('on',v);
    tab.setAttribute('aria-expanded',v); }
  function pane(k){ $$('.mob-tabs b',menu).forEach(function(b){ b.classList.toggle('on',b.dataset.k===k); });
    $$('.mob-pn',menu).forEach(function(p){ p.classList.toggle('on',p.dataset.k===k); });
    menu.scrollTop=0; }

  function build(){
    var tb=$('.topbar'), hd=$('.hd'), st=$('.stbar'), tick=$('.tick');
    if(!tb||!st) return;

    /* ── 머리줄 높이만큼 위로 숨겨서 날짜 줄만 붙어 다니게 ── */
    if(tick) move(tick, tb.parentNode, tb.nextSibling);
    var fit=function(){ document.documentElement.style.setProperty('--mob-hd',(hd?hd.offsetHeight:0)+'px'); };
    fit(); addEventListener('load',fit); setTimeout(fit,800);
    var ro=window.ResizeObserver && hd ? new ResizeObserver(fit) : null; if(ro) ro.observe(hd);
    undo(function(){ if(ro) ro.disconnect(); document.documentElement.style.removeProperty('--mob-hd'); });

    /* ── 날짜를 짧게: 2014年02月17日 (月) → 02/17 (月) ── */
    var src=null;
    $$('.stbar>span').forEach(function(x){ if(!src && /\d{4}年\s*\d{1,2}月\s*\d{1,2}日/.test(x.textContent)) src=x; });
    if(src){
      var sd=made(document.createElement('span')); sd.className='mob-date'; src.parentNode.insertBefore(sd,src.nextSibling);
      src.classList.add('mob-src'); undo(function(){ src.classList.remove('mob-src'); });
      var paint=function(){ var m=src.textContent.match(/(\d{1,2})月\s*(\d{1,2})日\s*(\([^)]*\))?/);
        sd.textContent=m?('0'+m[1]).slice(-2)+'/'+('0'+m[2]).slice(-2)+(m[3]?' '+m[3]:''):src.textContent; };
      paint(); var mo=new MutationObserver(paint); mo.observe(src,{childList:true,characterData:true,subtree:true});
      undo(function(){ mo.disconnect(); });
    }

    /* ── ♡ 메뉴 탭 ── */
    tab=made(document.createElement('span')); tab.className='mob-tab'; tab.setAttribute('role','button'); tab.setAttribute('aria-expanded','false');
    tab.innerHTML='♡ 메뉴<span class="dt"></span><i>▼</i>';
    st.appendChild(tab);
    dim=made(document.createElement('div')); dim.className='mob-dim'; document.body.appendChild(dim);
    menu=made(document.createElement('div')); menu.className='mob-menu'; tb.appendChild(menu);
    tab.addEventListener('click',function(e){ e.stopPropagation(); openMenu(); });
    dim.addEventListener('click',function(){ openMenu(false); });

    menu.innerHTML='<div class="mob-tabs"><b data-k="m" class="on">♡ 메뉴</b><b data-k="me">내 정보</b><b data-k="kuji">くじ</b></div>'+
      '<div class="mob-pn on" data-k="m"></div><div class="mob-pn" data-k="me"></div><div class="mob-pn" data-k="kuji"></div>';
    menu.addEventListener('click',function(e){
      var b=e.target.closest('.mob-tabs b'); if(b){ pane(b.dataset.k); return; }
      var a=e.target.closest('a[href]'); if(a && !a.closest('[data-dd]')){ var h=a.getAttribute('href')||''; if(h && h.charAt(0)!=='#') openMenu(false); }
    });
    var pM=$('.mob-pn[data-k="m"]',menu), pMe=$('.mob-pn[data-k="me"]',menu), pK=$('.mob-pn[data-k="kuji"]',menu);

    // ♡ 메뉴: 검색·실시간 → 초코 메뉴 버튼 → Navigation → 고객센터·BGM·로그인
    move($('#hotBox'),pM);
    var mh=document.createElement('div'); mh.className='mob-h'; mh.textContent='MENU'; pM.appendChild(mh);
    var grid=document.createElement('div'); grid.className='mob-grid'; pM.appendChild(grid);
    // 바로 가는 버튼을 먼저 두 칸씩, 하위 메뉴가 있는 건 그 아래에 줄로
    var solo=['<a class="wc" href="/">ホーム</a>'], subs=[];
    $$('.m2 .mi').forEach(function(mi){
      var a=mi.firstElementChild, t=(a&&a.textContent||'').trim(); if(!t || /^ホーム$/.test(t)) return;
      var dd=mi.querySelector('.choc-dd');
      if(dd) subs.push('<div class="mob-sub"><span>'+esc(t)+'</span>'+
        $$('a',dd).map(function(x){ return '<a href="'+esc(x.getAttribute('href')||'#soon')+'">'+esc(x.textContent.trim())+'</a>'; }).join('')+'</div>');
      else solo.push('<a href="'+esc(a.getAttribute('href')||'#soon')+'">'+esc(t)+'</a>');
    });
    grid.innerHTML=solo.join('')+subs.join('');
    var sl=$$('.mob-grid>a',grid); if(sl.length%2) sl[sl.length-1].style.gridColumn='1/-1';
    // 실시간 검색어는 접어 둔 채로 (누르면 펼쳐져요)
    var hb=document.getElementById('hotBox');
    if(hb && !hb.classList.contains('fold')){ hb.classList.add('fold'); undo(function(){ hb.classList.remove('fold'); }); }
    move($('.left .nav'),pM);
    var ft=document.createElement('div'); ft.className='mob-foot';
    ft.innerHTML='<a href="/guestbook">고객센터</a><a href="#" data-mob="bgm">♪ BGM <b class="mob-bgm">▶</b></a><a href="#" data-mob="login">로그인</a>';
    pM.appendChild(ft);
    ft.addEventListener('click',function(e){ var a=e.target.closest('[data-mob]'); if(!a) return; e.preventDefault();
      if(a.dataset.mob==='login'){ pane('me'); var ip=document.getElementById('lgId'); if(ip && ip.offsetParent) setTimeout(function(){ ip.focus(); },150); }
      else { var p=document.getElementById('smP'); if(p){ p.click(); setTimeout(bgmUI,60); } } });
    var bgmUI=function(){ var p=document.getElementById('smP'), b=$('.mob-bgm',ft); if(!b) return;
      var playing=p && /❚/.test(p.textContent); b.textContent=playing?'❚❚':'▶'; $('[data-mob="bgm"]',ft).classList.toggle('on',!!playing); };
    bgmUI();
    // 로그인 상태면 「로그인」 대신 「내 정보」
    var lg=$('[data-mob="login"]',ft); var li=''; try{ li=localStorage.getItem('ky_login')||''; }catch(e){}
    if(li && li!=='guest') lg.textContent='내 정보';

    // 내 정보: 로그인 카드
    move($('#loginBox'),pMe);
    // くじ
    move($('.left .omj'),pK);

    // 🔴 새 메일 알림 점
    var mn=document.getElementById('mailN');
    if(mn){ var dot=function(){ var n=parseInt(mn.textContent,10)||0; tab.classList.toggle('new',n>0); };
      dot(); var mo2=new MutationObserver(dot); mo2.observe(mn,{childList:true,characterData:true,subtree:true}); undo(function(){ mo2.disconnect(); }); }

    // 메일·채팅 버튼을 누르면 메뉴는 닫아요 (창이 열리니까)
    $$('#openMail,#openChat,[id^="openCh"]').forEach(function(b){ var f=function(){ openMenu(false); }; b.addEventListener('click',f); undo(function(){ b.removeEventListener('click',f); }); });

    /* ── 초코 메뉴 (홈만): MENU → ホーム · ログ コミュニティ 情報 만 ── */
    var lab=$('.m2 .mlabel');
    if(lab){ var old=lab.innerHTML; lab.innerHTML='<a href="/">ホーム</a>'; undo(function(){ lab.innerHTML=old; }); }
    var lastMi=null, KEEP=KY.MOB_MENU||['ログ','コミュニティ','情報','あそび'];   // 앞글자만 맞으면 돼요 (あそび → あそびば)
    $$('.m2 .mi').forEach(function(mi){ var t=(mi.firstElementChild&&mi.firstElementChild.textContent||'').trim();
      if(KEEP.some(function(k){ return t.indexOf(k)===0; })) lastMi=mi;
      else { mi.classList.add('mob-hide'); undo(function(){ mi.classList.remove('mob-hide'); }); } });

    if(lastMi){ lastMi.classList.add('mob-r'); undo(function(){ lastMi.classList.remove('mob-r'); }); }   // 맨 끝 버튼의 하위 메뉴는 오른쪽 맞춤

    /* ── 본문 (홈) ── */
    if(isHome){
      // 그림 키패드 | 今日の予定 나란히 (UPDATE LOG 바로 밑)
      var kq=$('.kyq'), kd=$('.kyd'), row=$('.main-row');
      if(kq && kd && row){ var pr=made(document.createElement('div')); pr.className='mob-pair';
        row.parentNode.insertBefore(pr,row.nextSibling); move(kq,pr); move(kd,pr); }
      // UPDATE LOG 레이스(190px 두 줄): 반 크기로 줄여서 똑같은 걸 하나 더 옆에
      $$('.m-log .ky-stk').forEach(function(st){ if(parseInt(st.style.width,10)!==190) return;
        var w0=st.style.width, c=st.cloneNode(true);
        st.style.width='calc((100% - 50px) / 2)'; c.style.width=st.style.width; c.style.left='calc('+st.style.left+' + (100% - 50px) / 2)';
        st.parentNode.insertBefore(c,st.nextSibling); made(c); undo(function(){ st.style.width=w0; }); });
      // PC 화면 최적화 → 모바일 대응중…?
      var opt=$('.m-txt .opt');
      if(opt){ var tn=null; [].some.call(opt.childNodes,function(n){ if(n.nodeType===3 && /PC/.test(n.nodeValue)){ tn=n; return true; } });
        if(tn){ var ov=tn.nodeValue; tn.nodeValue=' 모바일 대응중…?'; undo(function(){ tn.nodeValue=ov; }); } }
    }

    /* ── 머리 스티커 자리 옮기기: 흰 고양이 → 로고 ニ 위 · 고양이 셋 → ♡ 메뉴 위 ──
         KY.MOB_STK 로 바꿀 수 있어요: {at:'원래 left 값', to:'logo'|'tab', left:'…', top:'…'} */
    var logo=$('.hd .logo');
    var STK=KY.MOB_STK||[{at:'9.68%',to:'logo',left:'calc(33% - 15px)',top:'6%'},{at:'37.6%',to:'tab',left:'calc(50% - 21px)',top:'-17px'}];
    if(logo){ logo.style.position='relative'; undo(function(){ logo.style.position=''; }); }
    tab.style.position='relative';
    $$('.hd>.ky-stk').forEach(function(im){
      STK.forEach(function(c){ if(im.style.left!==c.at) return;
        var host=c.to==='tab'?tab:logo; if(!host) return;
        var css=im.style.cssText; move(im,host); undo(function(){ im.style.cssText=css; });
        im.style.left=c.left; im.style.top=c.top; im.style.pointerEvents='none'; });
    });

    /* ── 화면 밖으로 나가는 스티커 숨기기 ── */
    var stk=function(){ var W=document.documentElement.clientWidth;
      $$('.ky-stk').forEach(function(s){ s.classList.remove('mob-out'); var r=s.getBoundingClientRect(); if(r.width && (r.right>W+2 || r.left<-2)) s.classList.add('mob-out'); }); };
    stk(); addEventListener('load',stk); setTimeout(stk,1500);
    undo(function(){ $$('.ky-stk.mob-out').forEach(function(s){ s.classList.remove('mob-out'); }); });

    document.addEventListener('keydown',esc1); undo(function(){ document.removeEventListener('keydown',esc1); });
  }
  function esc1(e){ if(e.key==='Escape') openMenu(false); }

  function apply(){
    if(mq.matches && !on){ on=true; document.documentElement.classList.add('ky-mob'); build(); }
    else if(!mq.matches && on){ on=false; document.documentElement.classList.remove('ky-mob');
      while(back.length) back.pop()(); tab=menu=dim=null; }
  }
  if(mq.addEventListener) mq.addEventListener('change',apply); else if(mq.addListener) mq.addListener(apply);
  apply();
  // CSS까지 불러온 뒤에 가리개를 벗겨요
  (function un(n){ var ok=[].some.call(document.styleSheets,function(x){ return x.href && x.href.indexOf('kyonya-mob.css')>-1; });
    if(ok || n>40) document.documentElement.classList.remove('mob-wait'); else setTimeout(function(){ un(n+1); },50); })(0);
  KY.MOB_MENU_OPEN=function(k){ if(!menu) return; openMenu(true); if(k) pane(k); };
})();
