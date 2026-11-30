/* Wrestler roster + character creator. Loaded after core.js and fighter.js. */
(() => {
  'use strict';

  const STORAGE_KEY = 'wrestling_3d_custom_roster_v1';
  const LEGACY_KEY = 'sd_custom_roster_v1';
  const MAX_ROSTER = 12;
  const STAT_KEYS = ['strength', 'speed', 'technical', 'toughness', 'charisma'];
  const DEFAULT_STATS = { strength: 75, speed: 75, technical: 75, toughness: 75, charisma: 75 };
  const clone = value => JSON.parse(JSON.stringify(value));
  const safeGet = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); return true; } catch (_) { return false; } };
  const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const validStat = value => Number.isFinite(Number(value)) && Number(value) >= 50 && Number(value) <= 100;
  const cleanText = (value, max) => String(value == null ? '' : value).trim().slice(0, max);
  const uniqueId = () => {
    let id;
    do {
      id = 'custom_' + (window.crypto && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
    } while (CHARS.some(ch => ch.id === id));
    return id;
  };

  function profileFromCharacter(ch) {
    const stat = ch.stat || { pw: .5, sp: .5, df: .5 };
    const toStat = value => { const n = Number(value); return Math.max(50, Math.min(100, Math.round(50 + (Number.isFinite(n) ? n : .5) * 50))); };
    return {
      id: String(ch.id),
      name: cleanText(ch.name, 32),
      nickname: cleanText(ch.nickname || 'Wrestler', 40),
      skinColor: validColor(ch.skin) ? ch.skin : '#d99b72',
      gearColor: validColor(ch.color) ? ch.color : '#ef4444',
      glbUrl: ch.glbUrl || '',
      stats: {
        strength: toStat(stat.pw),
        speed: toStat(stat.sp),
        technical: Number(ch.profileStats && ch.profileStats.technical) || 75,
        toughness: toStat(stat.df),
        charisma: Number(ch.profileStats && ch.profileStats.charisma) || 75
      },
      wins: Math.max(0, Number(ch.wins) || 0),
      losses: Math.max(0, Number(ch.losses) || 0)
    };
  }

  function validateProfile(input) {
    if (!input || typeof input !== 'object') return null;
    const id = cleanText(input.id, 80);
    const name = cleanText(input.name, 32);
    const nickname = cleanText(input.nickname, 40);
    const stats = input.stats || {};
    if (!id || !name || !nickname) return null;
    if (!validColor(input.skinColor) || !validColor(input.gearColor)) return null;
    if (!STAT_KEYS.every(key => validStat(stats[key]))) return null;
    const glbUrl = cleanText(input.glbUrl, 240);
    if (glbUrl && (!/^(\/?assets3d\/[a-z0-9_-]+\.glb)$/i.test(glbUrl) || glbUrl.includes('..'))) return null;
    return {
      id, name, nickname,
      skinColor: input.skinColor.toLowerCase(),
      gearColor: input.gearColor.toLowerCase(),
      glbUrl,
      stats: Object.fromEntries(STAT_KEYS.map(key => [key, Math.round(Number(stats[key]))])),
      wins: Math.max(0, Math.floor(Number(input.wins) || 0)),
      losses: Math.max(0, Math.floor(Number(input.losses) || 0))
    };
  }

  function readSavedProfiles() {
    let raw = safeGet(STORAGE_KEY);
    if (!raw) raw = safeGet(LEGACY_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.roster) ? parsed.roster : []);
      const seen = new Set();
      return list.map(validateProfile).filter(p => {
        if (!p || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      }).slice(0, MAX_ROSTER);
    } catch (_) {
      return [];
    }
  }

  const defaultCharacters = CHARS.slice();
  const defaultById = new Map(defaultCharacters.map(ch => [String(ch.id), ch]));
  const savedProfiles = readSavedProfiles();
  const savedById = new Map(savedProfiles.map(p => [p.id, p]));
  const basePersonality = clone((defaultCharacters[0] && defaultCharacters[0].perso) || {
    agg: 1, cdMul: 1, taunt: .08, wpn: 1, wpUse: 1, retreatMul: 1, rev: .05, blk: 1,
    circle: 1, erratic: 1,
    w: { punch: 1, kick: 1, upper: 1, hb: 1, fly: 1, slam: 1, grab: 1 },
    tw: { suplex: 1, ddt: 1, pslam: 1, side: 1 }
  });

  function personalityFor(stats) {
    const p = clone(basePersonality);
    const strength = (stats.strength - 50) / 50;
    const speed = (stats.speed - 50) / 50;
    const technical = (stats.technical - 50) / 50;
    const charisma = (stats.charisma - 50) / 50;
    p.agg = .88 + speed * .28;
    p.cdMul = 1.12 - speed * .24;
    p.blk = .82 + stats.toughness / 100 * .32;
    p.rev = .03 + technical * .22;
    p.taunt = .025 + charisma * .16;
    p.w.slam = .8 + strength * .8;
    p.w.upper = .8 + strength * .45;
    p.w.punch = 1 + speed * .25;
    p.w.kick = 1 + speed * .25;
    p.tw.pslam = .8 + strength * .65;
    return p;
  }

  function applyProfile(profile, existing, index) {
    const p = validateProfile(profile);
    if (!p) return null;
    const ch = existing || {};
    const head = ch.head || DATA.f[(index || 0) % DATA.f.length] || DATA.f[0];
    ch.id = p.id;
    ch.name = p.name.toUpperCase();
    ch.nickname = p.nickname;
    ch.skin = p.skinColor;
    ch.color = p.gearColor;
    ch.head = head;
    ch.img = ch.img || loadImg(head);
    ch.glbUrl = p.glbUrl || '';
    ch.profileStats = { ...p.stats };
    ch.wins = p.wins;
    ch.losses = p.losses;
    ch.stat = {
      pw: (p.stats.strength - 50) / 50,
      sp: (p.stats.speed - 50) / 50,
      df: (p.stats.toughness - 50) / 50
    };
    ch.perso = personalityFor(p.stats);
    return ch;
  }

  function makeProfileList() {
    const result = [];
    defaultCharacters.forEach((ch, i) => {
      const base = profileFromCharacter(ch);
      const saved = savedById.get(base.id);
      result.push(saved ? validateProfile({ ...base, ...saved, stats: { ...base.stats, ...saved.stats } }) : base);
    });
    savedProfiles.forEach(p => {
      if (!defaultById.has(p.id) && result.length < MAX_ROSTER) result.push(p);
    });
    return result.filter(Boolean);
  }

  let profiles = makeProfileList();
  function syncCharacters() {
    const selectedId = CHARS[sel] && String(CHARS[sel].id);
    const selectedId2 = CHARS[sel2] && String(CHARS[sel2].id);
    const old = new Map(CHARS.map(ch => [String(ch.id), ch]));
    const next = [];
    profiles.forEach((profile, i) => {
      const original = defaultById.get(profile.id);
      const current = old.get(profile.id) || original;
      const ch = applyProfile(profile, current, i);
      if (ch) next.push(ch);
    });
    CHARS.splice(0, CHARS.length, ...next);
    const nextSel = next.findIndex(ch => String(ch.id) === selectedId);
    const nextSel2 = next.findIndex(ch => String(ch.id) === selectedId2);
    sel = nextSel >= 0 ? nextSel : 0;
    sel2 = nextSel2 >= 0 ? nextSel2 : Math.min(1, CHARS.length - 1);
    if (window.refreshRosterUI) window.refreshRosterUI();
    if (window.refreshNetRoster) window.refreshNetRoster();
  }

  function saveProfiles() {
    const payload = { version: 1, roster: profiles };
    return safeSet(STORAGE_KEY, JSON.stringify(payload));
  }

  function cloneProfile(p) {
    return { ...p, stats: { ...p.stats } };
  }

  function makeEditor() {
    const overlay = document.createElement('div');
    overlay.id = 'wrestler-editor';
    overlay.className = 'wce-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `
      <section class="wce-panel" role="dialog" aria-modal="true" aria-labelledby="wce-title">
        <header class="wce-header">
          <div><div class="wce-kicker">WRESTLER ROSTER & CREATOR</div><h2 id="wce-title">إنشاء وتعديل المصارعين</h2></div>
          <button type="button" class="wce-icon" data-action="close" aria-label="إغلاق">×</button>
        </header>
        <section class="wce-hero" aria-label="معاينة المصارع">
          <div class="wce-avatar-wrap"><canvas class="wce-preview-3d" id="wce-preview-canvas" width="360" height="360" aria-label="معاينة ثلاثية الأبعاد للمصارع"></canvas><span class="wce-avatar-tag">LIVE 3D PREVIEW</span></div>
          <div class="wce-hero-copy"><span class="wce-overline">FIGHTER PROFILE</span><strong id="wce-preview-name">NEW STAR</strong><span id="wce-preview-nick">Rising Contender</span><div class="wce-hero-meta"><span id="wce-preview-record">0W — 0L</span><span class="wce-rating-pill" id="wce-preview-rating">OVR 75</span></div></div>
          <div class="wce-hero-mark">W</div>
        </section>
        <div class="wce-toolbar">
          <label class="wce-field wce-select-field"><span>اختار مصارع</span><select id="wce-select"></select></label>
          <div class="wce-actions-top">
            <button type="button" class="wce-btn wce-secondary" data-action="new">+ جديد</button>
            <button type="button" class="wce-btn wce-secondary" data-action="duplicate">نسخ</button>
            <button type="button" class="wce-btn wce-danger" data-action="delete">حذف</button>
          </div>
        </div>
        <div class="wce-grid">
          <label class="wce-field"><span>اسم المصارع</span><input id="wce-name" maxlength="32" autocomplete="off"></label>
          <label class="wce-field"><span>اللقب</span><input id="wce-nickname" maxlength="40" autocomplete="off"></label>
          <label class="wce-field"><span>لون البشرة</span><input id="wce-skin" type="color" value="#d99b72"></label>
          <label class="wce-field"><span>لون الملابس</span><input id="wce-gear" type="color" value="#ef4444"></label>
          <label class="wce-field wce-wide"><span>مسار موديل GLB (اختياري)</span><input id="wce-glb" placeholder="assets3d/my-wrestler.glb" autocomplete="off"></label>
        </div>
        <div class="wce-stats">
          <div class="wce-stats-head"><strong>قدرات المصارع</strong><span id="wce-rating">OVR 75</span></div>
          <div class="wce-stat-grid">
            <label class="wce-stat"><span>STR <b id="wce-v-strength">75</b></span><input id="wce-strength" type="range" min="50" max="100" value="75"></label>
            <label class="wce-stat"><span>SPD <b id="wce-v-speed">75</b></span><input id="wce-speed" type="range" min="50" max="100" value="75"></label>
            <label class="wce-stat"><span>TECH <b id="wce-v-technical">75</b></span><input id="wce-technical" type="range" min="50" max="100" value="75"></label>
            <label class="wce-stat"><span>TOUGH <b id="wce-v-toughness">75</b></span><input id="wce-toughness" type="range" min="50" max="100" value="75"></label>
            <label class="wce-stat"><span>CHAR <b id="wce-v-charisma">75</b></span><input id="wce-charisma" type="range" min="50" max="100" value="75"></label>
          </div>
          <div class="wce-record"><span>انتصارات: <b id="wce-wins">0</b></span><span>هزائم: <b id="wce-losses">0</b></span><span id="wce-glb-note">معاينة 3D حية باستخدام موديل اللعبة الأساسي؛ استيراد موديل مستقل لكل مصارع مرحلة لاحقة.</span></div>
        </div>
        <p class="wce-error" id="wce-error" role="alert"></p>
        <footer class="wce-footer">
          <button type="button" class="wce-btn wce-primary" data-action="save">حفظ المصارع</button>
          <button type="button" class="wce-btn wce-secondary" data-action="close">إلغاء</button>
        </footer>
      </section>`;
    document.body.appendChild(overlay);

    const $ = id => overlay.querySelector('#wce-' + id);
    let selectedId = profiles[0] && profiles[0].id;
    let draft = null;
    let draftIsNew = false;
    let returnFocus = null;

    function updateRating() {
      const values = STAT_KEYS.map(k => Number($(k).value));
      STAT_KEYS.forEach(k => { $('v-' + k).textContent = $(k).value; });
      const rating = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
      $('rating').textContent = 'OVR ' + rating;
      $('preview-rating').textContent = 'OVR ' + rating;
      updatePreview();
    }
    function updatePreview() {
      const name = cleanText($('name').value, 32) || 'NEW STAR';
      const nick = cleanText($('nickname').value, 40) || 'Rising Contender';
      $('preview-name').textContent = name.toUpperCase();
      $('preview-nick').textContent = nick;
      $('preview-record').textContent = (draft ? draft.wins : 0) + 'W — ' + (draft ? draft.losses : 0) + 'L';
    }
    function sync3DPreview() {
      const r3d = window.R3D;
      if (!r3d) return;
      const character = CHARS.find(ch => String(ch.id) === String(selectedId)) || {};
      r3d.attachRosterPreviewCanvas && r3d.attachRosterPreviewCanvas($('preview-canvas'));
      r3d.setRosterPreview && r3d.setRosterPreview({
        id: draft && draft.id || selectedId || 'preview',
        name: cleanText($('name').value, 32) || 'NEW STAR',
        skinColor: $('skin').value || '#d99b72',
        gearColor: $('gear').value || '#ef4444',
        img: character.img || null
      });
    }
    function refreshSelect() {
      const select = $('select');
      select.replaceChildren();
      profiles.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = p.name + ' — ' + p.nickname;
        select.appendChild(option);
      });
      if (draftIsNew && draft) {
        const option = document.createElement('option');
        option.value = draft.id;
        option.textContent = draft.name + ' — ' + draft.nickname + ' (غير محفوظ)';
        select.appendChild(option);
      }
      select.value = selectedId || '';
    }
    function loadDraft(id) {
      const source = profiles.find(p => p.id === id) || profiles[0];
      if (!source) return;
      draft = cloneProfile(source);
      draftIsNew = false;
      selectedId = source.id;
      refreshSelect();
      $('name').value = draft.name;
      $('nickname').value = draft.nickname;
      $('skin').value = draft.skinColor;
      $('gear').value = draft.gearColor;
      $('glb').value = draft.glbUrl || '';
      STAT_KEYS.forEach(k => { $(k).value = draft.stats[k]; });
      $('wins').textContent = draft.wins;
      $('losses').textContent = draft.losses;
      $('error').textContent = '';
      updateRating();
      updatePreview();
      sync3DPreview();
      const del = overlay.querySelector('[data-action="delete"]');
      del.disabled = defaultById.has(draft.id);
    }
    function readDraft() {
      const raw = {
        ...draft,
        name: cleanText($('name').value, 32).toUpperCase(),
        nickname: cleanText($('nickname').value, 40),
        skinColor: $('skin').value,
        gearColor: $('gear').value,
        glbUrl: cleanText($('glb').value, 240),
        stats: Object.fromEntries(STAT_KEYS.map(k => [k, Number($(k).value)]))
      };
      return validateProfile(raw);
    }
    function showError(message) { $('error').textContent = message; }
    function open() {
      if (typeof scene !== 'undefined' && scene !== 'menu') {
        window.alert('ارجع للقائمة الرئيسية قبل تعديل قائمة المصارعين.');
        return;
      }
      returnFocus = document.activeElement;
      overlay.hidden = false;
      if (window.R3D && !window.R3D.ready && !window.R3D._initRequested && window.R3D.init) {
        const gameCanvas = document.getElementById('c3');
        if (gameCanvas) { window.R3D._initRequested = true; window.R3D.init(gameCanvas); }
      }
      if (window.R3D && window.R3D.attachRosterPreviewCanvas) window.R3D.attachRosterPreviewCanvas($('preview-canvas'));
      loadDraft(selectedId);
      $('name').focus();
    }
    function close() {
      overlay.hidden = true;
      if (window.R3D && window.R3D.clearRosterPreview) window.R3D.clearRosterPreview();
      if (window.R3D && window.R3D.attachRosterPreviewCanvas) window.R3D.attachRosterPreviewCanvas(null);
      draft = null;
      draftIsNew = false;
      if (returnFocus && returnFocus.focus) returnFocus.focus();
    }
    function save() {
      const next = readDraft();
      if (!next) { showError('راجع الاسم واللقب والألوان والإحصائيات. كل قدرة لازم تكون بين 50 و100.'); return; }
      if (next.glbUrl && (!/^(\/?assets3d\/[a-z0-9_-]+\.glb)$/i.test(next.glbUrl) || next.glbUrl.includes('..'))) {
        showError('مسار GLB غير صالح. استخدم ملفًا محليًا مثل assets3d/my-wrestler.glb.'); return;
      }
      const index = profiles.findIndex(p => p.id === selectedId);
      if (draftIsNew) {
        if (index >= 0) { showError('معرّف المصارع مستخدم بالفعل.'); return; }
        profiles.push(next);
      } else {
        if (index < 0) return;
        profiles[index] = next;
      }
      if (!saveProfiles()) {
        if (draftIsNew) profiles = profiles.filter(p => p.id !== next.id);
        else if (index >= 0) profiles[index] = draft;
        showError('تعذر الحفظ في مساحة التخزين لهذا المتصفح.'); return;
      }
      selectedId = next.id;
      syncCharacters();
      close();
    }
    function createNew(copyCurrent) {
      if (profiles.length >= MAX_ROSTER) { showError('وصلت للحد الأقصى: 12 مصارعًا. احذف مصارعًا مخصصًا أولًا.'); return; }
      const source = copyCurrent && draft ? draft : {
        name: 'NEW STAR', nickname: 'Rising Contender', skinColor: '#d99b72',
        gearColor: '#3b82f6', glbUrl: '', stats: { ...DEFAULT_STATS }, wins: 0, losses: 0
      };
      const newId = uniqueId();
      const created = { ...cloneProfile({ ...source, id: newId }), id: newId };
      created.name = copyCurrent ? source.name + ' COPY' : 'NEW STAR';
      created.nickname = copyCurrent ? source.nickname : 'Rising Contender';
      created.wins = 0; created.losses = 0;
      draft = created;
      draftIsNew = true;
      selectedId = created.id;
      refreshSelect();
      $('name').value = draft.name;
      $('nickname').value = draft.nickname;
      $('skin').value = draft.skinColor;
      $('gear').value = draft.gearColor;
      $('glb').value = draft.glbUrl || '';
      STAT_KEYS.forEach(k => { $(k).value = draft.stats[k]; });
      $('wins').textContent = '0';
      $('losses').textContent = '0';
      $('error').textContent = '';
      updateRating();
      updatePreview();
      sync3DPreview();
      overlay.querySelector('[data-action="delete"]').disabled = false;
    }
    function removeCurrent() {
      if (!draft || defaultById.has(draft.id)) return;
      if (draftIsNew) { loadDraft(profiles[0].id); return; }
      if (profiles.length <= 2) { showError('لازم تسيب مصارعين على الأقل.'); return; }
      if (!window.confirm('متأكد إنك عايز تحذف المصارع ده؟')) return;
      const removed = profiles.find(p => p.id === selectedId);
      profiles = profiles.filter(p => p.id !== selectedId);
      const previousId = selectedId;
      selectedId = profiles[0].id;
      if (!saveProfiles()) {
        profiles.push(removed);
        selectedId = previousId;
        showError('تعذر حفظ التغييرات.');
        return;
      }
      syncCharacters();
      loadDraft(selectedId);
    }

    overlay.addEventListener('click', event => {
      const action = event.target.closest('[data-action]');
      if (action) {
        const name = action.dataset.action;
        if (name === 'close') close();
        if (name === 'save') save();
        if (name === 'new') createNew(false);
        if (name === 'duplicate') createNew(true);
        if (name === 'delete') removeCurrent();
      } else if (event.target === overlay) close();
    });
    $('select').addEventListener('change', () => loadDraft($('select').value));
    STAT_KEYS.forEach(k => $(k).addEventListener('input', updateRating));
    ['name','nickname'].forEach(k => $(k).addEventListener('input', updatePreview));
    ['skin','gear'].forEach(k => $(k).addEventListener('input', () => { updatePreview(); sync3DPreview(); }));
    document.addEventListener('keydown', event => {
      if (!overlay.hidden && event.key === 'Escape') { event.preventDefault(); close(); }
    });
    return { open, close, isOpen: () => !overlay.hidden };
  }

  profiles = makeProfileList();
  syncCharacters();
  const editor = makeEditor();
  const openButton = document.getElementById('t_roster');
  if (openButton) openButton.addEventListener('click', () => editor.open());

  window.openCharacterCreator = () => editor.open();
  window.closeCharacterCreator = () => editor.close();
  window.getWrestlerRoster = () => profiles.map(cloneProfile);
  window.getWrestlerProfile = id => {
    const saved = profiles.find(item => item.id === String(id));
    if (saved) return cloneProfile(saved);
    const character = CHARS.find(item => String(item.id) === String(id));
    return character ? profileFromCharacter(character) : null;
  };
  window.ensureNetworkWrestler = input => {
    const profile = validateProfile(input);
    if (!profile) return -1;
    const same = ch => {
      const current = profileFromCharacter(ch);
      return current.name === profile.name && current.skinColor === profile.skinColor &&
        current.gearColor === profile.gearColor &&
        STAT_KEYS.every(key => current.stats[key] === profile.stats[key]);
    };
    let index = CHARS.findIndex(ch => String(ch.id) === profile.id);
    if (index >= 0 && same(CHARS[index])) return index;
    if (index >= 0) profile.id = 'net_' + profile.id;
    index = CHARS.findIndex(ch => String(ch.id) === profile.id);
    if (index >= 0) { applyProfile(profile, CHARS[index], index); return index; }
    const character = applyProfile(profile, null, CHARS.length);
    if (!character) return -1;
    CHARS.push(character);
    if (window.refreshRosterUI) window.refreshRosterUI();
    if (window.refreshNetRoster) window.refreshNetRoster();
    return CHARS.length - 1;
  };
  window.recordWrestlerResult = (character, won) => {
    if (!character) return;
    const p = profiles.find(item => item.id === String(character.id));
    if (!p) return;
    if (won) p.wins++; else p.losses++;
    saveProfiles();
  };
  window.refreshRosterUI = () => {
    if (typeof ptMenuRefresh === 'function') ptMenuRefresh();
  };
  window.rosterGridPosition = index => {
    const rows = Math.max(1, Math.ceil(CHARS.length / 4));
    const compact = rows > 3;
    const spacing = compact ? 65 : 95;
    const startY = compact ? 180 : 185;
    return { x: 120 + (index % 4) * 240, y: startY + Math.floor(index / 4) * spacing, compact };
  };
})();