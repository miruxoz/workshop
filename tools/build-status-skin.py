#!/usr/bin/env python3
"""🎮 상태창 시안(mock-status-game.html) → 스킨 파일 (kyonya/kyonya-status.css · kyonya-status.js)

시안을 고친 뒤:  python3 tools/build-status-skin.py
  · CSS: 시안 페이지용 줄(html,body · .sgm-*)은 빼고, 상태창 바깥 요소에 안 묻게 :where(.sg) 로 가둬요 (우선순위는 그대로)
  · JS : 시안의 그리기 코드를 「글 속 원본 상태창 글자 → 게임 화면」 함수로 감싸요 (스위치 코드는 빼요)
틀 파일(kyonya-status.*)을 직접 고치지 말고 시안을 고친 다음 이걸 다시 돌려 주세요.
"""
import re, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'mock-status-game.html'), encoding='utf-8').read()

# ---------------- CSS ----------------
css = re.search(r'<style>(.*?)</style>', src, re.S).group(1)

def blocks(s):
    """최상위 블록으로 자르기: ('c',주석) ('at',@규칙 통째) ('r',선택자,선언)"""
    i, out, n = 0, [], len(s)
    while i < n:
        if s[i].isspace(): i += 1; continue
        if s.startswith('/*', i):
            j = s.index('*/', i) + 2; out.append(('c', s[i:j])); i = j; continue
        j = s.index('{', i); sel = s[i:j].strip()
        d, k = 1, j + 1
        while d:
            if s[k] == '{': d += 1
            elif s[k] == '}': d -= 1
            k += 1
        body = s[j + 1:k - 1]
        out.append(('at', s[i:k]) if sel.startswith('@') else ('r', sel, body)); i = k
    return out

def split_sel(sel):
    parts, d, cur = [], 0, ''
    for ch in sel:
        if ch == '(': d += 1
        elif ch == ')': d -= 1
        if ch == ',' and d == 0: parts.append(cur.strip()); cur = ''
        else: cur += ch
    parts.append(cur.strip()); return [p for p in parts if p]

def scope(one):
    if one.startswith('body.r45 .sg'): return '.sg.r45' + one[len('body.r45 .sg'):]
    m = re.match(r'^([^\s>+~]+)(.*)$', one, re.S); first, rest = m.group(1), m.group(2)
    if re.search(r'\.sg(?![\w-])', first) or first.startswith('.sg-'): return one
    if first.startswith('.'): return first + ':where(.sg)' + rest
    raise SystemExit('❓ 모르는 선택자: ' + one)

DROP_SEL = re.compile(r'^(html|body\b(?!\.r45)|\.sgm|\.text-emoji)')
out = ['/* 🎮 게임 화면 상태창 — tools/build-status-skin.py 가 mock-status-game.html 에서 만들어요 (직접 고치지 말기) */',
       '.text-emoji{display:inline-block!important;float:none!important;clear:none!important;height:1.2em;width:auto;vertical-align:middle;margin:0 2px}']
for b in blocks(css):
    if b[0] == 'c': continue
    if b[0] == 'at':
        if 'font-family:Mona12' in b[1]: continue      # 스킨에 이미 있어요
        out.append(b[1].strip()); continue
    sels = [s for s in split_sel(b[1]) if not DROP_SEL.match(s)]
    if not sels: continue
    out.append(','.join(scope(s) for s in sels) + '{' + b[2].strip() + '}')
out.append('''/* 블로그 글 안 자리 */
.sgk-wrap{width:360px;max-width:100%;margin:18px auto 44px;text-align:left;line-height:normal;font:13px EntergalK,Mona12,sans-serif;color:#111}
.sgk-wrap .sg{font-family:EntergalK,Mona12,sans-serif;text-indent:0;letter-spacing:normal}
.sgk-wrap .sg button{font-family:inherit;margin:0;min-width:0;box-sizing:content-box}
.sgk-wrap .sg *{box-sizing:border-box}
.sgk-wrap .sg .sg-rb button i,.sgk-wrap .sg .sg-bb button i{box-sizing:border-box}
.sgk-wrap .sg img{max-width:none;margin:0;border:0}
.sgk-wrap .sg p{margin:0}''')
open(os.path.join(ROOT, 'kyonya/kyonya-status.css'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')

# ---------------- JS ----------------
js = re.findall(r'<script>\n(\(function\(\)\{.*?\}\)\(\);)\n</script>', src, re.S)[-1]
body = js[len('(function(){'):-len('})();')]
def rep(a, b, cnt=1):
    global body
    if body.count(a) != cnt: raise SystemExit('❓ 못 찾음: ' + a[:60])
    body = body.replace(a, b)
rep("var raw=document.getElementById('sgRaw').textContent.trim().split('\\n').map(function(l){ return l.trim(); }).filter(Boolean);",
    "var raw=lines.map(function(l){ return l.trim(); }).filter(function(l){ return l && !/^```/.test(l); });")
rep("D.img['쿄헤이']='https://miruxoz.github.io/workshop/img/sg/kyohei.jpg';   // 쿄헤이 기본 사진",
    "Object.keys(CFG.face||{}).forEach(function(n){ D.img[n]=CFG.face[n]; });   // 기본 사진 (kyonya-data.js 의 KY.SG.face)")
rep("var sg=document.getElementById('sg');", "var sg=host;")
rep("style=\"background-image:url(https://miruxoz.github.io/workshop/img/place/yokohama-stadium.jpg?v=3)\"",
    "'+(BG?'style=\"background-image:url('+E(BG)+')\"':'')+'")
body = body.replace("'<div class=\"sg-bg\" '+(BG?", "'<div class=\"sg-bg'+(BG?'':' nop')+'\" '+(BG?")
# 장소 → 배경 사진
rep("  var adult=", """  var BG='', PL=H[4]||''; (CFG.bg||[]).some(function(x){   // 장소 → 배경 ('글자|글자' 중 하나라도 들어 있으면 · 주소가 여러 개면 장소 이름으로 하나 고르기)
    if(x[0]!=='*' && !String(x[0]).split('|').some(function(w){ return w && PL.indexOf(w)>-1; })) return false;
    var u=[].concat(x[1]), h=0; for(var q=0;q<PL.length;q++) h=(h*31+PL.charCodeAt(q))>>>0; BG=u[h%u.length]; return true; });
  var adult=""")
# 스위치 부분은 빼고 모양 고정
i = body.index('  /* 🎚 스위치 */'); j = body.index("  var st={"); body = body[:i] + body[i + len('  /* 🎚 스위치 */\n'):]
i = body.index("  document.body.className='r45';")
body = body[:i] + "  sg.className=FIX; lay(); deco();\n  sg.addEventListener('sg-lay',lay); return sg;\n"
body = re.sub(r"  var st=\{[^\n]*\};\n", "  var st={st:'s7',c:'sky',n:''};\n", body)

out_js = '''/* =========================================================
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
''' + body + '''  }

  /* ---------- 글에서 상태창 찾기 ---------- */
  var HEAD=/^\\[\\s*T\\d+\\s*\\|.*\\]$/;
  var EXTRA='script,style,noscript,iframe,.container_postbtn,.another_category,.revenue_unit_wrap,[data-tistory-react-app],.postbtn_like';
  function linesOf(nd){
    if(nd.nodeType===3) return nd.nodeValue.replace(/\\u00a0/g,' ').split('\\n');
    if(nd.nodeType!==1) return [];
    var c=nd.cloneNode(true), i, x=c.querySelectorAll('br');   // 줄바꿈(<br>)·칸(p,div…)마다 줄을 나눠서 글자만
    for(i=0;i<x.length;i++) x[i].parentNode.replaceChild(document.createTextNode('\\n'),x[i]);
    x=c.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,blockquote,figure,pre');
    for(i=0;i<x.length;i++) x[i].appendChild(document.createTextNode('\\n'));
    return c.textContent.replace(/\\u00a0/g,' ').replace(/\\r/g,'').split('\\n');
  }
  // 🖼 글자 없이 사진만 있는 칸
  var MEDIA='figure,img,video,iframe,picture';
  function isMedia(nd){ return nd.nodeType===1 && (nd.matches(MEDIA)||!!nd.querySelector(MEDIA)) && !nd.textContent.trim(); }
  // 상태창 줄인지 (ivMode: 💌 뒤)
  function isSt(l, st){
    if(!l || /^```/.test(l) || /^[─━—–-]+$/.test(l)) return true;
    if(/^(📖|💗|💘|🏃|🚩|📢|🗣)/.test(l) || /^!\\[.+?::.+?\\]\\(.+?\\)$/.test(l)) return !st.iv;
    if(/^💌/.test(l)){ st.iv=1; return true; }
    if(st.iv) return /^(Q|A)\\s*[.．]/.test(l) || (/^[(（].*[)）]$/.test(l));
    return l.split(/\\s*\\|\\s*/).length>=4;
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
      if(left.join('').trim()){ var pl=document.createElement('p'); pl.textContent=left.join('\\n').trim(); wrap.parentNode.insertBefore(pl, wrap); }
      eat.forEach(function(x,k){
        var rest=x.keep.join('\\n').replace(/^\\s+|\\s+$/g,'');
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
'''
open(os.path.join(ROOT, 'kyonya/kyonya-status.js'), 'w', encoding='utf-8').write(out_js)
print('✅ kyonya/kyonya-status.css · kyonya-status.js 를 만들었어요')
