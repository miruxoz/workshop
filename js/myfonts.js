/* =========================================================
   🔤 내 폰트 (비공개 저장소 workshop-fonts 에서 불러오기)
   · 폰트 파일은 비공개 저장소 workshop-fonts 의 fonts/ 폴더에 넣어요 (woff · woff2 · ttf · otf)
   · 🗂 보관함에 넣어 둔 토큰(localStorage 'vault.cfg')으로만 받아와요 → 토큰 없는 사람은 못 받아요
   · 글꼴 이름 = 파일 이름 (예: fonts/Haru.woff → font-family:"Haru")
   · fonts.json (저장소 맨 위, 없어도 돼요) 에서 글꼴마다 크기 보정·글자 범위를 정해요
       { "faces": [ { "family":"이름", "file":"파일", "sizeAdjust":"120%", "unicodeRange":"U+4E00-9FFF" } ] }
   · 한 번 받은 파일은 이 브라우저에 보관해 두고, 파일이 바뀌었을 때만 다시 받아요
   쓰는 법: <script src="js/myfonts.js"></script> 를 넣으면 저절로 불러와요
            불러오기가 끝나면 window 에 'myfonts' 이벤트 (e.detail = 글꼴 이름 목록)
            MyFonts.variant('이름', 1.1) → 크기를 1.1배 더 키운 같은 글꼴의 이름을 돌려줘요 (크기 비교용)
   ========================================================= */
(function () {
  const REPO = 'workshop-fonts', DIR = 'fonts', CACHE = 'myfonts-v1';
  const cfg = () => { try { return JSON.parse(localStorage.getItem('vault.cfg') || 'null') || {}; } catch (e) { return {}; } };
  const owner = () => cfg().owner || (location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : 'miruxoz');
  const api = (path, raw) => fetch(`https://api.github.com/repos/${owner()}/${REPO}/contents/${path}`, {
    headers: { Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', Authorization: `Bearer ${cfg().token}`, 'X-GitHub-Api-Version': '2022-11-28' },
    cache: 'no-store'
  });
  const loaded = [], bufs = {}, specs = {}, made = {};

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
  const desc = s => { const d = { display: 'swap' }; if (s.sizeAdjust) d.sizeAdjust = s.sizeAdjust; if (s.unicodeRange) d.unicodeRange = s.unicodeRange; return d; };
  async function addFace(family, buf, s) {
    const face = new FontFace(family, buf, desc(s));
    await face.load(); document.fonts.add(face);
  }

  /* 지난번 목록 (글꼴 이름·파일·sha 만 · 토큰 없음) → 다음에 열 때 바로 보관해 둔 파일로 붙여요 */
  const LS = 'myfonts.faces';
  const saved = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } };
  async function quick(list) {
    let box = null;
    try { box = await caches.open(CACHE); } catch (e) { return false; }
    const got = [];
    for (const s of list) {
      const hit = await box.match(`https://myfonts.local/${s.sha}`); if (!hit) return false;
      got.push([s, await hit.arrayBuffer()]);
    }
    for (const [s, buf] of got) {
      bufs[s.file] = buf;
      try { await addFace(s.family, buf, s); specs[s.family] = s; loaded.push(s.family); } catch (e) {}
    }
    return true;
  }

  async function fetchAll() {
    const r = await api(DIR);
    if (r.status === 404) return { ok: false, why: '저장소나 fonts 폴더를 못 찾았어요 (토큰에 workshop-fonts 읽기 권한이 있는지 확인)' };
    if (!r.ok) return { ok: false, why: `목록 받기 실패 (${r.status})` };
    const list = (await r.json()).filter(f => f.type === 'file' && /\.(woff2?|ttf|otf)$/i.test(f.name));
    let faces = [];
    try { const j = await api('fonts.json', true); if (j.ok) faces = (await j.json()).faces || []; } catch (e) {}
    // fonts.json 에 없는 파일은 파일 이름 그대로
    list.forEach(f => { if (!faces.some(x => x.file === f.name)) faces.push({ family: f.name.replace(/\.[^.]+$/, ''), file: f.name }); });
    const keep = [];
    for (const s of faces) {
      const f = list.find(x => x.name === s.file); if (!f) continue;
      const spec = { ...s, sha: f.sha }; keep.push(spec);
      const old = specs[s.family];
      if (old && old.sha === f.sha && old.sizeAdjust === s.sizeAdjust && old.unicodeRange === s.unicodeRange) continue;
      try {
        bufs[f.name] = (old && old.sha === f.sha && bufs[f.name]) || await fileBuf(f);
        await addFace(s.family, bufs[f.name], spec);
        specs[s.family] = spec; if (!loaded.includes(s.family)) loaded.push(s.family);
      } catch (e) { console.warn('🔤 내 폰트', s.family, e); }
    }
    try { localStorage.setItem(LS, JSON.stringify(keep)); } catch (e) {}
    return { ok: true, fonts: loaded.slice() };
  }

  async function load() {
    if (!cfg().token) return { ok: false, why: '토큰 없음 (🗂 보관함에서 연결해 주세요)' };
    const list = saved();
    if (list && list.length && await quick(list)) {
      fetchAll().catch(() => {});   // 바뀐 게 있나 뒤에서 살짝 확인
      return { ok: true, fonts: loaded.slice() };
    }
    return fetchAll();
  }

  /* 같은 글꼴을 크기만 k배 바꿔서 한 벌 더 (예: 1.1 → 기본 보정값 × 1.1) */
  function variant(family, k) {
    const s = specs[family]; if (!s || !bufs[s.file] || k === 1) return family;
    const name = `${family}__${Math.round(k * 100)}`;
    if (!made[name]) {
      const base = parseFloat(s.sizeAdjust) || 100;
      made[name] = addFace(name, bufs[s.file], { ...s, sizeAdjust: Math.round(base * k) + '%' }).catch(() => {});
    }
    return name;
  }

  const ready = load().catch(e => ({ ok: false, why: e.message })).then(res => {
    window.dispatchEvent(new CustomEvent('myfonts', { detail: res.fonts || [] }));
    if (!res.ok) console.info('🔤 내 폰트:', res.why);
    document.documentElement.classList.add('dk-fok');
    return res;
  });
  window.MyFonts = { ready, list: () => loaded.slice(), variant, made: n => made[n], spec: n => specs[n] || null };
})();
