/* =========================================================
   📮 발행 대기함 — 공용 (01/02)
   · 티스토리에 올릴 글을 작중 날짜별로 모아 두는 곳 (post-queue.html)
   · 다른 페이지(작업대 편집 · 뉴스 · 관찰일지 …)에서 PQ.add({ty, t, c}) 로 넣어요
   · 저장 = localStorage 'pq.items' → 보관함(비공개 깃허브) post-queue.json 에 같이 (LabSync)
   ========================================================= */
const PQ = (() => {
  const KEY = 'pq.items', FILE = 'post-queue.json';
  const TY = {
    log: ['📖', '로그'], news: ['📰', '뉴스'], kyo: ['📓', '쿄헤이 블로그'], sei: ['🐰', '세이 블로그'], jn: ['🐱', '관찰일지'],
    lab: ['🔒', '기밀문서'], ch: ['💬', '401ch'], cal: ['🗓', '주간 일정'], club: ['🎌', '동호회'], etc: ['📄', '기타']
  };
  const list = () => (typeof store !== 'undefined' ? store.json(KEY, []) : []) || [];

  // 글 종류 알아맞히기 (블로그 kyonya.js 가 첫 줄을 보는 것과 같은 규칙)
  function guess(c) {
    c = String(c || '');
    const first = (c.replace(/<[^>]+>/g, '\n').split('\n').map(x => x.trim()).find(x => x && !/^```/.test(x)) || '');
    if (/^\[뉴스\]$/.test(first) || (/^\s*\[뉴스\]\s*$/m.test(c) && /^\s*\[제목\]/m.test(c))) return 'news';
    if (/^\[2ch\]$/i.test(first)) return 'ch';
    if (/^(세이\s*)?관찰\s*일지/.test(first)) return 'jn';
    if (/^기밀\s*문서$/.test(first) || /^(쿄헤이\s*)?(학회\s*논문|실험\s*보고서)/.test(first)) return 'lab';
    if (/^(쿄헤이\s*)?주간\s*일정/.test(first)) return 'cal';
    if (/^동호회\s*(결성|활동)/.test(first)) return 'club';
    if (/^세이\s*블로그$/.test(first)) return 'sei';
    if (/^(쿄헤이\s*)?블로그$/.test(first) || (/^\s*날짜\s*[:：]/m.test(c) && /^\s*제목\s*[:：]/m.test(c))) return 'kyo';
    if (/cl-log|\[\s*T\d+\s*\|/.test(c) || /\|\s*「/.test(c)) return 'log';
    return 'etc';
  }
  // 작중 날짜 [월, 일] — 제목 {02/04} · 【2/4】 먼저, 없으면 내용 속 2014.02.04 · 2014년 2월 4일
  function date(t, c) {
    let m = String(t || '').match(/[{【｛]\s*\*?\s*(?:\d{4}\D)?(\d{1,2})\s*[\/.\-]\s*(\d{1,2})/);
    if (!m) m = String(c || '').replace(/<[^>]+>/g, ' ').match(/20\d\d\s*[.\/\-년]\s*(\d{1,2})\s*[.\/\-월]\s*(\d{1,2})/);
    if (!m) m = String(t || '').match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日/);   // 제목의 2月 4日
    return m ? [+m[1], +m[2]] : null;
  }
  // 02月 04日 → 2月 4日
  const md0 = s => String(s || '').replace(/0*(\d{1,2})\s*月\s*0*(\d{1,2})\s*日/g, (_, a, b) => `${+a}月 ${+b}日`);
  // 제목 알아맞히기: 내용에 「제목: …」 줄이 있으면 그 뒤 전부 (뉴스는 [제목])
  function title(c, ty) {
    c = String(c || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '); let m;
    if (ty === 'news' && (m = c.match(/^\s*\[제목\]\s*(.+)$/m))) return m[1].trim();
    if ((m = c.match(/^\s*\[?제목\]?\s*[:：]\s*(.+)$/m))) return md0(m[1].trim());
    if ((m = c.match(/^\s*\[제목\]\s*(.+)$/m))) return md0(m[1].trim());
    if (ty === 'ch' && (m = c.match(/^\s*(?:\[?스레\s*제목\]?|タイトル)\s*[:：]?\s*(.+)$/m))) return m[1].trim();
    return '';
  }
  // 티스토리 제목: 앞에 항상 {2/4} (원래 붙어 있던 {02/04} · 【2/4】 는 떼고 다시)
  function full(x) {
    const t = md0(String(x.t || '').replace(/^\s*[{【｛]\s*\*?\s*[\d\/.\-\s~–〜～]+\s*[}】｝]\s*/, '').trim());
    return (x.d ? `{${x.d[0]}/${x.d[1]}} ` : '') + (t && t !== '(제목 없음)' ? t : '');
  }

  let S = null, ready = null;
  function syncer() {
    if (ready) return ready;
    if (typeof LabSync === 'undefined' || typeof Vault === 'undefined') return (ready = Promise.resolve());
    S = LabSync.create(FILE, [KEY]);
    return (ready = S.sync().catch(() => {}));
  }
  // 다른 페이지에서 넣기: 보관함이랑 먼저 맞춘 다음에 더해요 (다른 기기에서 넣은 게 사라지지 않게)
  async function add(o) {
    await syncer();
    const c = o.c || '', ty = o.ty || guess(c), t = md0((title(c, ty) || o.t || '').trim());
    const it = { id: 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ty, t: t || '(제목 없음)', c, d: o.d || date(o.t, '') || date(t, c), up: 0, at: Date.now() };
    const L = list(); L.push(it); store.setJson(KEY, L);
    return it;
  }
  // 「📮 넣기」 버튼 누르면: 날짜를 못 읽었으면 물어봐요
  async function quick(o) {
    const c = o.c || '', ty = o.ty || guess(c), t = title(c, ty) || o.t || '';
    let d = o.d || date(o.t, '') || date(t, c);
    if (!d) {
      const v = window.prompt('📮 작중 날짜를 적어 주세요 (예: 2/4)', '');
      if (v == null) return null;
      const m = v.match(/(\d{1,2})\D+(\d{1,2})/); if (!m) { toast('날짜를 못 읽었어요 (예: 2/4)'); return null; }
      d = [+m[1], +m[2]];
    }
    const it = await add({ ty, t, c, d });
    toast(`📮 ${d[0]}/${d[1]} 발행 대기함에 넣었어요!`);
    return it;
  }
  return { KEY, FILE, TY, guess, date, title, full, md0, add, quick, list };
})();
