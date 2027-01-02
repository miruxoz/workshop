/* =========================================================
   📱 쿄헤이 폰 (LINE) — kyonya-phone.js
   · 단톡 내용은 kyonya-line.js 의 KY.LINE (작업대 「📱 쿄헤이 폰」이 저장)
   · KyPhone.open({day:'2014-01-28'}) : 폰 열기 (그 날 대화로 바로)
   · KyPhone.mount(칸, 목록, {start:'chat'}) : 작업대 미리보기용
   · KyPhone.parse(글) : 단톡 출력 글 → {date:[y,m,d], msgs:[…]}
   ========================================================= */
(function(){
  var KY=window.KY=window.KY||{};
  var ME='쿄헤이', YK='日月火水木金土';
  /* 방 · 사람 (프사 그림은 나중에 📱 폰 설정에서 · 지금은 한자 한 글자) */
  /* 기본값 · 작업대 「⚙ 폰 설정」에서 바꾸면 KY.LINE_SET 이 이걸 덮어요 */
  var DEF_ROOMS={ bw:{ name:'ブルーウィングス', title:'블루윙스 단톡', who:'쿄헤이, 레이, 이쿠토, 타케루, 료, 키타가와(매니저 · 소심하고 소시민적, 쿄헤이한테 자주 놀림받음)' } };
  var DEF_AV={ '쿄헤이':'恭','레이':'怜','이쿠토':'幾','타케루':'猛','료':'遼','키타가와':'北','세이':'セ' };
  var ROOMS=DEF_ROOMS, AV=DEF_AV;
  function cfg(){ var S=KY.LINE_SET||{}; ROOMS=S.rooms&&Object.keys(S.rooms).length?S.rooms:DEF_ROOMS; AV={}; var k; for(k in DEF_AV) AV[k]=DEF_AV[k]; for(k in (S.av||{})) if(S.av[k]) AV[k]=S.av[k]; }
  /* 방 멤버 이름만 (괄호 설명 빼고) */
  // 💌 갠톡 = 방 이름 'dm:이름' (작업대가 첫 줄 「이름 갠톡」 을 보고 정해요)
  function dmOf(r){ var m=/^dm:(.+)$/.exec(r||''); return m?m[1]:''; }
  function members(r){ if(dmOf(r)) return [dmOf(r)]; var R=ROOMS[r]||{}; return String(R.who||'').replace(/[(（][^)）]*[)）]/g,'').split(/[,，、]/).map(function(x){ return x.trim(); }).filter(Boolean); }
  var KO_KEY='kpKoOnly';
  var IC={
    back:'<path d="m15 18-6-6 6-6"/>',
    menu:'<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',
    smile:'<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>',
    lang:'<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    stk:'<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M14 3v4a2 2 0 0 0 2 2h4"/><path d="M8 13h.01"/><path d="M16 13h.01"/><path d="M10 16s.8 1 2 1c1.3 0 2-1 2-1"/>',
    mail:'<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    note:'<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    up:'<path d="m18 15-6-6-6 6"/>',
    cal:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    phone:'<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'
  };
  var ic=function(n){ return '<svg class="kp-i" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'; };
  var esc=function(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var p2=function(n){ return ('0'+n).slice(-2); };
  var dkey=function(d){ return d[0]+'-'+p2(d[1])+'-'+p2(d[2]); };
  var koOnly=function(){ try{ return localStorage.getItem(KO_KEY)==='1'; }catch(e){ return false; } };

  /* ---------- 이모지·카오모지 앞 띄어쓰기 (안녕😊 → 안녕 😊 · 이모지끼리/카오모지+이모지는 그대로) ---------- */
  var EMO='(?:\\p{Extended_Pictographic}|\\p{Regional_Indicator})(?:\\uFE0F|\\u200D(?:\\p{Extended_Pictographic})\\uFE0F?|\\p{Emoji_Modifier})*';
  var KAO='[＼\\\\ヽ٩σ✌o]?[(（][^()（）\\n]{1,16}?[)）](?:[／/ノﾉ۶oovｖ☆★♪✌]\\uFE0E?)*(?:\\uFE0F)?';
  var SP_RE=null; try{ SP_RE=new RegExp('('+EMO+')|('+KAO+')','gu'); }catch(e){}
  var isKao=function(k){ var in_=k.replace(/^[^(（]*[(（]|[)）][^)）]*$/g,''); return !/[\uAC00-\uD7A3\u3040-\u309F\u4E00-\u9FFF0-9a-zA-Z]{2,}/.test(in_) && /[・∀ω▽゜ﾟ^´｀`＾_;；◕≧≦°□＿><▼◡ᴗ∇￣Д益ε∪ꈍ×◉•●;´・ノ゚Ｏ∩︶ᐛ]/.test(in_); };
  function spc(str){
    if(!SP_RE || !str) return str;
    var out='', last=0, prevEnd=-1;
    str.replace(SP_RE,function(m,e,k,i){
      if(k && !isKao(k)) return m;
      out+=str.slice(last,i);
      var ch=str.charAt(i-1);
      if(i>0 && i!==prevEnd && !/[\s(（「『【"'“]/.test(ch)) out+=' ';
      out+=m; last=i+m.length; prevEnd=last; return m; });
    return out+str.slice(last);
  }
  window.KyPhoneSpc=spc;

  /* ---------- 단톡 출력 글 읽기 ---------- */
  function parse(txt){
    var out={date:null,msgs:[]}, t='', cur=null;
    String(txt||'').replace(/\r/g,'').split('\n').forEach(function(l){ var s=l.trim(), m;
      if(!s || /^-{3,}$/.test(s) || /^```/.test(s) || /단톡\s*$/.test(s) && !/[|｜]/.test(s)) return;
      if(m=s.match(/^날짜\s*[:：]\s*(\d{4})\D+(\d{1,2})\D+(\d{1,2})/)){ out.date=[+m[1],+m[2],+m[3]]; return; }
      if(m=s.match(/^─+\s*(\d{1,2}:\d{2})\s*─+$/)){ t=m[1]; return; }
      if(/^※/.test(s)){ out.msgs.push({k:'sys',x:s.replace(/^※\s*/,''),t:t}); cur=null; return; }
      if(m=s.match(/^\[(\d{1,2}:\d{2})\s+([^\]]+)\]$/)){ t=m[1]; cur={k:'t',who:'세이',x:m[2].trim(),t:t,sei:1}; out.msgs.push(cur); return; }   // 세이 문자 [21:00 내용]
      if(m=s.match(/^LINE\s+(\S+)\s+(\d{1,2}:\d{2})\s*[|｜]\s*(.+)$/i)) s='['+m[2]+'] '+m[1]+' | '+m[3];   // LINE 쿄헤이 21:40 | 『…』
      if(m=s.match(/^(?:\[(\d{1,2}:\d{2})\]\s*)?([^|｜「(]{1,12}?)\s*[|｜]\s*(.+)$/)){
        if(m[1]) t=m[1]; var who=m[2].trim(), body=m[3].trim(), k='t', x=body, mm;
        if(mm=body.match(/^[(（]\s*(사진|스티커)\s*[:：]\s*([\s\S]+?)[)）]$/)){ k=mm[1]==='사진'?'ph':'stk'; x=mm[2]; }
        else x=body.replace(/^「([\s\S]*)」$/,'$1').replace(/^『([\s\S]*)』$/,'$1');
        cur={k:k,who:who,x:x,t:t}; out.msgs.push(cur); return; }
      if(cur && cur.k==='t' && !cur.ko && !cur.sei && /^[(（][\s\S]*[)）]$/.test(s)){ cur.ko=s.slice(1,-1); return; }
      if(cur && cur.k==='t' && !cur.sei){ if(cur.ko) cur.ko+='\n'+s; else cur.x+='\n'+s; }   // 줄바꿈된 대사
    });
    out.msgs.forEach(function(m){ if(m.k==='t'){ m.x=spc(m.x); if(m.ko) m.ko=spc(m.ko); } });
    return out;
  }
  /* KY.LINE → 방별로 · 날짜순 */
  function load(list){
    var rooms={};
    (list||[]).forEach(function(c){ var p=c._p||(c._p=parse(c.txt)); var d=p.date||(c.d||'').split('-').map(Number);
      if(!d || !d[0]) return; var r=c.room||'bw'; (rooms[r]=rooms[r]||[]).push({id:c.id,day:dkey(d),date:d,msgs:p.msgs}); });
    Object.keys(rooms).forEach(function(r){ rooms[r].sort(function(a,b){ return a.day<b.day?-1:a.day>b.day?1:0; }); });
    return rooms;
  }
  function roomName(r,chats){ var n=dmOf(r)||(ROOMS[r]||{}).name||r; if(!chats.length) return n; chats.forEach(function(c){ c.msgs.forEach(function(m){ var x; if(m.k==='sys' && (x=m.x.match(/방\s*이름을\s*「(.+)」/))) n=x[1]; }); }); return n; }
  function lastMsg(chats){ for(var i=chats.length-1;i>=0;i--){ var ms=chats[i].msgs; for(var j=ms.length-1;j>=0;j--) if(ms[j].k!=='sys') return ms[j]; } return {}; }

  /* ---------- 말풍선 ---------- */
  // 프사 값: 그림 주소 / 'user' (👤 기본 프사 · Lucide user-round) / 글자
  var DAV='<span class="kp-dav"><svg overflow="visible" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0v6h16z"/></svg></span>';
  function avMark(a){ return /^https?:|^data:/.test(a)?'<img src="'+esc(a)+'" alt="">':(a==='user'||a==='👤')?DAV:esc(a); }
  function avIn(who){ return avMark(AV[who]||who.charAt(0)); }
  function avHtml(who){ return '<span class="kp-av">'+avIn(who)+'</span>'; }
  function chatHtml(chats){
    var h='';
    chats.forEach(function(c){
      var d=c.date, prev=null, ms=c.msgs;
      h+='<div class="kp-day" data-day="'+c.day+'">'+d[0]+'.'+d[1]+'.'+d[2]+' ('+YK.charAt(new Date(d[0],d[1]-1,d[2]).getDay())+')</div>';
      ms.forEach(function(m,i){
        if(m.k==='sys'){ h+='<div class="kp-sys">'+esc(m.x)+'</div>'; prev=null; return; }
        var first=!prev || prev.who!==m.who, nx=ms[i+1], endMin=!nx || nx.k==='sys' || nx.who!==m.who || nx.t!==m.t, me=m.who===ME, body;
        if(m.k==='ph') body='<div class="kp-b kp-ph"><span class="kp-pi">'+ic('cam')+'</span><span class="kp-pc">'+esc(m.x)+'</span></div>';
        else if(m.k==='stk') body='<div class="kp-stk">'+ic('stk')+esc(m.x)+'</div>';
        else body='<div class="kp-b"><span class="kp-jp">'+esc(m.x).replace(/\n/g,'<br>')+'</span>'+(m.ko?'<span class="kp-ko">'+esc(m.ko).replace(/\n/g,'<br>')+'</span>':'')+'</div>';
        h+='<div class="kp-m'+(first?' first':'')+(me?' me':'')+'">'+(first&&!me?avHtml(m.who):'')+'<div class="kp-col">'+(first&&!me?'<span class="kp-nm">'+esc(m.who)+'</span>':'')+body+'</div>'+(endMin&&m.t?'<span class="kp-tm">'+esc(m.t)+'</span>':'')+'</div>';
        prev=m;
      });
    });
    return h;
  }

  /* ---------- 화면 만들기 ---------- */
  function mount(scr,list,opt){
    opt=opt||{}; cfg();
    var rooms=load(list||KY.LINE), ids=Object.keys(rooms), all=[];
    ids.forEach(function(r){ all=all.concat(rooms[r]); }); all.sort(function(a,b){ return a.day<b.day?-1:1; });
    var lastC=all[all.length-1], lastM=lastC?lastMsg([lastC]):{}, clock=lastM.t||'21:00', today=lastC?lastC.date:[2014,1,1];
    var unread=lastC?lastC.msgs.length:0, cur=opt.room||ids[0];
    var lastKey=function(r){ var cs=rooms[r]; if(!cs.length) return ''; var t=(lastMsg([cs[cs.length-1]]).t||'').match(/(\d{1,2}):(\d{2})/); return cs[cs.length-1].day+' '+(t?('0'+t[1]).slice(-2)+':'+t[2]:'00:00'); };
    ids.sort(function(a,b){ var A=lastKey(a), B=lastKey(b); return A<B?1:A>B?-1:0; });   // 최근 대화한 방이 위 (날짜 → 마지막 메시지 시각)
    cur=opt.room||ids[0];
    var roomRow=function(r){ var cs=rooms[r], lm=lastMsg(cs), who=members(r), n=dmOf(r)?0:who.length;
      if(!who.length) who=Object.keys(AV);
      return '<button class="kp-room" data-room="'+esc(r)+'"><span class="kp-gav'+(who.length===1?' one':'')+'">'+who.slice(0,4).map(function(w){ return '<i>'+avIn(w)+'</i>'; }).join('')+'</span>'+
        '<span class="kp-rt"><b>'+esc(roomName(r,cs))+(n?' ('+n+')':'')+'</b><span>'+esc(lm.k==='t'?lm.x:lm.k==='ph'?'写真を送信しました':lm.k==='stk'?'スタンプを送信しました':'')+'</span></span>'+
        '<span class="kp-rm">'+(cs.length?cs[cs.length-1].date[1]+'/'+cs[cs.length-1].date[2]:'')+'<br>'+esc(lm.t||'')+'</span></button>'; };
    scr.className='kp-scr'+(koOnly()?' ko-only':'');
    scr.innerHTML=
      '<div class="kp-st"><b>'+esc(clock)+'</b><span>SoftBank 3G <i class="kp-bat"></i></span></div><div class="kp-views">'+
      '<div class="kp-view kp-home" data-v="home"><div class="kp-clock">'+esc(clock)+'</div><div class="kp-date">'+today[0]+'年'+today[1]+'月'+today[2]+'日 ('+YK.charAt(new Date(today[0],today[1]-1,today[2]).getDay())+')</div>'+
        '<div class="kp-apps"><button class="kp-app" data-go="list"><i>LINE'+(unread?'<em>'+unread+'</em>':'')+'</i>LINE</button>'+
        '<button class="kp-app soon"><i>'+ic('cam')+'</i>写真</button><button class="kp-app soon"><i>'+ic('mail')+'</i>メール</button><button class="kp-app soon"><i>'+ic('note')+'</i>メモ</button></div>'+
        (opt.inline?'':'<button class="kp-hbar" data-close title="닫기"><i></i></button>')+'</div>'+
      '<div class="kp-view off" data-v="list"><div class="kp-hd"><button class="kp-bk" data-go="home" title="뒤로">'+ic('back')+'</button><h3>トーク</h3></div>'+
        '<div class="kp-tabs"><b>友だち</b><b class="on">トーク</b><b>タイムライン</b></div>'+
        '<div class="kp-rooms">'+(ids.length?ids.map(roomRow).join(''):'<div class="kp-empty">아직 대화가 없어요<br>작업대 「📱 쿄헤이 폰」에서 단톡을 저장해 주세요</div>')+'</div>'+(opt.inline?'':'<button class="kp-hbar" data-close title="닫기"><i></i></button>')+'</div>'+
      '<div class="kp-view off" data-v="chat"><div class="kp-hd"><button class="kp-bk" data-go="list" title="뒤로">'+ic('back')+'</button><h3 class="kp-rn"></h3><button class="kp-hm" title="메뉴">'+ic('menu')+'</button></div>'+
        '<div class="kp-mbg"></div><div class="kp-menu"><div class="kp-mh"><b>メニュー</b><button class="kp-mx" title="닫기">'+ic('x')+'</button></div>'+
          '<label>'+ic('lang')+'<span>번역 보기</span><input type="checkbox" class="kp-trc"'+(koOnly()?'':' checked')+'><i class="kp-tg"></i></label>'+
          '<div class="kp-ms">'+ic('cal')+'<span>날짜별 목록</span></div><div class="kp-dl"></div></div>'+
        '<button class="kp-top" title="맨 위로">'+ic('up')+'</button><div class="kp-chat"></div><div class="kp-in">'+ic('plus')+'<span>メッセージを入力</span>'+ic('smile')+'</div></div></div>';
    var $=function(q){ return scr.querySelector(q); }, menu=$('.kp-menu'), chat=$('.kp-chat');
    function openRoom(r,day){
      cur=r; var cs=rooms[r]||[], n=dmOf(r)?0:members(r).length;
      $('.kp-rn').innerHTML=esc(roomName(r,cs))+(n?'<small>('+n+')</small>':'');
      chat.innerHTML=chatHtml(cs);
      $('.kp-dl').innerHTML=cs.map(function(c){ var d=c.date, n=c.msgs.filter(function(m){ return m.k!=='sys'; }).length;
        return '<button class="kp-dd" data-jump="'+c.day+'"><b>'+d[0]+'.'+d[1]+'.'+d[2]+' <i>('+YK.charAt(new Date(d[0],d[1]-1,d[2]).getDay())+')</i></b><small>'+n+'</small></button>'; }).reverse().join('')||'<div class="kp-dn">아직 없어요</div>';
      var pill=day && chat.querySelector('.kp-day[data-day="'+day+'"]');
      setTimeout(function(){ if(pill){ chat.scrollTop+=pill.getBoundingClientRect().top-chat.getBoundingClientRect().top-8; pill.classList.add('hit'); } else chat.scrollTop=chat.scrollHeight; },30);
    }
    function go(v){ var order=['home','list','chat'], k=order.indexOf(v);
      [].forEach.call(scr.querySelectorAll('.kp-view'),function(el){ var j=order.indexOf(el.dataset.v); el.classList.toggle('off',j>k); el.classList.toggle('back',j<k); });
      menu.classList.remove('on'); scr.classList.remove('kp-mopen'); }
    function jump(day){ var pill=chat.querySelector('.kp-day[data-day="'+day+'"]'); if(!pill) return;
      [].forEach.call(chat.querySelectorAll('.kp-day.hit'),function(x){ x.classList.remove('hit'); });
      chat.scrollTo({top:chat.scrollTop+pill.getBoundingClientRect().top-chat.getBoundingClientRect().top-8,behavior:'smooth'}); void pill.offsetWidth; pill.classList.add('hit'); }
    var topB=$('.kp-top');
    // ▲ 는 위로 올릴 때만 잠깐 (내려 읽는 중엔 숨김 · 멈추고 1.8초 뒤 숨김)
    var lastY=0, hideT=0;
    chat.addEventListener('scroll',function(){ var y=chat.scrollTop, up=y<lastY-2; lastY=y;
      if(y<300 || !up){ topB.classList.remove('on'); return; }
      topB.classList.add('on'); clearTimeout(hideT); hideT=setTimeout(function(){ topB.classList.remove('on'); },1800); },{passive:true});
    $('.kp-trc').onchange=function(){ var on=this.checked; try{ localStorage.setItem(KO_KEY,on?'':'1'); }catch(e){} scr.classList.toggle('ko-only',!on); };
    scr.onclick=function(e){ var t=e.target;
      if(t.closest('.kp-hm')){ var o=!menu.classList.contains('on'); menu.classList.toggle('on',o); scr.classList.toggle('kp-mopen',o); return; }
      if(t.closest('.kp-top')){ chat.scrollTo({top:0,behavior:'smooth'}); return; }
      var jd=t.closest('[data-jump]'); if(jd){ menu.classList.remove('on'); scr.classList.remove('kp-mopen'); jump(jd.dataset.jump); return; }
      if(t.closest('.kp-mx')||!t.closest('.kp-menu')){ menu.classList.remove('on'); scr.classList.remove('kp-mopen'); if(t.closest('.kp-mx')||t.closest('.kp-mbg')) return; }
      if(t.closest('[data-close]')){ if(opt.onClose) opt.onClose(); return; }
      var rm=t.closest('[data-room]'); if(rm){ openRoom(rm.dataset.room); go('chat'); return; }
      var g=t.closest('[data-go]'); if(g){ go(g.dataset.go); } };
    var api={ go:go, room:function(r,day){ openRoom(r,day); go('chat'); } };
    if(opt.day){ var hit=null; ids.forEach(function(r){ if(!hit && rooms[r].some(function(c){ return c.day===opt.day; })) hit=r; }); if(hit){ api.room(hit,opt.day); return api; } }
    if(opt.start==='chat' && cur){ api.room(cur); return api; }
    go(opt.start||'home'); return api;
  }

  /* ---------- 팝업 (PC) · 전체 화면 (폰) ---------- */
  var ov=null, lastFocus=null, pushed=false;
  function close(fromPop){ if(!ov) return; ov.classList.remove('on'); document.documentElement.style.overflow='';
    try{ if(fromPop!==true){ if(pushed) history.back(); else if(location.hash==='#kyophone') history.replaceState(null,'',location.pathname+location.search); } }catch(e){}
    pushed=false;
    var o=ov; ov=null; setTimeout(function(){ o.parentNode && o.parentNode.removeChild(o); },420); if(lastFocus) try{ lastFocus.focus(); }catch(e){} }
  function open(opt){
    if(ov) close();
    lastFocus=document.activeElement;
    /* 폰의 「뒤로 가기」로 닫히게 */
    pushed=false; try{ if(location.hash!=='#kyophone'){ history.pushState({kp:1},'',location.pathname+location.search+'#kyophone'); pushed=true; } }catch(e){}
    ov=document.createElement('div'); ov.className='kp-ov';
    ov.innerHTML='<div class="kp-dev" role="dialog" aria-label="쿄헤이 폰"><button class="kp-x" title="닫기">'+ic('x')+'</button><div class="kp-scr"></div></div>';
    document.body.appendChild(ov);
    mount(ov.querySelector('.kp-scr'),KY.LINE,{day:opt&&opt.day,onClose:function(){ close(); }});
    ov.querySelector('.kp-x').onclick=function(){ close(); };
    ov.addEventListener('click',function(e){ if(e.target===ov) close(); });
    document.documentElement.style.overflow='hidden';
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ ov && ov.classList.add('on'); }); });
  }
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && ov) close(); });
  window.addEventListener('popstate',function(){ if(ov && location.hash!=='#kyophone'){ pushed=false; close(true); } });
  /* 이 날 단톡이 있는지 */
  function has(day){ var r=load(KY.LINE), y=false; Object.keys(r).forEach(function(k){ if(r[k].some(function(c){ return c.day===day; })) y=true; }); return y; }

  window.KyPhone={ members:function(r){ cfg(); return members(r); }, rooms:function(){ cfg(); return ROOMS; }, defaults:{rooms:DEF_ROOMS,av:DEF_AV}, parse:parse, avMark:avMark, mount:mount, open:open, close:close, has:has, icon:ic, dkey:dkey };
})();
