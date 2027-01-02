/* =========================================================
   🎮 게임 화면 상태창 — 글 속 원본 상태창 글자를 찾아서 게임 화면으로 바꿔요
   ---------------------------------------------------------
   tools/build-status-skin.py 가 mock-status-game.html(시안)에서 만들어요 → 이 파일 직접 고치지 말기
   글에는 원본 로그를 그대로 올리면 돼요:
     [ T463 | 2014.02.17(월) | 08:05 | ☀️ | 장소 | ♀️ | 🔵 ]   ← 이 줄부터
     📖 시점: … | 🏃 일정: …  /  💗 호감도: …
     이름 | 감정 | 감정 | 행동
     🚩 미션  /  📢 비밀이야  /  🗣️ 한마디  /  ![이름::감정](주소)
     💌 INTERVIEW  Q. …  A. …  (번역)                     ← 여기까지가 상태창
   설정: kyonya-data.js 의 KY.SG (기본 사진 · 장소별 배경)
   ========================================================= */
(function(){
  if(window.KySg) return; window.KySg=1;
  var KY=window.KY||{}, CFG=KY.SG||{};
  var FIX='sg s7 t5 a4 l6 p6 q1 w3 b3 sky i2 h1 tg nt k1 r45';

  function build(lines, host){

  var E=function(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  /* 📄 읽기 */
  var raw=lines.map(function(l){ return l.trim(); }).filter(function(l){ return l && !/^```/.test(l); });
  var D={hd:[],kv:{},ppl:[],img:{},iv:null};
  raw.forEach(function(l,i){
    var m;
    if(/^\[.*\]$/.test(l)&&!D.hd.length){ D.hd=l.slice(1,-1).split('|').map(function(x){ return x.trim(); }); return; }
    if((m=l.match(/^!\[(.+?)::(.+?)\]\((.+?)\)$/))){ D.img[m[1].trim()]=m[3]; return; }
    if(/^💌/.test(l)){ D.iv={q:'',a:[]}; return; }
    if(D.iv){ if(/^Q\./.test(l)) D.iv.q=l.replace(/^Q\.\s*/,''); else D.iv.a.push(l.replace(/^A\.\s*/,'')); return; }
    if(/^(📖|💗)/.test(l)){ l.split(/\s*\|\s*/).forEach(function(p){ var k=p.match(/^(\S+)\s*(.+?)\s*[:：]\s*(.*)$/); if(k) D.kv[k[2]]={ic:k[1],v:k[3]}; }); return; }
    if(/^🚩/.test(l)){ D.flag=l.replace(/^🚩\s*/,''); return; }
    if(/^📢/.test(l)){ D.nar=l.replace(/^📢\s*/,''); return; }
    if(/^🗣️?/.test(l)){ D.npc=l.replace(/^🗣️?\s*/,''); return; }
    var c=l.split(/\s*\|\s*/); if(c.length>=4) D.ppl.push({n:c[0],f:c[1],e:c[2],a:c.slice(3).join(' ')});
  });
  Object.keys(CFG.face||{}).forEach(function(n){ D.img[n]=CFG.face[n]; });   // 기본 사진 (kyonya-data.js 의 KY.SG.face)
  var H=D.hd, pov=(D.kv['시점']||{}).v||(D.ppl[0]||{}).n, aff=(D.kv['호감도']||{}).v||'', affIc=(aff.match(/^\S+/)||[''])[0], affNm=aff.replace(/^\S+\s*/,'');
  var BG='', PL=H[4]||''; (CFG.bg||[]).some(function(x){   // 장소 → 배경 ('글자|글자' 중 하나라도 들어 있으면 · 주소가 여러 개면 장소 이름으로 하나 고르기)
    if(x[0]!=='*' && !String(x[0]).split('|').some(function(w){ return w && PL.indexOf(w)>-1; })) return false;
    var u=[].concat(x[1]), h=0; for(var q=0;q<PL.length;q++) h=(h*31+PL.charCodeAt(q))>>>0; BG=u[h%u.length]; return true; });
  var adult=H[6]&&!/🔵/.test(H[6]);
  /* 아이콘 (Lucide 선 모양) */
  var IC={
    nar:'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    npc:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    ppl:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    heart:'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>'};
  var sv=function(k,vb){ return '<svg viewBox="0 0 24 24">'+IC[k]+'</svg>'; };
  var face=function(n){ return D.img[n]?'<img src="'+E(D.img[n])+'" alt="" onerror="this.remove()">':''; };
  var P=function(n){ return D.ppl.filter(function(p){ return p.n===n; })[0]||{n:n,f:'',e:'',a:''}; };
  var bub=function(p){ return '<div class="who"><b>'+E(p.n)+'</b><span>'+E(p.f)+'</span><span>'+E(p.e)+'</span></div>'+E(p.a); };
  var others=D.ppl.filter(function(p){ return p.n!==pov; });
  var LAD=[['😒','경계'],['🤔','흥미'],['🤝','인정'],['🫣','동요'],['🫠','부정'],['💓','자각'],['💗','진심']], LV=-1;   // 호감도 단계 (기밀문서 사다리랑 같아요 · 이모지로 찾기)
  LAD.forEach(function(x,i){ if(affIc&&x[0]===affIc) LV=i; });
  var TAGS=['일정','타겟'].filter(function(k){ return D.kv[k]&&D.kv[k].v&&D.kv[k].v!=='-'; }).map(function(k){ return D.kv[k].ic+' '+D.kv[k].v; });   // 타겟이 '-' 이면 안 보여요
  var dm=(H[1]||'').match(/(\d+)\.(\d+)\.(\d+)\s*\((.)\)/)||[], DT={m:+dm[2]||'',d:+dm[3]||'',w:{'월':'月','화':'火','수':'水','목':'木','금':'金','토':'土','일':'日'}[dm[4]]||''};
  var EM=function(t){ return E(t).replace(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu,function(m){ return '<span class="emj">'+m+'</span>'; }); };   // 기본 이모지로 보이게 감싸기
  var sg=host;
  var SIDE=[['flag','미션',D.flag],['nar','비밀이야',D.nar]].filter(function(b){ return b[2]; });
  var BTN=[['ppl','사람들',D.ppl.length],['npc','한마디',D.npc],['mail','인터뷰',D.iv]].filter(function(b){ return b[2]; });
  sg.innerHTML=
    '<div class="sg-bg'+(BG?'':' nop')+'" '+(BG?'style="background-image:url('+E(BG)+')"':'')+'></div><div class="sg-dt"></div><div class="sg-db"></div>'+
    '<div class="sg-hud"><div class="r1"><span class="lv" data-pop="ppl">'+E(affIc)+'<b>'+E(affNm)+'</b></span><i class="sep"></i><span class="t">'+E(H[0]||'')+'</span><span class="d">'+E((H[1]||'')+' '+(H[2]||''))+'</span><span class="ic"><span>'+E((H[3]||'').replace(/\uFE0F/g,''))+'</span></span></div>'+
      '<div class="r2">'+sv('pin')+'<span class="pl">'+E(H[4]||'')+'</span><span class="gs">'+E(TAGS.join('  '))+'</span></div></div>'+
    '<div class="sg-plc"><span class="p">'+sv('pin')+E(H[4]||'')+'</span>'+TAGS.map(function(t){ return '<span class="g">'+E(t)+'</span>'; }).join('')+'</div>'+
    '<div class="sg-aff" data-pop="ppl">'+sv('heart')+'<span class="lb">💗 호감도</span><span class="e">'+E(affIc)+'</span><span class="n">'+E(affNm)+'</span>'+(LV>=0?'<span class="k">'+(LV+1)+'/'+LAD.length+'</span><span class="h">'+LAD.map(function(x,i){ return '<i class="'+(i<=LV?'on':'')+'" title="'+x[1]+'"></i>'; }).join('')+'</span>':'')+'</div>'+
    '<div class="sg-txt"><div class="p">'+sv('pin')+E(H[4]||'')+'</div>'+(TAGS.length?'<div class="s">'+E(TAGS.join('  '))+'</div>':'')+'<div class="af">💗 '+E(aff)+'</div></div>'+
    '<div class="sg-nmc sg-card"><div class="p">'+sv('pin')+E(H[4]||'')+'</div><div class="s">'+E(TAGS.join(' · '))+'</div></div>'+
    '<div class="sg-cal sg-card"><div class="cb"><div class="m">'+E(DT.m)+'月</div><div class="dd">'+E(DT.d)+'</div><div class="w">'+E(DT.w)+' · '+E(H[3]||'')+'</div></div>'+
      '<div class="in"><div class="t">'+E(H[0]||'')+' · '+E(H[2]||'')+'<b data-pop="ppl">'+E(aff)+'</b></div><div>📍 '+E(H[4]||'')+'</div><div class="s">'+E(TAGS.join(' · '))+'</div></div></div>'+
    '<div class="sg-pov">'+(face(pov)||'<span class="no">'+E(pov.charAt(0))+'</span>')+'<span class="em">'+E(P(pov).f)+' '+E(P(pov).e)+'</span><span class="nm">📖 '+E(pov)+'</span></div>'+
    '<div class="sg-side">'+SIDE.map(function(b){ return '<button data-pop="'+b[0]+'">'+sv(b[0])+b[1]+'</button>'; }).join('')+'</div>'+
    '<div class="sg-bb" data-pov="📖 '+E(pov)+'">'+BTN.map(function(b){ return '<button data-pop="'+b[0]+'"><i>'+sv(b[0])+'</i>'+b[1]+(b[0]==='mail'?'<em>!</em>':'')+'</button>'; }).join('')+'</div>'+
    (D.flag?'<div class="sg-msn sg-card"><div class="k">'+sv('flag')+'<span>MISSION</span></div>'+E(D.flag)+'</div>':'')+
    '<div class="sg-who">'+others.map(function(p){ return '<span><i>'+(face(p.n)||E(p.n.charAt(0)))+'</i><b>'+E(p.n)+'</b>'+E(p.f)+' '+E(p.e)+'</span>'; }).join('')+'</div>'+
    (D.nar?'<div class="sg-nar sg-card"><div class="k">'+sv('nar')+'<span>비밀이야 ♪</span></div>'+E(D.nar)+'</div>':'')+
    '<img class="sg-cat c1" src="https://64.media.tumblr.com/tumblr_lkqyv3y43J1qi6qow.gif" alt=""><img class="sg-cat c2" src="https://64.media.tumblr.com/tumblr_lkqyv3y43J1qi6qow.gif" alt=""><img class="sg-cat c3" src="https://64.media.tumblr.com/tumblr_lkqyv3y43J1qi6qow.gif" alt=""><img class="sg-cat c4" src="https://64.media.tumblr.com/tumblr_lkqyv3y43J1qi6qow.gif" alt="">'+
    '<div class="sg-rb">'+BTN.map(function(b){ return '<button data-pop="'+b[0]+'" title="'+b[1]+'" aria-label="'+b[1]+'"><i>'+sv(b[0])+'</i><span class="lbl">'+b[1]+'</span>'+(b[0]==='mail'?'<em>!</em>':'')+'</button>'; }).join('')+'</div>'+
    '<div class="sg-bi"><div class="v1"><div class="s">📖 '+E(pov)+'</div><div class="p">📍 '+E(H[4]||'')+'</div>'+(TAGS.length?'<div class="s">'+E(TAGS.join('  '))+'</div>':'')+'<div class="s">💗 호감도 '+E(aff)+'</div></div>'+
      '<div class="v2"><div class="sgh"><b>'+E(pov)+'</b><span class="af"><span class="e">'+E(affIc)+' '+E(affNm)+'</span>'+(LV>=0?'<span class="h">'+LAD.map(function(x,i){ return '<i class="'+(i<=LV?'on':'')+'"></i>'; }).join('')+'</span>':'')+'</span></div>'+
      '<div class="ln">📍 '+E(H[4]||'')+'</div>'+(TAGS.length?'<div class="ln">'+E(TAGS.join('  '))+'</div>':'')+'</div></div>'+
    '<div class="sg-vn"><div class="tb">'+(D.flag?'<button data-vt="flag" class="on">🚩 MISSION</button>':'')+(D.nar?'<button data-vt="nar"'+(D.flag?'':' class="on"')+'>🤫 비밀이야 ♪</button>':'')+'</div><div class="vb">'+E(D.flag||D.nar||'')+'</div><i class="nx">▼</i></div>'+
    '<div class="sg-note"><span class="nmp"></span><div class="ph"><b></b></div><div class="pb"></div></div>';
  var POP={
    flag:['🚩 MISSION',E(D.flag||'')],
    nar:['🤫 비밀이야 ♪',E(D.nar||'')],
    npc:['🗣️ 한마디',E((D.npc||'').replace(/^[^「『]*(?=[「『])/,'')),(((D.npc||'').match(/^([^「『]+)[「『]/)||[])[1]||'').trim()],   // [제목, 내용, 말하는 사람 = 알약]
    ppl:['👥 지금 여기 있는 사람 · 💗 '+E(aff),D.ppl.map(function(p){ return '<div class="row"><b>'+E(p.n)+'</b><span>'+'<em class="pl">'+EM(p.f)+'</em><em class="pl">'+EM(p.e)+'</em>'+'<br><small>'+E(p.a)+'</small></span></div>'; }).join('')],
    mail:['💌 INTERVIEW',D.iv?'<div class="q">Q. '+E(D.iv.q)+'</div>'+D.iv.a.map(function(a){ return /^\(.*\)$/.test(a)?'<div class="ko">'+E(a)+'</div>':'<div class="ja">'+E(a)+'</div>'; }).join(''):'']};
  var note=sg.querySelector('.sg-note'), cur='', MT=112;
  function open(k){ if(k===cur){ note.classList.remove('on'); cur=''; sg.querySelectorAll('.sg-bb button,.sg-side button,.sg-rb button').forEach(function(x){ x.classList.remove('on'); }); return; }
    var p=POP[k]; if(!p) return; cur=k; note.querySelector('.ph b').innerHTML=p[0]; note.querySelector('.pb').innerHTML=p[1]; note.querySelector('.pb').scrollTop=0;
    var nmp=note.querySelector('.nmp'); nmp.textContent=p[2]||''; note.classList.toggle('hn',!!p[2]);
    note.classList.remove('on'); void note.offsetWidth; note.classList.add('on');
    var bt=[].filter.call(sg.querySelectorAll('.sg-bb [data-pop="'+k+'"],.sg-side [data-pop="'+k+'"],.sg-rb [data-pop="'+k+'"]'),function(x){ return x.offsetParent; })[0]; sg.querySelectorAll('.sg-bb button,.sg-side button,.sg-rb button').forEach(function(x){ x.classList.toggle('on',x===bt); });
    var sd=!!(bt&&bt.closest('.sg-side,.sg-rb')); note.classList.toggle('sd',sd);
    if(sd){ note.style.setProperty('--ny',MT+'px'); var r=sg.getBoundingClientRect(), a=bt.getBoundingClientRect(), nh=note.offsetHeight, top=Math.max(MT,Math.min(r.height-parseFloat(getComputedStyle(sg).getPropertyValue('--bbh'))-nh-10, a.top-r.top+a.height/2-30));
      note.style.setProperty('--ny',top+'px'); note.style.setProperty('--ay',(a.top-r.top+a.height/2-top)+'px'); }
    else if(bt){ var a2=bt.getBoundingClientRect(), n=note.getBoundingClientRect(); note.style.setProperty('--ax',Math.max(14,Math.min(n.width-14,a2.left+a2.width/2-n.left))+'px'); }
    if(k==='mail'){ sg.querySelectorAll('[data-pop=mail] em').forEach(function(em){ em.remove(); }); } }
  sg.addEventListener('click',function(e){ var vt=e.target.closest('[data-vt]');
    if(vt){ sg.querySelectorAll('.sg-vn .tb button').forEach(function(x){ x.classList.toggle('on',x===vt); }); var vb=sg.querySelector('.sg-vn .vb'); vb.textContent=vt.dataset.vt==='flag'?D.flag:D.nar; vb.scrollTop=0; return; }
    var o=e.target.closest('[data-pop]'); if(o) return open(o.dataset.pop); });
  function cat(){ var P={k1:'.sg-vn',k2:'.sg-rb',k3:'.sg-pov',k4:'.sg-bi .sgh'};   // 🐱 고양이를 고른 칸 윗변에 걸치기
    sg.querySelectorAll('.sg-cat').forEach(function(c){ c.style.display='none'; });
    var k=(sg.className.match(/\bk[1-4]\b/)||[])[0], t=k&&sg.querySelector(P[k]), c=k&&sg.querySelector('.sg-cat.c'+k.slice(1)); if(!t||!c||!t.offsetParent) return;
    var r=sg.getBoundingClientRect(), a=t.getBoundingClientRect(), x={k1:a.right-r.left-45-10,k2:a.right-r.left-38,k3:a.left-r.left+a.width*.62,k4:a.right-r.left-120}[k], y={k1:0,k2:-1,k3:5,k4:1}[k];
    c.style.display='block'; c.style.left=Math.round(x)+'px'; c.style.top=Math.round(a.top-r.top-c.offsetHeight+y)+'px'; }
  function lay(){ setTimeout(cat,0); var pv=sg.querySelector('.sg-pov'), bi=sg.querySelector('.sg-bi');   // 정보 글자 덩어리를 하트의 세로 가운데에 맞추기
    if(pv&&bi&&bi.offsetParent) bi.style.top=/\bh[46]\b/.test(sg.className)?'':Math.round(pv.offsetTop+pv.offsetHeight/2-bi.offsetHeight/2)+'px';
    var vn=sg.querySelector('.sg-vn'); if(vn&&vn.offsetParent) sg.style.setProperty('--rt',(vn.offsetTop+vn.offsetHeight+12)+'px');
    var mt=0; ['.sg-hud','.sg-plc','.sg-nmc','.sg-cal','.sg-aff','.sg-dt'].forEach(function(q){ var x=sg.querySelector(q); if(x&&x.offsetParent) mt=Math.max(mt,x.offsetTop+x.offsetHeight); }); sg.style.setProperty('--mt',(mt+8)+'px'); MT=mt+8;
    var m=sg.querySelector('.sg-msn'), hb=sg.querySelector('.sg-hud'), pt=(hb&&hb.offsetParent?hb.offsetHeight:0)+8;
    if(m&&m.offsetParent) pt=m.offsetTop+m.offsetHeight+8;
    sg.style.setProperty('--pt',pt+'px');
    if(sg.classList.contains('q2')){ sg.style.setProperty('--wy',(sg.querySelector('.sg-txt').offsetTop+116)+'px'); MT=sg.querySelector('.sg-txt').offsetTop+116; }
    else if(sg.classList.contains('t5')){ var tx=sg.querySelector('.sg-txt'), af=sg.querySelector('.sg-aff'), b2=pt+tx.offsetHeight; if(af&&af.offsetParent) b2=Math.max(b2,pt+af.offsetHeight); sg.style.setProperty('--wy',(b2+8)+'px'); MT=b2+8; }
    else if(m) sg.style.setProperty('--wy',(m.offsetTop+m.offsetHeight+8)+'px');
    if(sg.classList.contains('l6')) MT=mt+8;
    if(sg.classList.contains('l1')){ if(!cur&&D.flag) open('flag'); } else if(cur==='flag'||cur==='nar') open(cur); }
  /* 🎀 꾸밈 띠: [위 그림, 아래 그림, 아래를 180도 돌리기] */
  var DECO={s7:['https://miruxoz.github.io/workshop/img/sg/s1-top.png','https://miruxoz.github.io/workshop/img/sg/s1-bot.png',1],s8:['https://miruxoz.github.io/workshop/img/sg/s2-top.png?v=2','https://miruxoz.github.io/workshop/img/sg/s2-bot.png?v=2',1]};   // [위 스티커, 아래 스티커, 알맞은 반복 수]
  function deco(){ var d=DECO[st.st]||[], n=+st.n||d[2]||1;
    [['.sg-dt',d[0],'--dh'],['.sg-db',d[1],'--dbh']].forEach(function(o){ if(o[1]&&st.c) o[1]=o[1].replace('.png','-'+st.c+'.png'); var el=sg.querySelector(o[0]);
      if(!o[1]){ el.style.cssText=''; sg.style.setProperty(o[2],'0px'); lay(); return; }
      var im=new Image(); im.onload=function(){ var tw=sg.clientWidth/n, h=Math.round(tw*im.naturalHeight/im.naturalWidth);
        el.style.backgroundImage='url("'+o[1]+'")'; el.style.backgroundSize=tw+'px '+h+'px'; el.style.height=h+'px'; sg.style.setProperty(o[2],h+'px'); lay(); };
      im.src=o[1]; }); }
  var st={st:'s7',c:'sky',n:''};
  sg.className=FIX; lay(); deco();
  sg.addEventListener('sg-lay',lay); return sg;
  }

  /* ---------- 글에서 상태창 찾기 ---------- */
  var HEAD=/^\[\s*T\d+\s*\|.*\]$/;
  var EXTRA='script,style,noscript,iframe,.container_postbtn,.another_category,.revenue_unit_wrap,[data-tistory-react-app],.postbtn_like';
  function linesOf(nd){
    if(nd.nodeType===3) return nd.nodeValue.replace(/\u00a0/g,' ').split('\n');
    if(nd.nodeType!==1) return [];
    var c=nd.cloneNode(true), i, x=c.querySelectorAll('br');   // 줄바꿈(<br>)·칸(p,div…)마다 줄을 나눠서 글자만
    for(i=0;i<x.length;i++) x[i].parentNode.replaceChild(document.createTextNode('\n'),x[i]);
    x=c.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,blockquote,figure,pre');
    for(i=0;i<x.length;i++) x[i].appendChild(document.createTextNode('\n'));
    return c.textContent.replace(/\u00a0/g,' ').replace(/\r/g,'').split('\n');
  }
  // 🖼 글자 없이 사진만 있는 칸
  var MEDIA='figure,img,video,iframe,picture';
  function isMedia(nd){ return nd.nodeType===1 && (nd.matches(MEDIA)||!!nd.querySelector(MEDIA)) && !nd.textContent.trim(); }
  // 상태창 줄인지 (ivMode: 💌 뒤)
  function isSt(l, st){
    if(!l || /^```/.test(l) || /^[─━—–-]+$/.test(l)) return true;
    if(/^(📖|💗|💘|🏃|🚩|📢|🗣)/.test(l) || /^!\[.+?::.+?\]\(.+?\)$/.test(l)) return !st.iv;
    if(/^💌/.test(l)){ st.iv=1; return true; }
    if(st.iv) return /^(Q|A)\s*[.．]/.test(l) || (/^[(（].*[)）]$/.test(l));
    return l.split(/\s*\|\s*/).length>=4;
  }
  function scan(root){
    var host=root.querySelector('.contents_style,.tt_article_useless_p_margin')||root, done=0;
    while(host.querySelector(':scope > .cl-log')) host=host.querySelector(':scope > .cl-log');   // 작업대에서 만든 글 (<div class="cl-log"> 안)
    for(var guard=0; guard<30; guard++){
      var kids=[].slice.call(host.childNodes).filter(function(n){ return !(n.nodeType===1 && (n.matches(EXTRA)||n.classList.contains('sgk-wrap'))); });
      var si=-1, i, L;
      for(i=0;i<kids.length;i++){ L=linesOf(kids[i]).map(function(x){ return x.trim(); }).filter(Boolean); if(L.length && HEAD.test(L[0])){ si=i; break; }
        if(L.some(function(x){ return HEAD.test(x); })){ si=i; break; } }
      if(si<0) break;
      var got=[], st={}, left=[], eat=[], stop=false, first=true;
      for(i=si;i<kids.length && !stop;i++){
        if(!first && isMedia(kids[i])){ stop=true; break; }   // 🖼 상태창 바로 밑 사진 = 상태창 끝 (사진은 그대로 둬요)
        var ls=linesOf(kids[i]), keep=[];
        for(var j=0;j<ls.length;j++){ var l=ls[j].trim();
          if(first){ if(!HEAD.test(l)){ left.push(ls[j]); continue; } first=false; got.push(l); continue; }
          if(stop){ keep.push(ls[j]); continue; }
          if(HEAD.test(l) && got.length>1){ stop=true; keep.push(ls[j]); continue; }   // 다음 상태창
          if(isSt(l,st)) got.push(l); else { stop=true; keep.push(ls[j]); } }
        eat.push({n:kids[i], keep:keep});
      }
      var wrap=document.createElement('div'); wrap.className='sgk-wrap'; var sg=document.createElement('div'); wrap.appendChild(sg);
      var firstN=eat[0].n; firstN.parentNode.insertBefore(wrap, firstN);
      if(left.join('').trim()){ var pl=document.createElement('p'); pl.textContent=left.join('\n').trim(); wrap.parentNode.insertBefore(pl, wrap); }
      eat.forEach(function(x,k){
        var rest=x.keep.join('\n').replace(/^\s+|\s+$/g,'');
        if(k===eat.length-1 && rest && x.keep.length===linesOf(x.n).length){ return; }   // 한 줄도 안 먹은 칸은 그대로
        if(rest){ var p=document.createElement('p'); p.style.whiteSpace='pre-wrap'; p.textContent=rest; x.n.parentNode.insertBefore(p, x.n); }
        [].forEach.call(x.n.nodeType===1?x.n.querySelectorAll(MEDIA):[],function(m){ if(!m.parentNode.closest||!m.parentNode.closest(MEDIA)) x.n.parentNode.insertBefore(m, x.n); });   // 칸 안에 같이 있던 사진은 살려요
        x.n.parentNode.removeChild(x.n); });
      try{ build(got, sg); }catch(e){ wrap.textContent='⚠ 상태창을 못 그렸어요: '+e.message; }
      done++;
    }
    return done;
  }
  function run(){ [].forEach.call(document.querySelectorAll('.la-post .la-body'),function(b){ scan(b); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  window.addEventListener('resize',function(){ [].forEach.call(document.querySelectorAll('.sgk-wrap .sg'),function(s){ s.dispatchEvent(new Event('sg-lay')); }); });
  KY.SG_SCAN=scan;
})();
