/* =========================================================
   쿄냐통신 시안 — 🗂 아카이브 꽉 채우기 + 📁 폴더 목록 (01/01)
   주소 뒤에 ?mock=arcfull 을 붙인 아카이브 화면에서만 보여요 (다른 사람 화면은 그대로)
     예) https://anonekyohei.tistory.com/category/アーカイブ?mock=arcfull
   아래 바에서 「박스 / 폰만 꽉 / 폰·PC 꽉」 과 「폴더 목록 켜기」 를 바꿔 볼 수 있어요
   ========================================================= */
(function(){
  var B=document.body; if(!B.classList.contains('ky-arc')) return;
  var $=function(s,r){ return (r||document).querySelector(s); };
  var esc=function(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var ARC='アーカイブ';
  var ICON='https://64.media.tumblr.com/44e3c9fa434d48587a0423b5adec5121/e1a8b35a1827afd1-7d/s75x75_c1/0f3493b005ffe80015a7e8784ce33ef754536cd7.gifv';
  // 하위 카테고리 (시안용 · 진짜는 kyonya-data.js 에 한 줄씩)
  var SUBS=(window.KY&&KY.ARC_SUB)||['LOVE♥SAFE! ~野良猫お嬢様は攻略対象外です!~'];
  var K='mk.arcfull', st={}; try{ st=JSON.parse(localStorage.getItem(K))||{}; }catch(e){}
  st.w=st.w||'all'; if(st.f==null) st.f=1;

  var css=document.createElement('style');
  css.textContent=[
  '.mk-bar{position:fixed;left:8px;right:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;display:flex;flex-direction:column;gap:6px;padding:9px 10px;background:#fff;border:1px solid #c9c9c9;font:11px Mona12;color:#000;box-shadow:0 2px 10px rgba(0,0,0,.08);max-width:520px;margin:0 auto}',
  '.mk-bar .r{display:flex;align-items:center;gap:5px;flex-wrap:wrap}',
  '.mk-bar .r>span{width:46px;color:#8e8e8e}',
  '.mk-bar button{font:11px Mona12;padding:5px 9px;background:#fff;border:1px solid #bcd5ec;color:#000;cursor:pointer}',
  '.mk-bar button.on{background:#ddecf8;border-color:#5b84a8}',
  '.mk-bar .x{margin-left:auto}',
  '.mk-bar.min .r:not(.t){display:none}',
  'body.mk-on .page{padding-bottom:140px}',
  /* 꽉 채우기 — 상자 테두리 없애고 .page 양끝까지 · 아래는 푸터까지 */
  'body.mkf .cols{margin-top:0}',
  'body.mkf .not-home{max-width:none!important;margin:0!important}',
  'body.mkf .la-list,body.mkf .not-home>.la-post{border:0!important;border-radius:0!important;box-sizing:border-box}',
  /* PC: 바탕은 꽉 · 글 칸은 가운데 760px */
  'body.mkf .la-list,body.mkf .not-home>.la-post{display:flex;flex-direction:column}',
  'body.mkf .la-list>.ar-btm,body.mkf .not-home>.la-post>.ar-btm{margin-top:auto!important}',
  'body.mkf .la-list>.mkf-wrap{margin-bottom:28px}',
  '@media (min-width:781px){body.mkf.mkpc .la-list>:not(.ar-awn):not(.ar-btm):not(.la-hb),body.mkf.mkpc .not-home>.la-post>:not(.ar-awn):not(.ar-btm){width:100%;max-width:680px;margin-left:auto;margin-right:auto;box-sizing:border-box}}',
  'body.mkf .la-list>.la-hb{align-self:center}',
  /* 📁 폴더 목록 (시안 mock-arc-folders.html A · 회색 실선) */
  '.mkf-list{margin:0;border-top:1px solid #c9c9c9}',
  '.mkf-it{display:flex;align-items:center;gap:12px;padding:14px 8px;border-bottom:1px solid #c9c9c9;color:#000!important;text-decoration:none!important;transition:background .15s}',
  '.mkf-it:hover{background:rgba(255,255,255,.8)}',
  '.mkf-it img{flex:none;height:18px;width:auto;margin:0}',
  '.mkf-it b{flex:1;min-width:0;font:normal 14px/1.5 entergal,Mona12,sans-serif}',
  '.mkf-it:hover b{color:var(--hot,#e0609b)}',
  '.mkf-it i{flex:none;font:normal 10.5px Mona12;color:var(--ar-blue,#5b84a8)}',
  '.mkf-all{display:block;width:max-content;margin:26px auto 0;padding:7px 18px;border:1px solid var(--ar-line,#bcd5ec);border-radius:99px;background:#fff;color:var(--ar-deep,#4a7398)!important;font:12px Mona12;text-decoration:none!important}',
  '.mkf-all:hover{color:var(--hot,#e0609b)!important}'
  ].join('\n');
  document.head.appendChild(css);

  var boxes=function(){ return [].slice.call(document.querySelectorAll('.la-list, .not-home>.la-post')); };
  var page=$('.page'), foot=$('footer.ft, .ft');
  function fit(){
    boxes().forEach(function(b){ b.style.marginLeft=b.style.marginRight=b.style.minHeight=b.style.marginBottom=''; });
    var full=st.w==='all' || (st.w==='mob' && window.innerWidth<=780);
    B.classList.toggle('mkf', full); B.classList.toggle('mkpc', st.w==='all');
    if(!full) return;
    boxes().forEach(function(b){
      if(!page) return;
      var pr=page.getBoundingClientRect(), br=b.getBoundingClientRect();
      var L=pr.left+page.clientLeft, R=pr.left+page.clientLeft+page.clientWidth;
      b.style.marginLeft=-(br.left-L)+'px'; b.style.marginRight=-(R-br.right)+'px';
    });
    // 아래는 푸터 바로 위까지 (글이 적어도 빈칸 없이)
    var last=boxes().pop(); if(!last) return;
    // 상자 뒤에 보이는 게 더 있으면(댓글·다른 칸) 늘이지 않아요 — 겹치지 않게
    for(var n=last; n && n!==page; n=n.parentElement){ for(var x=n.nextElementSibling; x; x=x.nextElementSibling){
      if(x===foot || x.classList.contains('mk-bar') || x.tagName==='SCRIPT' || x.tagName==='STYLE') continue;
      if(x.offsetHeight>0 && getComputedStyle(x).display!=='none') return; } }
    var fh=foot?foot.offsetHeight:0, top=last.getBoundingClientRect().top+window.scrollY;
    last.style.minHeight=Math.max(0, window.innerHeight-top-fh)+'px';
    if(foot){ var mb=0; for(var k=0;k<3;k++){ var gap=foot.getBoundingClientRect().top-last.getBoundingClientRect().bottom; if(Math.abs(gap)<1) break; mb-=gap; last.style.marginBottom=mb+'px'; } }
  }
  function apply(){
    folders();
    setTimeout(fit,30);
    [].forEach.call(bar.querySelectorAll('button[data-k]'),function(b){ b.classList.toggle('on', String(st[b.dataset.k])===b.dataset.v); });
    try{ localStorage.setItem(K,JSON.stringify(st)); }catch(e){}
  }

  /* 📁 아카이브 맨 위(하위 카테고리 아닌 곳 · 전체 보기 아닐 때)만 폴더 목록 */
  var p=decodeURIComponent(location.pathname).replace(/\/+$/,''), isTop=p==='/category/'+ARC && !/[?&]all=1/.test(location.search) && !/[?&]page=([2-9]|\d\d)/.test(location.search);
  var list=$('.la-list'), orig=null, fl=null;
  function folders(){
    if(!isTop || !list) return;
    if(!orig){ orig=[].slice.call(list.children).filter(function(n){ return !n.classList.contains('ar-awn') && !n.classList.contains('ar-btm') && !n.classList.contains('la-hb'); }); }
    if(st.f){
      orig.forEach(function(n){ n.style.display='none'; });
      if(!fl){
        fl=document.createElement('div'); fl.className='mkf-wrap';
        var all=location.pathname+'?all=1'+(location.search.indexOf('mock=')>-1?'&mock=arcfull':'');
        fl.innerHTML='<div class="mkf-list">'+SUBS.map(function(n,i){
          return '<a class="mkf-it" href="/category/'+encodeURIComponent(ARC)+'/'+encodeURIComponent(n)+'?mock=arcfull"><img class="text-emoji" src="'+ICON+'" alt=""><b>'+esc(n)+'</b><i data-i="'+i+'">…</i></a>'; }).join('')+
          '</div><a class="mkf-all" href="'+esc(all)+'">☆ 전체 글 보기</a>';
        var btm=list.querySelector('.ar-btm'); list.insertBefore(fl, btm||null);
        SUBS.forEach(function(n,i){   // 글 수 = 그 카테고리 목록 머리글의 (숫자)
          fetch('/category/'+encodeURIComponent(ARC)+'/'+encodeURIComponent(n),{credentials:'same-origin'}).then(function(r){ return r.text(); }).then(function(h){
            var d=document.createElement('div'); d.innerHTML=h.replace(/<script[\s\S]*?<\/script>/gi,''); var hb=d.querySelector('.la-list .la-hb'), m=hb&&hb.textContent.match(/\((\d+)\)/);
            var el=fl.querySelector('[data-i="'+i+'"]'); if(el) el.textContent=m?m[1]:'';
          }).catch(function(){}); });
      }
      fl.style.display='';
    } else { orig.forEach(function(n){ n.style.display=''; }); if(fl) fl.style.display='none'; }
  }

  var bar=document.createElement('div'); bar.className='mk-bar';
  bar.innerHTML='<div class="r t"><span>🧪 시안</span><b style="font-weight:normal">아카이브 꽉 채우기</b><button class="x" data-x="min">접기</button></div>'+
    '<div class="r"><span>박스</span><button data-k="w" data-v="box">지금처럼 박스</button><button data-k="w" data-v="mob">폰만 꽉</button><button data-k="w" data-v="all">폰·PC 꽉</button></div>'+
    (isTop?'<div class="r"><span>폴더</span><button data-k="f" data-v="1">폴더 목록</button><button data-k="f" data-v="0">지금 목록</button></div>':'');
  document.body.appendChild(bar); B.classList.add('mk-on');
  bar.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    if(b.dataset.x){ bar.classList.toggle('min'); b.textContent=bar.classList.contains('min')?'펴기':'접기'; return; }
    st[b.dataset.k]=b.dataset.k==='f'?+b.dataset.v:b.dataset.v; apply(); });
  window.addEventListener('resize',function(){ clearTimeout(fit.t); fit.t=setTimeout(fit,120); });
  window.addEventListener('load',function(){ setTimeout(fit,200); });
  apply();
})();
