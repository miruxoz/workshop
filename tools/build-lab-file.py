# 🔧 lab-file-code.html (시안) → kimitsu/lab-file.html (블로그 기밀문서 틀)
#   블로그(kyonya-lab.js)가 이 틀을 받아 와서 글 원문을 id="lfRaw" 자리에 넣고 액자(iframe) 안에 그려요
import re, sys
src = sys.argv[1] if len(sys.argv) > 1 else 'lab-file-code.html'
s = open(src, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# 1) 미리 그려 둔 보고서 칸 비우기 (스크립트가 새로 그려요)
i = s.index('<div class="lf-pane on" data-p="rep">'); j = s.index('<div class="lf-pane" data-p="unc">')
s = s[:i] + '<div class="lf-pane on" data-p="rep"><section class="lf-pg lf-L" id="repL"></section><section class="lf-pg lf-R"><div class="lf-deck" id="repD"></div></section></div>\n    ' + s[j:]
s = re.sub(r'<div class="lf-fit" id="lfFit" style="[^"]*">', '<div class="lf-fit" id="lfFit">', s)
s = re.sub(r'<span class="dots">.*?</span>', '<span class="dots"></span>', s, count=1)
rep('<title>기밀문서 · 감정선 분석 보고서</title>', '<title>기밀문서 · 감정선 분석 보고서</title>\n<!-- 🔒 블로그 기밀문서 틀 (kimitsu/lab-file.html) · tools/build-lab-file.py 로 lab-file-code.html 에서 만들어요 -->')

# 2) 블로그 액자 안 (html.lf-emb) : 화면 맞춤은 바깥에서 · 여백 줄이기
rep('</style></head>', '''/* 🖼 블로그 액자 안 (html.lf-emb) */
html.lf-emb,html.lf-emb body{background:transparent;overflow:hidden!important;scrollbar-width:none}   /* 액자 오른쪽 스크롤바 없음 */
html.lf-emb::-webkit-scrollbar,html.lf-emb body::-webkit-scrollbar{display:none}
html.lf-emb .lf-wrap{max-width:none;padding:0 0 0 56px}   /* PC: 왼쪽 = 세로 탭 자리 */
html.lf-emb .lf-fit{transform:none!important;height:auto!important}
@media (max-width:780px){ html.lf-emb .lf-wrap{padding:34px 0 0} html.lf-emb .lf-spread{height:calc(100vh - 36px);min-height:420px} }   /* 📱 위 = 탭 자리 · 책 = 액자 높이에 꼭 맞게 */
html.lf-emb,html.lf-emb body,html.lf-emb .lf-sbd,html.lf-emb .lf-L{overscroll-behavior:auto!important}   /* 종이 끝까지 내리면 블로그가 이어서 내려가요 */
</style></head>''')
rep('<body data-hd="h6"', '<script>if(window.frameElement&&window.frameElement.classList.contains("lb-lff")) document.documentElement.classList.add("lf-emb");</script>\n<body data-hd="h6"')

# 3) 본문 읽기: ■ 이름으로 보고서 · 무의식 찾기 (한쪽이 없어도 그려요)
rep("  var REP=docs[0], UNC=docs[1];",
"""  var REP=docs.filter(function(d){ return !/무의식/.test(d.name); })[0], UNC=docs.filter(function(d){ return /무의식/.test(d.name); })[0];
  var hasU=!!UNC; REP=REP||{name:'',secs:{}}; UNC=UNC||{name:'',secs:{}};
  var EMB=document.documentElement.classList.contains('lf-emb');""")

# 4) 모르는 칸 = 기본 모양 (예전 글의 분기점 같은 칸도 빠지지 않게)
rep("  function sects(keys,doc,start){ return keys.filter(function(k){ return doc.secs[k]; }).map(function(k,ki){ var f=SEC[k];",
"""  var GEN=['',function(L){ return L.map(function(l,i){ var c=pipe(l); return c.length>1?row(nn(i),c[0],c.slice(1).join(' ')):'<div class="lf-blk"><p class="lf-tx">'+I(l)+'</p></div>'; }); }];
  function more(doc,keys,left){ return Object.keys(doc.secs).filter(function(k){ return keys.indexOf(k)<0&&left.indexOf(k)<0&&doc.secs[k].length; }); }
  function sects(keys,doc,start){ return keys.filter(function(k){ return doc.secs[k]&&doc.secs[k].length; }).map(function(k,ki){ var f=SEC[k]||GEN;""")
# 보고서: 남는 칸은 목차·본문 끝에 · 2쪽은 칸이 있을 때만
rep("  var RK=['터닝포인트','핵심심리','핵심욕구와두려움','내면의충돌','방어기제','애착유형','스스로에게하는거짓말','만약','호감도'];",
"""  var RK=['터닝포인트','핵심심리','핵심욕구와두려움','내면의충돌','방어기제','애착유형','스스로에게하는거짓말','만약','호감도'];
  RK=RK.slice(0,-1).concat(more(REP,RK,['감정지표','사랑의유형','분석관소견','처방','한줄총평']),['호감도']);""")
rep("""    var p2='<div class="lf-sec" id="sec-감정지표">""", """    var hasG=G.length>0, hasL=!!(REP.secs['사랑의유형']||[]).length, hasA=!!(REP.secs['호감도']||[]).length;
    var p2=(hasG?'':'<!--')+'<div class="lf-sec" id="sec-감정지표">""")
rep("""etype(G)+'</div></div>'+
      '<div class="lf-sec" id="sec-사랑">'+loveSec(REP.secs['사랑의유형']||[])+'</div>'+
      '<div class="lf-sec" id="sec-호감도">""", """etype(G)+'</div></div>'+(hasG?'':'-->')+
      (hasL?'<div class="lf-sec" id="sec-사랑">'+loveSec(REP.secs['사랑의유형']||[])+'</div>':'')+
      (hasA?'':'<!--')+'<div class="lf-sec" id="sec-호감도">""")
rep("""SEC['호감도'][1](REP.secs['호감도']||[]).join('')+'</div>';
    deck(rd,[repCov+sects(RK.filter(function(k){ return k!=='호감도'; }),REP),p2]);""",
"""SEC['호감도'][1](REP.secs['호감도']||[]).join('')+'</div>'+(hasA?'':'-->');
    var p2go=hasG?'감정지표':hasL?'사랑':hasA?'호감도':'', p2nm=[hasG&&'감정 지표',hasL&&'사랑',hasA&&'호감도'].filter(Boolean).join(' · ');
    deck(rd,[repCov+sects(RK.filter(function(k){ return k!=='호감도'; }),REP)].concat(p2go?[p2]:[]));""")
rep("""+'<li><a data-go="감정지표"><span>감정 지표 · 사랑 · 호감도</span><i>p.2</i></a></li></ol>""",
"""+(p2go?'<li><a data-go="'+p2go+'"><span>'+p2nm+'</span><i>p.2</i></a></li>':'')+'</ol>""")
# 무의식: 남는 칸도 · 무의식이 없으면 탭 숨김
rep("  var UK=['무의식관계키워드','머릿속점유율','몸이기억하는것','무의식신호','세이사용설명서','위시리스트','수면기록','꿈기록'];",
"""  var UK=['무의식관계키워드','머릿속점유율','몸이기억하는것','무의식신호','세이사용설명서','위시리스트','수면기록','꿈기록'];
  UK=UK.concat(more(UNC,UK,['메모','계획','검색기록','미발송메시지','한줄총평']));
  if(!hasU){ var ub=document.querySelector('.lf-tabs [data-tab="unc"]'); if(ub) ub.style.display='none'; }""")

# 미발송 메시지: 예전 글 = 「받는 사람 | 시각 | 내용 | 상태」 도
rep("""if(m){ to=m[1].trim(); c=c.slice(1); }""", """if(m){ to=m[1].trim(); c=c.slice(1); } else if(c.length>=3&&!/^\\d{1,2}\\s*[:：]\\s*\\d{2}/.test(c[0])&&/^\\d{1,2}\\s*[:：]\\s*\\d{2}/.test(c[1]||'')){ to=/세이/.test(c[0])?'세이':c[0].trim(); c=c.slice(1); }""")

# 5) 화면 맞춤: 액자 안에서는 바깥(블로그)이 맞춰요
rep("function fit(){ fitEl.style.transform=''; fitEl.style.height=''; if(innerWidth<=780) return;",
    "function fit(){ fitEl.style.transform=''; fitEl.style.height=''; if(innerWidth<=780||EMB) return;")

# 크게 펼치기 전에 액자가 화면에 다 보이게 (블로그를 조금 내려 둔 상태여도)
rep("function openBk(src,txt){ if(out) return;", "function embShow(){ if(EMB) try{ frameElement.scrollIntoView({block:'nearest'}); }catch(e){} }\n  function openBk(src,txt){ if(out) return; embShow();")
rep("p.addEventListener('click',function(){ if(out) return;", "p.addEventListener('click',function(){ if(out) return; embShow();")

# 6) 주석에 먹혀 있던 줄 살리기
rep("""// 자주 불려도 0.12초에 한 번만 addEventListener('load',go);""", """// 자주 불려도 0.12초에 한 번만
  addEventListener('load',go);""")
open('kimitsu/lab-file.html', 'w', encoding='utf-8').write(s)
print('ok', len(s))
