/* =========================================================
   📓 블로그 속 블로그 (ブログ / 恭平の日記 · せいの日記) — 12/22
   · 티스토리 글에 「쿄헤이 블로그」 출력을 글자 그대로 붙여 넣으면 FC2 블로그 모양으로 바꿔요
     (날짜: / 날씨: / 기분: / 제목: / --- / 본문 / --- / 追記:)  · ~~취소선~~
   · 형식이 없는 글도 그냥 본문으로 보여요 (세이 글 등)
   · 목록(카테고리) 화면 = 블로그 TOP: 최근 글을 본문까지 불러와서 차례로 보여요
   · 블로그 이름·프로필은 kyonya-data.js 의 KY.BLOG 에서 고쳐요
   · 디자인 = kyonya-blog.css (.bb-)
   ========================================================= */
(function(){
  if(window.KyBlog) return;
  var KY=window.KY||{}, root=document.documentElement;
  var done=function(){ root.classList.remove('blog-wait'); };
  var DEF={
    kyo:{cat:'恭平の日記', title:'kyo41のブログ', desc:'', name:'恭平', prof:'', av:'恭', cnt:'000003', cate:'ひとりごと'},
    sei:{cat:'せいの日記', title:'せいの日記', desc:'', name:'せい', prof:'', av:'セ', cnt:'000001', cate:'日記'}
  };
  var CFG=KY.BLOG||{};
  var B0=function(w){ var o={}, d=DEF[w], c=CFG[w]||{}; for(var k in d) o[k]=c[k]!=null?c[k]:d[k]; return o; };
  var PARENT=CFG.parent||'ブログ';

  var p=decodeURIComponent(location.pathname), catEl=document.querySelector('.la-post .la-cat'), ct=catEl?catEl.textContent.trim():'';
  var nh=document.querySelector('.not-home');
  if(!nh){ done(); return; }
  var inCat=function(n){ return p.indexOf('/category/'+PARENT+'/'+n)>-1 || ct.indexOf(PARENT+'/'+n)===0; };
  var who=inCat(B0('sei').cat)?'sei':inCat(B0('kyo').cat)?'kyo':null;
  var isParent=!who && (p.replace(/\/+$/,'').slice(-('/category/'+PARENT).length)==='/category/'+PARENT || ct===PARENT);
  if(!who && !isParent){ done(); return; }

  /* ---------- 아이콘 (Lucide) ---------- */
  var IC={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    umb:'<path d="M22 12a10.06 10.06 1 0 0-20 0Z"/><path d="M12 12v8a2 2 0 0 0 4 0"/><path d="M12 2v1"/>',
    snow:'<path d="M2 12h20"/><path d="M12 2v20"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
    lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    smile:'<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>',
    menu:'<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'};
  var sv=function(n){ return '<svg class="bb-ic" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'; };
  var esc=function(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var YJ='日月火水木金土', WXN={sun:'晴れ',cloud:'くもり',umb:'雨',snow:'雪'};
  var plain=KY.PLAIN||function(el){ return el.innerText||el.textContent||''; };

  /* ---------- 글 읽기 ---------- */
  // 제목 앞 날짜 {04/23} · 【4/23】
  var tDate=function(t){ var m=String(t||'').match(/^\s*[【{｛]\s*\*?\s*(?:(\d{4})\D)?(\d{1,2})\D(\d{1,2})[^】}｝]*[】}｝]\s*/); return m?{d:[+(m[1]||KY.Y0||2014),+m[2],+m[3]],rest:String(t).slice(m[0].length)}:{d:null,rest:String(t||'')}; };
  function parse(txt,ttl){
    var o={date:null,wi:'',mood:'',title:'',paras:[],add:''}, part=0, head=false, buf=[];
    var lines=String(txt||'').replace(/\r/g,'').split('\n');
    head=lines.some(function(l){ return /^\s*(날짜|제목)\s*[:：]/.test(l); });
    var flush=function(){ if(buf.length){ o.paras.push(buf.join('\n')); buf=[]; } };
    lines.forEach(function(l){ var s=l.trim(), m;
      if(/^(쿄헤이|세이)?\s*블로그$/.test(s) && !o.paras.length && !buf.length) return;
      if(/^-{3,}$/.test(s)){ flush(); part++; return; }
      if(head && part===0){
        if(m=s.match(/^날짜\s*[:：]\s*(\d{4})\D+(\d{1,2})\D+(\d{1,2})/)) o.date=[+m[1],+m[2],+m[3]];
        else if(m=s.match(/^날씨\s*[:：]\s*(.*)$/)){ var w=m[1]; o.wi=/☁|흐|曇/.test(w)?'cloud':/☂|☔|비|雨/.test(w)?'umb':/❄|☃|눈|雪/.test(w)?'snow':'sun'; }
        else if(m=s.match(/^기분\s*[:：]\s*(.*)$/)) o.mood=m[1];
        else if(m=s.match(/^제목\s*[:：]\s*(.*)$/)) o.title=m[1];
        return; }
      if(m=s.match(/^(?:追記|추기|추신)\s*[:：]\s*(.*)$/)){ flush(); o.add=m[1]; return; }
      if(!s){ flush(); return; }
      buf.push(s);
    }); flush();
    var td=tDate(ttl);
    if(!o.title) o.title=td.rest.trim();
    if(!o.date) o.date=td.d;
    return o;
  }
  var inl=function(s){ return esc(s).replace(/~~([\s\S]+?)~~/g,'<s>$1</s>').replace(/\n/g,'<br>'); };
  var dLabel=function(d){ if(!d) return ''; var wd=new Date(d[0],d[1]-1,d[2]).getDay(); return d[0]+'年'+d[1]+'月'+d[2]+'日 <i>('+YJ.charAt(wd)+')</i>'; };
  var isQA=function(o){ return /백문백답|百問百答/.test(o.title); };

  /* 🎌 백문백답: Q○. 질문 / A. 답 → 꼬리표 모양 (12/24) */
  var QRE=/^Q\s*(\d+)\s*[.．:：)]\s*([\s\S]*)$/i, ARE=/^A\s*[.．:：)]\s*([\s\S]*)$/i;
  function qaHtml(o){
    var out=[], last=0, cur=null, list=[];
    var push=function(){ if(cur){ list.push(cur); cur=null; } };
    var outFlush=function(){ if(list.length){ out.push('<div class="qa-list">'+list.map(function(q){ var a=q.a.join('\n').trim(), pass=/^(패스|pass|ㅍㅅ)\b|^패스[.!…]*$/i.test(a);
      return '<div class="qa-it'+(pass?' qa-pass':'')+'"><div class="qa-q"><span class="qa-n">Q'+(q.n<10?'0':'')+q.n+'</span><span class="qa-t">'+inl(q.q)+'</span></div>'+(a?'<div class="qa-a">'+inl(a)+'</div>':'')+'</div>'; }).join('')+'</div>'); list=[]; } };
    var rest=[], txt=function(){ if(rest.length){ outFlush(); out.push('<p>'+inl(rest.join('\n'))+'</p>'); rest=[]; } };
    o.paras.forEach(function(p,pi){ p.split('\n').forEach(function(l){ var m;
        if(m=l.match(QRE)){ push(); txt(); cur={n:+m[1],q:m[2],a:[]}; last=Math.max(last,+m[1]); }
        else if(cur && (m=l.match(ARE)) && !cur.a.length) cur.a.push(m[1]);
        else if(cur && cur.a.length && !cur.br) cur.a.push(l);
        else if(cur && !cur.a.length && !cur.br) cur.q+='\n'+l;
        else { push(); rest.push(l); } });
      if(cur){ if(cur.a.length) push(); else cur.br=false; } else txt(); });
    push(); txt();
    push(); outFlush();
    if(last) out.unshift('<div class="qa-prog"><span>百問百答</span><i><b style="width:'+Math.min(100,last)+'%"></b></i><span>'+last+' / 100</span></div>');
    return out.join('');
  }

  function entryHtml(o,url,tm,B){
    return '<article class="bb-ent">'+
      (o.date?'<div class="bb-dbar">'+dLabel(o.date)+'</div>':'')+
      '<h3 class="bb-et">'+(url?'<a href="'+esc(url)+'">'+esc(o.title)+'</a>':esc(o.title))+'</h3>'+
      ((o.wi||o.mood)?'<div class="bb-meta">'+(o.wi?'<span class="wx">'+sv(o.wi)+'<b>'+WXN[o.wi]+'</b></span>':'')+(o.mood?'<span>'+sv('smile')+'今の気分：'+esc(o.mood)+'</span>':'')+'</div>':'')+
      '<div class="bb-body">'+(isQA(o)?qaHtml(o):o.paras.map(function(x){ return '<p>'+inl(x)+'</p>'; }).join(''))+'</div>'+
      (o.add?'<div class="bb-add"><b>追記</b>'+inl(o.add)+'</div>':'')+
      '<div class="bb-ef">'+(tm?'<span>'+esc(tm)+'</span>':'')+'<span>カテゴリ：<a href="'+esc(catUrl(B))+'">'+esc(isQA(o)?'百問百答':B.cate)+'</a></span><span>'+sv('lock')+' 自分だけ</span><a href="'+(url?esc(url)+'#comment':'#comment')+'">コメント(0)</a><span class="bb-tb">トラックバック(0)</span></div>'+
    '</article>';
  }
  var catUrl=function(B){ return '/category/'+encodeURIComponent(PARENT)+'/'+encodeURIComponent(B.cat); };

  function cal(y,m,days){
    var f=new Date(y,m-1,1).getDay(), n=new Date(y,m,0).getDate(), h='<table class="bb-cal"><caption>'+y+'年 '+m+'月</caption><tr>'+YJ.split('').map(function(c){ return '<th>'+c+'</th>'; }).join('')+'</tr><tr>';
    for(var i=0;i<f;i++) h+='<td></td>';
    for(var d=1;d<=n;d++){ var u=days[d]; h+='<td'+(u?' class="has"><a href="'+esc(u)+'">'+d+'</a>':'>'+d)+'</td>'; if((f+d)%7===0&&d<n) h+='</tr><tr>'; }
    return h+'</tr></table>';
  }

  function frame(B,main,ents){
    // ents: [{o,url}] — 옆 칸 달력·최근 글용
    var last=ents.filter(function(e){ return e.o.date; })[0], days={};
    if(last) ents.forEach(function(e){ var d=e.o.date; if(d && d[0]===last.o.date[0] && d[1]===last.o.date[1]) days[d[2]]=e.url||'#'; });
    var qa=ents.filter(function(e){ return isQA(e.o); }).length;
    var wrap=document.createElement('div');
    wrap.className='bb bb-'+who;
    wrap.innerHTML='<div class="bb-fc"><b>ブログ</b>新着記事 | ブログランキング<span><a href="'+esc(catUrl(B))+'">管理画面</a><a href="/">ログアウト</a></span></div>'+
      '<div class="bb-hd"><span class="bb-lock">'+sv('lock')+'非公開</span><h2><a href="'+esc(catUrl(B))+'">'+esc(B.title)+'</a></h2>'+(B.desc?'<p>'+esc(B.desc)+'</p>':'')+'</div>'+
      '<div class="bb-nav"><a class="'+(listMode?'on':'')+'" href="'+esc(catUrl(B))+'">TOP</a><a href="#" data-prof>プロフィール</a><a class="'+(listMode?'':'on')+'" href="'+esc(catUrl(B))+'">アーカイブ</a><button class="bb-hm" title="メニュー" aria-label="メニュー">'+sv('menu')+'</button></div><div class="bb-mbg"></div>'+
      '<div class="bb-wrap"><div class="bb-main">'+main+'</div><aside class="bb-side"><div class="bb-sx">MENU<button title="닫기" aria-label="닫기">'+sv('x')+'</button></div>'+
        '<div class="bb-box" id="bb-prof"><h4>プロフィール</h4><div class="bb-prof"><span class="bb-pav">'+(/^https?:/.test(B.av)?'<img src="'+esc(B.av)+'" alt="">':esc(B.av))+'</span><span>'+esc(B.name)+'<br>'+(B.prof?esc(B.prof).replace(/\n/g,'<br>'):'<span class="bb-pt">プロフィールを入力してください</span>')+'</span></div></div>'+
        (last?'<div class="bb-box"><h4>カレンダー</h4>'+cal(last.o.date[0],last.o.date[1],days)+'</div>':'')+
        (ents.length?'<div class="bb-box"><h4>最近の記事</h4><ul>'+ents.slice(0,8).map(function(e){ return '<li><a href="'+esc(e.url||'#')+'">'+esc(e.o.title)+'</a>'+(e.o.date?'<small>'+e.o.date[1]+'/'+e.o.date[2]+'</small>':'')+'</li>'; }).join('')+'</ul></div>':'')+
        '<div class="bb-box"><h4>カテゴリ</h4><ul><li><a href="'+esc(catUrl(B))+'">'+esc(B.cate)+'</a></li><li><a href="'+esc(catUrl(B))+'">百問百答</a>'+(qa?'<small>('+qa+')</small>':'')+'</li><li><a href="'+esc(catUrl(B))+'">未分類</a><small>(0)</small></li></ul></div>'+
        '<div class="bb-box bb-cnt"><h4>アクセス</h4>今まで来た人<br><b>'+esc(B.cnt)+'</b></div>'+
        '<form class="bb-box bb-srch-f" action="/search"><h4>検索フォーム</h4><div class="bb-srch"><input name="q" aria-label="検索"><button>検索</button></div></form>'+
      '</aside></div><div class="bb-ft">Copyright © '+esc(B.title)+' All Rights Reserved.</div>';
    wrap.addEventListener('click',function(e){
      if(e.target.closest('.bb-hm')){ wrap.classList.add('open'); return; }
      if(e.target.closest('.bb-sx button')||e.target.closest('.bb-mbg')){ wrap.classList.remove('open'); return; }
      if(e.target.closest('[data-prof]')){ e.preventDefault(); if(matchMedia('(max-width:700px)').matches) wrap.classList.add('open'); else { var pf=wrap.querySelector('#bb-prof'); pf.scrollIntoView({behavior:'smooth',block:'center'}); pf.classList.add('hit'); setTimeout(function(){ pf.classList.remove('hit'); },1200); } }
    });
    var sf=wrap.querySelector('.bb-srch-f'); sf.onsubmit=function(e){ e.preventDefault(); var q=sf.q.value.trim(); if(q) location.href='/search/'+encodeURIComponent(q); };
    return wrap;
  }

  /* ---------- 부모 「ブログ」: 두 블로그 고르기 ---------- */
  var listMode=!!document.querySelector('.la-list');
  if(isParent){
    var ks=B0('kyo'), ss=B0('sei');
    var pick=document.createElement('div'); pick.className='bb-pick';
    pick.innerHTML=[['kyo',ks],['sei',ss]].map(function(x){ return '<a class="bb-pk bb-'+x[0]+'" href="'+esc(catUrl(x[1]))+'"><span class="bb-pav">'+esc(x[1].av)+'</span><b>'+esc(x[1].title)+'</b><small>'+sv('lock')+'非公開</small></a>'; }).join('');
    var ll=document.querySelector('.la-list'); if(ll){ ll.parentNode.insertBefore(pick,ll); ll.classList.add('bb-hide'); }
    else nh.insertBefore(pick,nh.firstChild);
    document.body.classList.add('ky-blog'); window.KyBlog={}; done(); return;
  }

  var B=B0(who);
  // 📺 401채널처럼 화면 전체를 블로그로 (원래 사이트는 숨겨요 · 「ログアウト」 = 쿄냐통신 홈)
  var SCR=document.createElement('div'); SCR.id='bbScreen';
  var mount=function(w){ SCR.innerHTML=''; SCR.appendChild(w); if(!SCR.parentNode){ document.body.appendChild(SCR); document.body.classList.add('bb-mode'); scrollTo(0,0); } };
  document.body.classList.add('ky-blog','ky-blog-'+who);
  window.KyBlog={ parse:parse };

  /* ---------- 글 한 편 ---------- */
  var post=document.querySelector('.not-home>.la-post');
  if(post && !listMode){
    var body=post.querySelector('.la-body'), tt=post.querySelector('.tt'), dt=post.querySelector('.la-date');
    if(!body){ done(); return; }
    var o=parse(plain(body), tt?tt.textContent:'');
    var tm=dt?(dt.textContent.match(/\d{1,2}:\d{2}/)||[''])[0]:'';
    var nav=post.querySelector('.la-nav'), pv=nav&&nav.querySelector('.p a'), nx=nav&&nav.querySelector('.n a');
    var pn='<div class="bb-pn">'+(pv?'<a href="'+esc(pv.getAttribute('href'))+'">« 前の記事</a>':'<span></span>')+'<a href="'+esc(catUrl(B))+'">TOP</a>'+(nx?'<a href="'+esc(nx.getAttribute('href'))+'">次の記事 »</a>':'<span></span>')+'</div>';
    var w=frame(B,entryHtml(o,'',tm,B)+pn,[{o:o,url:location.pathname}]);
    mount(w);
    // 최근 글은 목록에서 따로 불러와서 채워요
    fetch(catUrl(B),{credentials:'same-origin'}).then(function(r){ return r.text(); }).then(function(h){
      var d=new DOMParser().parseFromString(h,'text/html'), items=[].map.call(d.querySelectorAll('.la-list ul>li>a'),function(a){ var t=tDate(a.textContent); return {o:{title:t.rest.trim(),date:t.d},url:a.getAttribute('href')}; });
      if(!items.length) return;
      var nw=frame(B,w.querySelector('.bb-main').innerHTML,items.some(function(x){ return x.url===location.pathname; })?items:[{o:o,url:location.pathname}].concat(items));
      w.parentNode.replaceChild(nw,w); w=nw;
    }).catch(function(){});
    done(); return;
  }

  /* ---------- 목록 = 블로그 TOP (최근 글 5개를 본문까지) ---------- */
  var list=document.querySelector('.la-list');
  if(!list){ done(); return; }
  var links=[].map.call(list.querySelectorAll('ul>li'),function(li){ var a=li.querySelector('a'), t=tDate(a?a.textContent:''); return a?{url:a.getAttribute('href'),title:t.rest.trim(),date:t.d,lock:li.classList.contains('lock')}:null; }).filter(Boolean);
  var pg=document.querySelector('.not-home>.paging')||list.querySelector('.paging');
  var ents=links.map(function(x){ return {o:{title:x.title,date:x.date},url:x.url}; });
  var w=frame(B,'<div class="bb-load">読み込み中…</div>',ents);
  mount(w);
  done();
  if(!links.length){ w.querySelector('.bb-main').innerHTML='<div class="bb-load">まだ記事がありません。</div>'; return; }
  var show=links.slice(0,5);
  Promise.all(show.map(function(x){
    if(x.lock) return Promise.resolve({o:{title:x.title,date:x.date,paras:['（この記事はパスワードで保護されています）'],add:''},url:x.url});
    return fetch(x.url,{credentials:'same-origin'}).then(function(r){ return r.text(); }).then(function(h){
      var d=new DOMParser().parseFromString(h,'text/html'), b=d.querySelector('.la-post .la-body'), dt=d.querySelector('.la-post .la-date');
      var o=parse(b?plain(b):'', d.querySelector('.la-post .tt')?d.querySelector('.la-post .tt').textContent:x.title);
      if(!o.date) o.date=x.date; return {o:o,url:x.url,tm:dt?(dt.textContent.match(/\d{1,2}:\d{2}/)||[''])[0]:''};
    }).catch(function(){ return {o:{title:x.title,date:x.date,paras:[],add:''},url:x.url}; });
  })).then(function(rs){
    var pgh=pg?'<div class="bb-pg">'+pg.innerHTML+'</div>':'';
    var nw=frame(B,rs.map(function(r){ return entryHtml(r.o,r.url,r.tm,B); }).join('')+pgh,rs.map(function(r){ return {o:r.o,url:r.url}; }).concat(ents.slice(rs.length)));
    w.parentNode.replaceChild(nw,w);
  });
})();
