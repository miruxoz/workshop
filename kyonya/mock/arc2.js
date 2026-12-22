/* =========================================================
   쿄냐통신 시안 — 🗂 글 목록 · 글 제목 새 모양 (12/22)
   카테고리 글 목록 주소나 로그 글 주소 뒤에 ?mock=arc2 를 붙이면 그 화면에서만 보여요
   아래 바에서 모양을 바꿔 볼 수 있어요 (고른 건 이 브라우저에 기억)
   ========================================================= */
(function(){
  var B=document.body; if(!B.classList.contains('ky-arc')) return;
  var $=function(s,r){ return (r||document).querySelector(s); }, $$=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var KEY='kyMockArc2', S={l:'a',h:'a',t:'a',fr:'a',min:0};
  try{ var sv=JSON.parse(localStorage.getItem(KEY)||'{}'); for(var k in sv) if(k in S) S[k]=sv[k]; }catch(e){}
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
  var isList=!!$('.la-list'), isPost=!!$('.not-home>.la-post');
  if(!isList && !isPost) return;
  var WD={'日':'sun','土':'sat'};
  /* 날짜 글자 「2014.2.16 (日)」 → 조각 */
  function dParts(t){ var m=(t||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})\s*(?:\((.)\))?/); return m?{y:m[1],m:m[2],d:m[3],w:m[4]||''}:null; }

  var css=document.createElement('style');
  css.textContent=[
  /* ───── 목록 머리글 ───── */
  /* B 리본 */
  'body.a2h-b .la-hb{display:table;margin:0 auto 26px!important;padding:5px 26px!important;background:#eaf3fb!important;border:1px solid #bcd5ec!important;font-size:13px!important;position:relative;z-index:0}',
  'body.a2h-b .la-hb:before,body.a2h-b .la-hb:after{content:"";position:absolute;top:6px;width:14px;height:100%;background:#d9e9f6;border:1px solid #bcd5ec;z-index:-1}',
  'body.a2h-b .la-hb:before{left:-12px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,40% 50%)}',
  'body.a2h-b .la-hb:after{right:-12px;clip-path:polygon(0 0,100% 0,60% 50%,100% 100%,0 100%)}',
  'body.a2h-b .la-hb small{display:inline!important;margin:0 0 0 6px!important}',
  /* C 폴더 탭 (상자 위에 붙은 인덱스) */
  'body.a2h-c .la-list{position:relative;margin-top:34px!important}',
  'body.a2h-c .la-hb{position:absolute;left:-1px;bottom:100%;margin:0!important;padding:6px 18px 5px!important;background:#fff!important;border:1px solid #bebebe!important;border-bottom:0!important;border-radius:8px 8px 0 0;font-size:12px!important;text-align:left!important}',
  'body.a2h-c .la-hb small{display:inline!important;margin:0 0 0 6px!important}',
  /* ───── 목록 모양 ───── */
  'body .la-list li.a2-gh,body .la-list li .a2-st{display:none}',
  /* B 날짜별 묶음 */
  'body.a2l-b .la-list li .d{display:none}',
  'body.a2l-b .la-list li.a2-gh{display:flex;justify-content:center;padding:18px 0 8px!important;border:0!important;background:none!important}',
  'body.a2l-b .la-list li.a2-gh span{padding:2px 14px;font:11px Mona12;color:#4a7398;background:#fff;border:1px solid #bcd5ec;border-radius:10px}',
  'body.a2l-b .la-list li.a2-gh+li{border-top:1px dashed #bcd5ec}',
  'body.a2l-b .la-list li:first-child{border-top:0!important}',
  'body.a2l-b .la-list li:not(.a2-gh) a:before{content:"♡";margin-right:8px;color:#9cc6e8;font-size:11px}',
  /* C 목차 (점선 이어짐) */
  'body.a2l-c .la-list li{border:0!important;padding:9px 6px!important;gap:8px!important}',
  'body.a2l-c .la-list li a{flex:0 1 auto!important;min-width:0;order:1}',
  'body.a2l-c .la-list li:after{content:"";order:2;flex:1 1 30px;min-width:30px;align-self:center;height:2px;background:radial-gradient(circle,#9cc6e8 .9px,transparent 1.2px) 0 50%/6px 2px repeat-x}',
  'body.a2l-c .la-list li .d{order:3}',
  'body.a2l-c .la-list li .w{display:none}',
  'body.a2l-c .la-list ul{padding:14px 0!important;border-top:1px solid #bcd5ec;border-bottom:1px solid #bcd5ec}',
  /* D 카드 (날짜 도장) */
  'body.a2l-d .la-list ul{display:flex;flex-direction:column;gap:10px}',
  'body.a2l-d .la-list li{align-items:center!important;gap:14px!important;padding:10px 14px!important;background:#fff;border:1px solid #d6e5f2!important;border-radius:0}',
  'body.a2l-d .la-list li:hover{border-color:#9cc6e8!important;background:#fbfdff}',
  'body.a2l-d .la-list li .d,body.a2l-d .la-list li .w{display:none}',
  'body.a2l-d .la-list li .a2-st{display:flex;flex:none;flex-direction:column;align-items:center;width:42px;padding:3px 0;border:1px solid #9cc6e8;font:10px/1.3 Mona12;color:#5b84a8;background:#f4f9fd}',
  'body.a2l-d .la-list li .a2-st b{font:17px/1.1 Mona12;color:#000;font-weight:normal}',
  'body.a2l-d .la-list li .a2-st.sun i{color:#e0437f}',
  'body.a2l-d .la-list li .a2-st.sat i{color:#3f9ad6}',
  'body.a2l-d .la-list li .a2-st i{font-style:normal}',
  /* ───── 글 제목 ───── */
  '.a2-tt{display:none}','.a2-head{margin:0 0 6px}',
  'body.a2t-b .la-tw .la-tb td.tt,body.a2t-c .la-tw .la-tb td.tt,body.a2t-d .la-tw .la-tb td.tt{display:none!important}',
  'body.a2t-b .a2-tt.b,body.a2t-c .a2-tt.c,body.a2t-d .a2-tt.d{display:block}',
  /* B 리본 띠 */
  '.a2-tt.b{position:relative;z-index:0;margin:0 auto 14px;width:fit-content;max-width:calc(100% - 40px);padding:8px 30px;text-align:center;font:16px/1.5 entergal,Mona12,sans-serif;color:#000;background:#eaf3fb;border:1px solid #bcd5ec}',
  '.a2-tt.b:before,.a2-tt.b:after{content:"";position:absolute;top:7px;width:18px;height:100%;background:#d9e9f6;border:1px solid #bcd5ec;z-index:-1}',
  '.a2-tt.b:before{left:-15px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,40% 50%)}',
  '.a2-tt.b:after{right:-15px;clip-path:polygon(0 0,100% 0,60% 50%,100% 100%,0 100%)}',
  /* C 큰 번호 (시리즈 · 번호 · 부제) */
  '.a2-tt.c{margin:0 0 10px;text-align:center}',
  '.a2-tt.c .s{display:block;font:11px Mona12;letter-spacing:3px;color:#5b84a8}',
  '.a2-tt.c .n{display:block;margin:2px 0;font:38px/1.1 Mona12;color:#9cc6e8;-webkit-text-stroke:0;text-shadow:2px 2px 0 #eaf3fb}',
  '.a2-tt.c .n:before,.a2-tt.c .n:after{content:"·";margin:0 10px;font-size:18px;vertical-align:middle;color:#bcd5ec}',
  '.a2-tt.c .x{display:block;font:16px/1.5 entergal,Mona12,sans-serif;color:#000}',
  /* D 날짜 도장 + 왼쪽 정렬 */
  'body.a2t-d .a2-head{display:flex;align-items:center;gap:16px;margin:0 0 4px}',
  'body.a2t-d .la-tw .la-tb tbody{justify-content:flex-start!important;padding-left:76px}',
  'body.a2t-d .la-tw .la-tb td.la-date{display:none!important}',
  'body.a2t-d .la-post .la-tb tr:nth-child(3) td:before{display:none}',
  '.a2-tt.d{font:17px/1.5 entergal,Mona12,sans-serif;color:#000;text-align:left}',
  'body.a2t-d .a2-tt.d{display:flex;align-items:center;gap:16px}',
  '.a2-tt.d .st{flex:none;display:flex;flex-direction:column;align-items:center;width:58px;padding:4px 0 5px;border:1px solid #9cc6e8;outline:3px solid #eaf3fb;background:#fff;font:11px/1.35 Mona12;color:#5b84a8}',
  '.a2-tt.d .st b{font:24px/1.1 Mona12;font-weight:normal;color:#000}',
  '.a2-tt.d .st.sun i{color:#e0437f}.a2-tt.d .st.sat i{color:#3f9ad6}.a2-tt.d .st i{font-style:normal}',
  'body.a2t-d .ar-rule{margin-top:22px!important}',
  '@media (max-width:780px){.a2-tt.c .n{font-size:32px}body.a2t-d .la-tw .la-tb tbody{padding-left:66px}.a2-tt.d .st{width:50px}.a2-tt.d{gap:12px!important}}',
  /* ───── 차양 · 줄무늬 띠 (12/22 · 보내 준 그림 옆으로 이어 붙이기) ───── */
  '.a2-awn{display:none}',
  /* 상자 안쪽 여백을 변수로 (테두리 바꿔도 차양이 끝까지 닿게) */
  'body.ky-arc .la-list,body.ky-arc .not-home>.la-post{--pt:34px;--px:40px;padding:var(--pt) var(--px) 40px!important}',
  '@media (max-width:780px){body.ky-arc .la-list,body.ky-arc .not-home>.la-post{--pt:26px;--px:18px;padding-bottom:30px!important}}',
  /* 차양 (e) · 차양 아래 줄무늬 (f) · 줄무늬 위에 차양 (g) */
  'body.a2h-e .la-list>.a2-awn,body.a2t-e .la-post>.a2-awn,body.a2h-f .la-list>.a2-awn,body.a2t-f .la-post>.a2-awn,body.a2h-g .la-list>.a2-awn,body.a2t-g .la-post>.a2-awn{display:block;margin:calc(-1 * var(--pt)) calc(-1 * var(--px)) 22px;--aw:290px;--ah:44px;--sw:200.7px;--sx:-11.6px}',
  'body.a2h-e .a2-awn,body.a2t-e .a2-awn{height:var(--ah);background:url(https://miruxoz.github.io/workshop/pattern/awning-p.png) 0 0/var(--aw) var(--ah) repeat-x}',
  'body.a2h-f .a2-awn,body.a2t-f .a2-awn{height:calc(var(--ah) + 26px);background:url(https://miruxoz.github.io/workshop/pattern/awning-p.png) 0 0/var(--aw) var(--ah) repeat-x,url(https://miruxoz.github.io/workshop/pattern/stripe-p.png) var(--sx) calc(var(--ah) - 16px)/var(--sw) 42px repeat-x}',
  'body.a2h-g .a2-awn,body.a2t-g .a2-awn{height:calc(var(--ah) + 22px);background:url(https://miruxoz.github.io/workshop/pattern/awning-p.png) 0 22px/var(--aw) var(--ah) repeat-x,url(https://miruxoz.github.io/workshop/pattern/stripe-p.png) var(--sx) 0/var(--sw) 24px repeat-x}',
  '@media (max-width:780px){body.ky-arc .a2-awn{--aw:237px!important;--ah:36px!important;--sw:164.1px!important;--sx:-9.5px!important}}',
  /* 테두리 #1 · #2 (안쪽 여백은 줄여서 상자가 너무 두꺼워지지 않게) */
  'body.a2fr-b .la-list,body.a2fr-b .not-home>.la-post{border-style:solid!important;border-width:16px!important;border-color:transparent!important;border-image:url(https://i.ibb.co/7JhsDvHP/845a1b88f45093126c643cc449063282.png) 30 / 16px / 0 round!important;--pt:20px;--px:26px}',
  'body.a2fr-c .la-list,body.a2fr-c .not-home>.la-post{border-style:solid!important;border-width:7px!important;border-color:transparent!important;border-image:url(https://raw.githubusercontent.com/okayletsgo555/img/main/%EA%B7%B8%EB%A0%88%EC%9D%B4%20%ED%94%84%EB%A0%88%EC%9E%84.png) 8 fill / 7px / 0 round!important;--pt:26px;--px:32px}',
  '@media (max-width:780px){body.a2fr-b .la-list,body.a2fr-b .not-home>.la-post{--pt:14px;--px:10px}body.a2fr-c .la-list,body.a2fr-c .not-home>.la-post{--pt:20px;--px:14px}}',
  /* 바꿔 보기 바 */
  '.mka2{position:fixed;left:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;width:min(360px,calc(100vw - 16px));box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:9px 10px;background:#fff;border:1px solid #9cc6e8;box-shadow:3px 3px 0 rgba(156,198,232,.35);font:11px Mona12;color:#000}',
  '.mka2 .r{display:flex;align-items:center;gap:4px;flex-wrap:wrap}',
  '.mka2 .r>span{width:56px;color:#5b84a8}',
  '.mka2 button{font:11px Mona12;padding:4px 8px;background:#f4f9fd;border:1px solid #bcd5ec;color:#000;cursor:pointer}',
  '.mka2 button.on{background:#cfe3f5;border-color:#5b84a8}',
  '.mka2 .x{margin-left:auto;background:#fff}',
  '.mka2.min{width:auto}.mka2.min .r:not(.top){display:none}'
  ].join('\n');
  document.head.appendChild(css);

  /* 목록: 날짜 묶음 머리 · 카드 도장 미리 만들어 두기 */
  if(isList){
    var prev='';
    $$('.la-list ul>li').forEach(function(li){
      var d=$('.d',li), t=d?d.textContent.trim():'', p=dParts(t);
      if(p){ var st=document.createElement('span'); st.className='a2-st'+(WD[p.w]?' '+WD[p.w]:''); st.innerHTML=p.m+'月<b>'+p.d+'</b><i>'+p.w+'</i>'; li.insertBefore(st,li.firstChild); }
      if(t && t!==prev){ var gh=document.createElement('li'); gh.className='a2-gh'; gh.innerHTML='<span></span>'; gh.firstChild.textContent=t; li.parentNode.insertBefore(gh,li); }
      prev=t;
    });
  }
  /* 글 제목: 리본 · 큰 번호 · 날짜 도장 미리 만들어 두기 */
  if(isPost){
    var td=$('.la-post .la-tb td.tt'), tb=td&&td.closest('table');
    if(td && tb){
      var head=document.createElement('div'); head.className='a2-head'; tb.parentNode.insertBefore(head,tb);
      var title=td.textContent.trim(), dt=$('.la-post .la-tb td.la-date'), p=dParts(dt?dt.textContent:'');
      var mk=function(cls,html){ var e=document.createElement('div'); e.className='a2-tt '+cls; e.innerHTML=html; head.appendChild(e); return e; };
      mk('b','').textContent=title;
      var m=title.match(/^(.*?)\s*(\d+)\s*[:：]\s*(.+)$/), c=mk('c','<span class="s"></span><span class="n"></span><span class="x"></span>');
      if(m){ c.querySelector('.s').textContent=m[1]; c.querySelector('.n').textContent=m[2]; c.querySelector('.x').textContent=m[3]; }
      else { c.querySelector('.s').remove(); c.querySelector('.n').remove(); c.querySelector('.x').textContent=title; }
      var d=mk('d',(p?'<span class="st'+(WD[p.w]?' '+WD[p.w]:'')+'">'+p.m+'月<b>'+p.d+'</b><i>'+p.w+'</i></span>':'')+'<span class="x"></span>');
      d.querySelector('.x').textContent=title;
    }
  }

  /* 차양 · 줄무늬 띠 조각 */
  [$('.la-list'),$('.not-home>.la-post')].forEach(function(box){ if(!box) return; var a=document.createElement('div'); a.className='a2-awn'; box.insertBefore(a,box.firstChild); });
  var hb=$('.la-list .la-hb');
  if(hb && !$('.a2-lb',hb)){ var lb=document.createElement('span'); lb.className='a2-lb';
    [].slice.call(hb.childNodes).forEach(function(n){ if(!(n.nodeType===1 && n.tagName==='SMALL')) lb.appendChild(n); }); hb.insertBefore(lb,hb.firstChild); }
  var ROWS=[];
  if(isList) ROWS.push(['h','머리글',[['a','지금'],['b','리본'],['c','폴더 탭'],['e','차양'],['f','차양+아래 줄'],['g','위 줄+차양']]],['l','목록',[['a','지금 (줄)'],['b','날짜별'],['c','목차 점선'],['d','카드 도장']]]);
  if(isPost) ROWS.push(['t','글 제목',[['a','지금'],['b','리본 띠'],['c','큰 번호'],['d','날짜 도장'],['e','차양'],['f','차양+아래 줄'],['g','위 줄+차양']]]);
  ROWS.push(['fr','테두리',[['a','지금'],['b','#1'],['c','#2']]]);
  var bar=document.createElement('div'); bar.className='mka2';
  bar.innerHTML='<div class="r top">🗂 '+(isList?'글 목록':'글 제목')+' 시안<button class="x" data-min></button></div>'+ROWS.map(function(R){
    return '<div class="r"><span>'+R[1]+'</span>'+R[2].map(function(o){ return '<button data-k="'+R[0]+'" data-v="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'; }).join('');
  document.body.appendChild(bar);
  bar.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-min')) S.min=S.min?0:1; else S[b.getAttribute('data-k')]=b.getAttribute('data-v');
    save(); apply(); });
  function apply(){
    ['l','h','t','fr'].forEach(function(k){ ['a','b','c','d','e','f','g'].forEach(function(v){ B.classList.toggle('a2'+k+'-'+v,S[k]===v); }); });
    $$('button[data-k]',bar).forEach(function(b){ b.classList.toggle('on',S[b.getAttribute('data-k')]===b.getAttribute('data-v')); });
    bar.classList.toggle('min',!!S.min); bar.querySelector('[data-min]').textContent=S.min?'펼치기':'접기';
  }
  apply();
})();
