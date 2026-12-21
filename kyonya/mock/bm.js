/* =========================================================
   쿄냐통신 시안 — 📑 형광펜 목록 (12/21)
   로그 글 보기 주소 뒤에 ?mock=bm 을 붙이면 그 화면에서만 보여요
   작업대에서 「📑 목록에 넣기」 체크한 형광펜(class="cl-bm")만 글 맨 위 접힌 목록에 모여요
   아직 체크한 글이 없으면 → 시안용으로 그 글의 형광펜 전부를 보여 줘요
   ========================================================= */
(function(){
  var body=document.querySelector('.la-post .la-body'); if(!body) return;
  var $$=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var KEY='kyMockBm', S={look:'side',fx:'hop',pos:'b',spk:'0',open:0,min:0};
  try{ var sv=JSON.parse(localStorage.getItem(KEY)||'{}'); for(var k in sv) if(k in S) S[k]=sv[k]; }catch(e){}
  if(['a','b','c'].indexOf(S.pos)<0) S.pos='b';
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }

  var marks=$$('.cl-bm',body), demo=false;
  if(!marks.length){ demo=true; marks=$$('span[style*="background-color"]',body).filter(function(s){ return !s.closest('.cs, .cs-wrap'); }); }
  if(!marks.length) return;

  var css=document.createElement('style');
  css.textContent=[
  /* 목록 공통 */
  '.bmx{margin:0 0 34px;font:12px Mona12,sans-serif;color:#000}',
  '.bmx summary{list-style:none;cursor:pointer;user-select:none}',
  '.bmx summary::-webkit-details-marker{display:none}',
  '.bmx ol,.bms ol{margin:0;padding:0;list-style:none;counter-reset:bm}',
  '.bmx li,.bms li{counter-increment:bm}',
  '.bmx li a,.bms li a{display:flex;gap:8px;align-items:baseline;padding:7px 4px;color:#573e33;text-decoration:none;border-bottom:1px dashed #e6d6dc}',
  '.bmx li:last-child a,.bms li:last-child a{border-bottom:0}',
  '.bmx li a:before,.bms li a:before{content:counter(bm,decimal-leading-zero);flex:none;font:10px Mona12;color:#c79ab0}',
  '.bmx li a span,.bms li a span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.bmx li a:hover,.bms li a:hover{color:#e07fa3}',
  '.bmx .demo{display:block;margin-top:6px;font-size:10px;color:#aaa}',
  /* 모양 A: 띠 (가운데 작은 띠 → 펼치면 흰 카드) */
  '.bmx.band summary{display:flex;justify-content:center}',
  '.bmx.band summary b{font-weight:normal;padding:4px 16px;background:#fff;border:1px solid #e3c8d4;border-radius:12px;color:#7d5d4f}',
  '.bmx.band summary b:after{content:" ▾";color:#c79ab0}',
  '.bmx.band[open] summary b:after{content:" ▴"}',
  '.bmx.band ol{margin-top:10px;padding:6px 14px;background:rgba(255,255,255,.92);border:1px solid #e3c8d4;border-radius:8px}',
  /* 모양 B: 메모지 (왼쪽 정렬 · 분홍 줄 공책) */
  '.bmx.memo{padding:10px 14px;background:#fff6fe;border:1px solid #e3c8d4;border-radius:6px}',
  '.bmx.memo summary{color:#7d5d4f}',
  '.bmx.memo summary:before{content:"▸ ";color:#c79ab0}',
  '.bmx.memo[open] summary:before{content:"▾ "}',
  '.bmx.memo ol{margin-top:6px}',
  '.bmx.memo li a{border-bottom-color:#f3dde5}',
  /* 모양 C: 오른쪽 작은 탭 (본문 위 오른쪽 끝) */
  '.bmx.tab{display:flex;flex-direction:column;align-items:flex-end}',
  '.bmx.tab summary{padding:3px 10px;font-size:11px;color:#7d5d4f;background:#fff;border:1px solid #bebebe;border-radius:4px}',
  '.bmx.tab ol{align-self:stretch;margin-top:8px;padding:4px 12px;background:rgba(255,255,255,.92);border:1px solid #bebebe;border-radius:6px}',
  /* 도착하면 반짝 */
  '@keyframes bmGlow{0%,100%{box-shadow:0 0 0 0 rgba(232,160,187,0)}30%{box-shadow:0 0 0 4px rgba(232,160,187,.55)}}',
  '.bm-here.glow{animation:bmGlow 1.6s ease 2;border-radius:2px}',
  '@keyframes bmUl{from{background-size:0 2px}to{background-size:100% 2px}}',
  '.bm-here.line{background-image:linear-gradient(#e07fa3,#e07fa3)!important;background-repeat:no-repeat!important;background-position:0 100%!important;animation:bmUl .9s ease forwards}',
  /* 모양 D: 제목 옆 드롭다운 (본문을 밀지 않고 위에 떠요) */
  '.bmx.drop{position:relative;z-index:30;margin:-18px 0 26px;text-align:center}',
  '.bmx.drop summary{display:inline-block;padding:2px 12px;font-size:11px;color:#7d5d4f;background:#fff;border:1px solid #e3c8d4;border-radius:10px}',
  '.bmx.drop summary:after{content:" ▾";color:#c79ab0}',
  '.bmx.drop ol{position:absolute;left:50%;top:calc(100% + 6px);width:min(320px,86vw);transform:translateX(-50%);text-align:left;padding:6px 14px;background:#fff;border:1px solid #e3c8d4;border-radius:8px;box-shadow:2px 3px 0 rgba(199,154,176,.25);animation:bmDrop .18s ease}',
  '@keyframes bmDrop{from{opacity:0;margin-top:-6px}}',
  /* 모양 E: 서랍 인덱스 (화면 오른쪽 아래 · 늘 떠 있는 반쯤 숨은 탭 → 서랍이 탭이랑 같이 스르르) */
  '.bmx.side,.bms[hidden]{display:none!important}',
  '.bms{-webkit-text-size-adjust:100%;text-size-adjust:100%;font:12px/1.5 Mona12,sans-serif;color:#000;position:fixed;right:0;bottom:var(--bb);z-index:70;margin:0;width:280px;max-width:80vw;box-sizing:border-box;--bb:100px;transform:translateX(calc(100% + 6px));transition:transform .5s cubic-bezier(.22,1,.36,1)}',
  '.bms.p-a{--bb:114px}',
  '.bms.p-c{--bb:86px}',
  '.bms .ic i{opacity:0;transform:scale(.3);transition:opacity .25s,transform .35s cubic-bezier(.3,1.6,.5,1)}',
  '.bms.on .ic i{opacity:1;transform:none;transition-delay:.25s}',
  '.bms.on{transform:none}',
  '.bms.out:not(.on){transform:translateX(calc(100% + 70px))}',
    '.bms-t{position:absolute;right:100%;bottom:0;display:block;width:auto;white-space:nowrap;font:inherit;-webkit-appearance:none;appearance:none;cursor:pointer;z-index:1;margin-right:-1px;padding:8px 9px 8px 8px;background:#fff6fe;border:1px solid #e3c8d4;border-right:0;border-radius:10px 0 0 10px;box-shadow:-2px 2px 0 rgba(199,154,176,.25)}',
  '.bms .ic{display:block;position:relative;width:26px;height:26px;line-height:0}',
  '.bms .ic img{display:block;width:26px;height:26px;object-fit:contain}',
  '.bms .ic i{position:absolute;right:-6px;bottom:-5px;min-width:13px;padding:0 3px;box-sizing:border-box;font:9px/13px Mona12;font-style:normal;text-align:center;color:#fff;background:#e8a0bb;border-radius:7px}',
  /* 처음 나타날 때 한 번 살랑 (11 ゆらゆら) */
  '@keyframes bmYura{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg)}75%{transform:rotate(8deg)}}',
  '.bms .ic.yura{animation:bmYura .7s ease 2;transform-origin:50% 0}',
  /* 누를 때 꾹 (34 スカッシュ) */
  '@keyframes bmSq{30%{transform:scale(1.25,.75)}60%{transform:scale(.88,1.12)}100%{transform:none}}',
  '.bms .ic.sq{animation:bmSq .35s ease}',
  /* 서랍 본체: 탭 바닥선이랑 맞춰 붙어요 · 열면 위로 길어짐 */
  '.bms ol{display:block;width:100%;min-height:44px;max-height:min(56vh,calc(100vh - var(--bb) - 110px));overflow:auto;box-sizing:border-box;padding:8px 14px;background:#fff;border:1px solid #e3c8d4;border-right:0;border-radius:10px 0 0 0;box-shadow:-3px 3px 0 rgba(199,154,176,.25);opacity:.4;transition:opacity .4s ease}',
  '.bms.on ol{opacity:1}',
  /* 목록 하나씩 (4 ポップイン) */
  '@keyframes bmPop{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}',
  '.bms.on li{animation:bmPop .38s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(.12s + var(--n) * 40ms)}',
  /* 반짝 별 (51 キラキラ · 고르면) */
  '.bm-spk{position:fixed;z-index:71;pointer-events:none;font:11px Mona12;color:#f0a7c4;animation:bmSpk .7s ease-out forwards}',
  '@keyframes bmSpk{0%{opacity:1;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1.1)}}',
  '@media (prefers-reduced-motion:reduce){.bms,.bms *,.bm-spk{animation:none!important;transition:none!important}}',
  /* 도착: 글자가 하나씩 통통 */
  '@keyframes bmHop{0%,100%{transform:none}40%{transform:translateY(-3px)}}',
  '.bmb{display:inline-block;animation:bmHop .42s ease both;animation-delay:var(--d)}',
  '@media (prefers-reduced-motion:reduce){.bmb{animation:none}}',
  /* 바꿔 보기 바 */
  '.mkb-bar{position:fixed;left:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;width:min(340px,calc(100vw - 16px));box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:9px 10px;background:#fff;border:1px solid #c79ab0;box-shadow:3px 3px 0 rgba(199,154,176,.3);font:11px Mona12;color:#000}',
  '.mkb-bar .r{display:flex;align-items:center;gap:4px;flex-wrap:wrap}',
  '.mkb-bar .r>span{width:56px;color:#8a6a5b}',
  '.mkb-bar button{font:11px Mona12;padding:4px 8px;background:#fbeef3;border:1px solid #e3c8d4;color:#000;cursor:pointer}',
  '.mkb-bar button.on{background:#f4c0d1;border-color:#d4537e}',
  '.mkb-bar .x{margin-left:auto;background:#fff}',
  '.mkb-bar.min .r:not(.top){display:none}',
  '.mkb-bar.min{width:auto}'
  ].join('\n');
  document.head.appendChild(css);

  function label(m){ var t=m.getAttribute('data-bm'); if(t) return t;
    var c=m.cloneNode(true); $$('.hl-popup',c).forEach(function(x){ x.remove(); }); return c.textContent.replace(/\s+/g,' ').trim(); }
  var box=document.createElement('details'); box.className='bmx';
  var ICON2='https://mocha.crd.co/assets/images/gallery23/64ccbf75.gif?v=667e73fe';
  var ICON='https://64.media.tumblr.com/522a7d3f427ef173513449b200d030e6/8193cb9e4670990a-ec/s75x75_c1/cd81b48d41c60b0bced7583d8ba1044e18efc6cd.png';
  box.innerHTML='<summary><b>📑 しおり ('+marks.length+')</b><span class="ic"><img src="'+ICON+'" alt=""><i>'+marks.length+'</i></span></summary><ol>'+marks.map(function(m,i){
    return '<li style="--n:'+i+'"><a href="#" data-i="'+i+'"><span></span></a></li>'; }).join('')+'</ol>'+(demo?'<span class="demo">※ 시안: 아직 「목록에 넣기」 한 곳이 없어서 이 글의 형광펜 전부를 보여 줘요</span>':'');
  $$('a span',box).forEach(function(s,i){ s.textContent=label(marks[i]); });
  /* 옆 서랍은 글 속이 아니라 body 바로 밑에 따로 (부모 꾸밈 때문에 자리가 틀어지지 않게) */
  var side=document.createElement('div'); side.className='bms';
  side.innerHTML='<button type="button" class="bms-t" aria-label="형광펜 목록"><span class="ic"><img src="'+ICON+'" alt=""><i>'+marks.length+'</i></span></button>'+box.querySelector('ol').outerHTML;
  document.body.appendChild(side);
  var icImg=side.querySelector('.ic img'); icImg.onerror=function(){ icImg.onerror=null; icImg.src=ICON2; };
  var log=body.querySelector('.cl-log')||body;
  function place(){   // 드롭다운은 제목 아래 별 점선 밑에, 나머지는 본문 맨 위에
    var rule=document.querySelector('.la-post .ar-rule');
    if(S.look==='drop' && rule) rule.parentNode.insertBefore(box,rule.nextSibling);
    else log.parentNode.insertBefore(box,log);
  }

  function pick(e){
    var a=e.target.closest('a[data-i]'); if(!a) return; e.preventDefault();
    var m=marks[+a.getAttribute('data-i')];
    m.classList.remove('bm-here','glow','line'); void m.offsetWidth;
    if(S.look==='drop') box.open=false;   // 떠 있는 목록은 고르면 닫아요
    if(S.look==='side') side.classList.remove('on');
    go(m);
  }
  box.addEventListener('click',pick); side.addEventListener('click',pick);
  /* 이동: 아이폰 미끄러짐(관성)을 먼저 멈추고 → 부드럽게 → 도착했나 확인, 못 갔으면 다시 */
  var goT=0, goN=0;
  function offTop(){ var tb=document.querySelector('.topbar');
    return (tb && /sticky|fixed/.test(getComputedStyle(tb).position) ? Math.max(0,tb.getBoundingClientRect().bottom) : 0)+40; }
  function go(m){
    var me=++goN; clearTimeout(goT);
    window.scrollTo(0,scrollY);   // 미끄러지던 스크롤 멈추기
    requestAnimationFrame(function(){
      window.scrollTo({top:m.getBoundingClientRect().top+scrollY-offTop(),behavior:'smooth'});
      var tries=0, lastY=-1;
      (function chk(){ goT=setTimeout(function(){
        if(me!==goN) return;
        var d=m.getBoundingClientRect().top-offTop();
        if(Math.abs(d)<30 || tries>=4){ arrive(m); return; }
        if(scrollY===lastY){ tries++; window.scrollTo({top:scrollY+d,behavior:'smooth'}); }   // 멈췄는데 못 갔으면 다시
        lastY=scrollY; chk();
      },250); })();
    });
  }
  function arrive(m){
    if(S.fx==='hop') hop(m);
    else if(S.fx!=='none'){ m.classList.add('bm-here',S.fx); setTimeout(function(){ m.classList.remove('bm-here','glow','line'); },3400); }
  }
  /* 통통: 잠깐 한 글자씩 나눴다가 → 다 튀면 원래대로 */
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
    m._hop=1; setTimeout(function(){ $$('.bmw',m).forEach(function(wr){ wr.parentNode.replaceChild(wr._t,wr); }); m._hop=0; },i*step+600);
  }
  box.addEventListener('toggle',function(){ if(S.look!=='drop' && S.look!=='side'){ S.open=box.open?1:0; save(); } });
  /* 서랍 탭: 누르면 꾹 · 반짝 별 */
  var ic=side.querySelector('.ic');
  side.querySelector('.bms-t').addEventListener('click',function(e){
    var opening=!side.classList.contains('on'); side.classList.toggle('on',opening);
    ic.classList.remove('sq'); void ic.offsetWidth; ic.classList.add('sq');
    if(S.spk==='1' && opening){ var r=ic.getBoundingClientRect();
      for(var k=0;k<6;k++){ var sp=document.createElement('span'); sp.className='bm-spk'; sp.textContent=k%2?'✦':'♡';
        var a=Math.PI*2*k/6; sp.style.left=(r.left+r.width/2-4)+'px'; sp.style.top=(r.top+r.height/2-6)+'px';
        sp.style.setProperty('--x',Math.cos(a)*24+'px'); sp.style.setProperty('--y',Math.sin(a)*24+'px');
        document.body.appendChild(sp); setTimeout(sp.remove.bind(sp),750); } }
  });
  /* 서랍 탭: 본문에 들어가면 나타나서 계속 떠 있어요 (제목 근처에선 숨음) */
  var seen=false;
  function sideTick(){
    if(S.look!=='side') return;
    var y=scrollY, before=y < log.getBoundingClientRect().top+y-innerHeight*0.4;
    side.classList.toggle('out',before);
    if(!before) first();
  }
  function first(){ if(seen) return; seen=true; setTimeout(function(){ ic.classList.add('yura'); setTimeout(function(){ ic.classList.remove('yura'); },1500); },450); }
  window.addEventListener('scroll',sideTick,{passive:true});
  document.addEventListener('click',function(e){
    if(S.look==='drop' && box.open && !box.contains(e.target)) box.open=false;
    if(S.look==='side' && !side.contains(e.target)) side.classList.remove('on'); });

  var ROWS=[['look','모양',[['band','가운데 띠'],['memo','분홍 메모지'],['tab','오른쪽 탭'],['drop','제목 밑 드롭다운'],['side','옆 서랍']]],
            ['pos','높이',[['a','조금 위'],['b','이 자리'],['c','조금 아래']]],
            ['spk','반짝 별',[['1','켜기'],['0','끄기']]],
            ['fx','도착',[['hop','통통'],['glow','반짝'],['line','밑줄 쓱'],['none','없음']]]];
  var bar=document.createElement('div'); bar.className='mkb-bar';
  bar.innerHTML='<div class="r top">📑 형광펜 목록 시안<button class="x" data-min></button></div>'+ROWS.map(function(R){
    return '<div class="r" data-row="'+R[0]+'"><span>'+R[1]+'</span>'+R[2].map(function(o){ return '<button data-k="'+R[0]+'" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'; }).join('');
  document.body.appendChild(bar);
  bar.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-min')) S.min=S.min?0:1; else S[b.getAttribute('data-k')]=b.getAttribute('data-v');
    save(); apply(); });
  function apply(){
    box.className='bmx '+S.look; place(); box.open=S.look==='drop'||S.look==='side'?false:!!S.open;
    side.className='bms p-'+S.pos; side.hidden=S.look!=='side'; if(S.look==='side') sideTick();
    $$('button[data-k]',bar).forEach(function(b){ b.classList.toggle('on',S[b.getAttribute('data-k')]===b.getAttribute('data-v')); });
    $$('[data-row=pos],[data-row=spk]',bar).forEach(function(r){ r.hidden=S.look!=='side'; });
    bar.classList.toggle('min',!!S.min); bar.querySelector('[data-min]').textContent=S.min?'펼치기':'접기';
  }
  apply();
})();
