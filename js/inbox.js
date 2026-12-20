/* =========================================================
   📥 우편함 — 크랙에서 북마크로 보낸 로그가 쌓이는 곳
   ---------------------------------------------------------
   · 깃허브 보관함(비공개 저장소)에 저장해요
       inbox.json        우편 목록 (언제 · AI 메시지 수 · 가져갔는지)
       inbox/<id>.json   로그 원문
   · 보관함이 연결 안 된 브라우저면 이 브라우저에 잠깐 보관 (inbox.queue) → 연결되면 📤 올리기
   · 작업대로 가져가도 원문은 보관함에 그대로 남아요 (took = 가져간 시각)
   ========================================================= */
const Inbox = (() => {
  const IDX = 'inbox.json', QKEY = 'inbox.queue';
  const uid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const first = t => (t.replace(/♡━━━━ (AI|ME) ━━━━♡/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/[*`#>]/g, '').split('\n').map(s => s.trim()).find(s => s.length > 4) || '').slice(0, 60);

  async function list() {
    if (!Vault.configured()) return [];
    const r = await Vault.getJson(IDX);
    return r ? (r.data.items || []) : [];
  }
  const fresh = items => items.filter(x => !x.took);

  // m: { text, next, ai, img, lines, room, at }
  async function add(m) {
    const id = uid(), cat = typeof Meta !== 'undefined' ? Meta.defaultCat() : '';
    const at = m.at || Date.now();
    await Vault.putJson(`inbox/${id}.json`, { id, at, cat, room: m.room || '', next: m.next || '', text: m.text }, null, `📥 ${id}`);
    await Vault.update(IDX, d => {
      d = d || { items: [] }; d.items = d.items || [];
      d.items.push({ id, at, cat, ai: m.ai || 0, img: m.img || 0, chars: m.text.length, first: first(m.text), took: 0 });
      return d;
    }, `📇 inbox ${id}`, { items: [] });
    return id;
  }

  // 여러 통을 오래된 것부터 이어 붙여서 돌려주고, 가져간 표시
  async function take(ids) {
    const items = await list();
    const pick = items.filter(x => ids.includes(x.id)).sort((a, b) => a.at - b.at);
    const texts = [];
    for (const it of pick) { const r = await Vault.getJson(`inbox/${it.id}.json`); if (r) texts.push(r.data.text); }
    const now = Date.now();
    await Vault.update(IDX, d => { d = d || { items: [] }; (d.items || []).forEach(x => { if (ids.includes(x.id)) x.took = now; }); return d; }, '📥 가져감', { items: [] });
    return texts.join('\n\n');
  }

  async function remove(id) {
    const r = await Vault.getJson(`inbox/${id}.json`);
    if (r) await Vault.del(`inbox/${id}.json`, r.sha, `🗑 inbox ${id}`);
    await Vault.update(IDX, d => { d = d || { items: [] }; d.items = (d.items || []).filter(x => x.id !== id); return d; }, '📥 지움', { items: [] });
  }
  // 이 브라우저에 잠깐 보관 (보관함 연결 전·실패했을 때)
  const queue = () => store.json(QKEY, []);
  const enqueue = m => store.setJson(QKEY, queue().concat([{ ...m, at: m.at || Date.now() }]));
  async function flush() {
    const q = queue(); let n = 0;
    for (const m of q) { await add(m); n++; store.setJson(QKEY, queue().slice(1)); }
    return n;
  }

  return { list, fresh, add, take, remove, queue, enqueue, flush, first };
})();
