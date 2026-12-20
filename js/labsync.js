/* =========================================================
   ☁️ 실험실·링크 모음 → 보관함(비공개 깃허브 저장소)에 같이 저장
   ---------------------------------------------------------
   · 보관함이 연결돼 있으면 정해둔 localStorage 값들을 파일 하나로 묶어서 올려요
       lab.json    갤러리·테두리·스티커·팔레트·최근 색·자주 쓰는 요소·스냅샷
       links.json  링크 모음
   · 페이지를 열 때 한 번 맞추고(더 최근에 고친 쪽이 이겨요), 고칠 때마다 잠시 뒤 올려요
   · 보관함이 없으면 그냥 이 브라우저에만 저장돼요
   ========================================================= */
const LabSync = (() => {
  function create(file, keys, { onPulled } = {}) {
    const STAMP = `sync.${file}.at`;
    const DEL = `sync.${file}.del`;   // 지운 항목 id 기록 (다른 기기에서 다시 살아나지 않게)
    const isList = v => Array.isArray(v) && v.length > 0 && v.every(x => x && typeof x === 'object' && x.id != null);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const has = () => typeof Vault !== 'undefined' && Vault.configured();
    let timer = null, quiet = false;
    const pack = () => { const o = { updatedAt: +store.get(STAMP, 0) || 0, _del: store.json(DEL, {}) || {} }; keys.forEach(k => { o[k] = store.json(k, null); }); return o; };
    function push() {
      if (!has()) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        Vault.update(file, () => pack(), `☁️ ${file}`, null).then(() => setStatus('☁️ 보관함에 저장됨')).catch(e => setStatus('⚠️ 보관함 저장 실패: ' + e.message, true));
      }, 1500);
    }
    // store.setJson 을 감싸서, 지켜보는 키가 바뀌면 시간 도장 + 업로드
    const orig = store.setJson.bind(store);
    store.setJson = (k, v) => {
      if (!quiet && keys.includes(k)) {   // 목록에서 빠진 id → 지운 기록
        const old = store.json(k, null);
        if (isList(old) && Array.isArray(v)) {
          const now = new Set(v.map(x => x && x.id)), gone = old.filter(x => !now.has(x.id));
          if (gone.length) { const d = store.json(DEL, {}) || {}; gone.forEach(x => d[x.id] = Date.now()); orig(DEL, d); }
        }
      }
      const ok = orig(k, v);
      if (!quiet && keys.includes(k)) { store.set(STAMP, String(Date.now())); push(); }
      return ok;
    };
    let statusEl = null;
    function setStatus(msg, bad) { if (statusEl) { statusEl.textContent = msg; statusEl.classList.toggle('bad', !!bad); } }
    async function sync(el) {
      statusEl = el || statusEl;
      if (!has()) { setStatus('🔌 보관함 미연결 · 이 브라우저에만 저장'); return; }
      setStatus('☁️ 보관함과 맞추는 중…');
      try {
        const r = await Vault.getJson(file);
        const mine = +store.get(STAMP, 0) || 0, theirs = r ? (r.data.updatedAt || 0) : 0;
        if (!r) { if (!mine) store.set(STAMP, String(Date.now())); push(); setStatus('☁️ 보관함에 올리는 중…'); return; }
        // 🤝 목록(id 있는 것)은 합치기: 이 기기에만 있는 것 + 보관함에만 있는 것 둘 다 남겨요 (지운 기록은 빼고)
        //    그 밖의 값은 예전처럼 더 최근에 고친 쪽이 이겨요
        const delAll = { ...(r.data._del || {}) };
        Object.entries(store.json(DEL, {}) || {}).forEach(([id, t]) => { delAll[id] = Math.max(delAll[id] || 0, t); });
        orig(DEL, delAll);
        const cloudNewer = theirs > mine;
        let pulled = false, needPush = false;
        quiet = true;
        keys.forEach(k => {
          const L = store.json(k, null), R = r.data[k] === undefined ? null : r.data[k];
          if (isList(L) || isList(R)) {
            const Ls = Array.isArray(L) ? L : [], Rs = Array.isArray(R) ? R : [];
            const [first, second] = cloudNewer ? [Rs, Ls] : [Ls, Rs];
            const seen = new Set(first.map(x => x && x.id));
            const merged = first.concat(second.filter(x => x && !seen.has(x.id))).filter(x => !(x && x.id != null && delAll[x.id]));
            if (!same(merged, L)) { store.setJson(k, merged); pulled = true; }
            if (!same(merged, R)) needPush = true;
          } else if (cloudNewer) { if (R !== null && !same(R, L)) { store.setJson(k, R); pulled = true; } }
          else if (!same(L, R)) needPush = true;
        });
        quiet = false;
        if (needPush) { store.set(STAMP, String(Date.now())); push(); setStatus(pulled ? '☁️ 보관함이랑 합쳤어요' : '☁️ 보관함에 올리는 중…'); }
        else { store.set(STAMP, String(Math.max(mine, theirs))); setStatus(pulled ? '☁️ 보관함에서 불러왔어요' : '☁️ 보관함과 같아요'); }
        if (pulled && onPulled) onPulled();
      } catch (e) { setStatus('⚠️ 보관함 연결 실패: ' + e.message, true); }
    }
    return { sync, push };
  }
  return { create };
})();
