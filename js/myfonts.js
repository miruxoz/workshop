/* =========================================================
   🔤 내 폰트 (비공개 저장소 workshop-fonts 에서 불러오기)
   · 폰트 파일은 비공개 저장소 workshop-fonts 의 fonts/ 폴더에 넣어요 (woff · woff2 · ttf · otf)
   · 🗂 보관함에 넣어 둔 토큰(localStorage 'vault.cfg')으로만 받아와요 → 토큰 없는 사람은 못 받아요
   · 글꼴 이름 = 파일 이름 (예: fonts/Haru.woff → font-family:"Haru")
   · 한 번 받은 파일은 이 브라우저에 보관해 두고, 파일이 바뀌었을 때만 다시 받아요
   쓰는 법: <script src="js/myfonts.js"></script> 를 넣으면 저절로 불러와요
            불러오기가 끝나면 window 에 'myfonts' 이벤트 (e.detail = 글꼴 이름 목록)
   ========================================================= */
(function () {
  const REPO = 'workshop-fonts', DIR = 'fonts', CACHE = 'myfonts-v1';
  const cfg = () => { try { return JSON.parse(localStorage.getItem('vault.cfg') || 'null') || {}; } catch (e) { return {}; } };
  const owner = () => cfg().owner || (location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : 'miruxoz');
  const api = (path, raw) => fetch(`https://api.github.com/repos/${owner()}/${REPO}/contents/${path}`, {
    headers: { Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', Authorization: `Bearer ${cfg().token}`, 'X-GitHub-Api-Version': '2022-11-28' },
    cache: 'no-store'
  });
  const loaded = [];

  async function fileBuf(f) {
    let box = null;
    try { box = await caches.open(CACHE); } catch (e) {}
    const key = `https://myfonts.local/${f.sha}`;
    if (box) { const hit = await box.match(key); if (hit) return hit.arrayBuffer(); }
    const r = await api(f.path, true);
    if (!r.ok) throw new Error(`${f.name} 받기 실패 (${r.status})`);
    const buf = await r.arrayBuffer();
    if (box) box.put(key, new Response(buf.slice(0)));
    return buf;
  }

  async function load() {
    if (!cfg().token) return { ok: false, why: '토큰 없음 (🗂 보관함에서 연결해 주세요)' };
    const r = await api(DIR);
    if (r.status === 404) return { ok: false, why: '저장소나 fonts 폴더를 못 찾았어요 (토큰에 workshop-fonts 읽기 권한이 있는지 확인)' };
    if (!r.ok) return { ok: false, why: `목록 받기 실패 (${r.status})` };
    const list = (await r.json()).filter(f => f.type === 'file' && /\.(woff2?|ttf|otf)$/i.test(f.name));
    for (const f of list) {
      const name = f.name.replace(/\.[^.]+$/, '');
      try {
        const face = new FontFace(name, await fileBuf(f), { display: 'swap' });
        await face.load(); document.fonts.add(face); loaded.push(name);
      } catch (e) { console.warn('🔤 내 폰트', e); }
    }
    return { ok: true, fonts: loaded.slice() };
  }

  const ready = load().catch(e => ({ ok: false, why: e.message })).then(res => {
    window.dispatchEvent(new CustomEvent('myfonts', { detail: res.fonts || [] }));
    if (!res.ok) console.info('🔤 내 폰트:', res.why);
    return res;
  });
  window.MyFonts = { ready, list: () => loaded.slice() };
})();
