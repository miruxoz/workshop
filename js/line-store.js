/* =========================================================
   📱 쿄헤이 폰 단톡 파일 (kyonya/kyonya-line.js) 읽기·쓰기 — 작업대 편집 「💬 단톡으로」용
   · 토큰은 🗂 보관함 설정(vault.cfg)에 있는 것만 써요
   ========================================================= */
const LineStore = (() => {
  const FILE = 'kyonya/kyonya-line.js';
  const HEAD = '/* 📱 쿄헤이 폰 단톡 — 작업대 「📱 쿄헤이 폰」이 자동으로 새로 써요 (직접 안 고쳐도 돼요) */\nwindow.KY = window.KY || {};\nKY.LINE = ';
  const tgt = () => { const cfg = store.json('vault.cfg', null) || {}; const r = (typeof Repo !== 'undefined' && Repo.info()) || (cfg.owner ? { owner: cfg.owner, repo: 'workshop' } : null); return { r, tok: cfg.token || '' }; };
  const enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function api(opts = {}) {
    const { r, tok } = tgt();
    if (!r) throw new Error('저장소를 못 찾았어요');
    const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (tok) h.Authorization = `Bearer ${tok}`;
    return fetch(`https://api.github.com/repos/${r.owner}/${r.repo}/contents/${FILE}` + (opts.method ? '' : `?t=${Date.now()}`), { ...opts, headers: h, cache: 'no-store' });
  }
  const parse = t => { const out = { list: [], set: { av: {}, rooms: {} } };
    String(t).split('\n').forEach(l => { let m;
      if ((m = l.match(/^KY\.LINE\s*=\s*(\[.*\]);?\s*$/))) out.list = JSON.parse(m[1]);
      else if ((m = l.match(/^KY\.LINE_SET\s*=\s*(\{.*\});?\s*$/))) out.set = Object.assign(out.set, JSON.parse(m[1])); });
    return out; };
  let sha = '';
  async function pull() {
    try {
      const res = await api();
      if (res.ok) { const j = await res.json(); sha = j.sha; return parse(dec(j.content)); }
      if (res.status === 404) { sha = ''; return parse(''); }
    } catch (e) {}
    const r2 = await fetch(FILE + '?t=' + Date.now(), { cache: 'no-store' });
    sha = ''; return parse(r2.ok ? await r2.text() : '');
  }
  async function push(data, msg) {
    if (!tgt().tok) throw new Error('🗂 보관함에서 깃허브 토큰을 먼저 설정해 주세요');
    const fresh = await api(); if (fresh.ok) sha = (await fresh.json()).sha;
    const body = HEAD + JSON.stringify(data.list.map(({ id, room, d, txt }) => ({ id, room, d, txt }))) + ';\nKY.LINE_SET = ' + JSON.stringify(data.set) + ';\n';
    const put = await api({ method: 'PUT', body: JSON.stringify({ message: msg, content: enc(body), ...(sha ? { sha } : {}) }) });
    if (!put.ok) throw new Error(`저장 실패 (${put.status})`);
    sha = (await put.json()).content.sha;
  }
  return { pull, push };
})();
