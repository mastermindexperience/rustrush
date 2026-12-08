(() => {
  const LEVELS = window.RUST_LEVELS || [];
  const PRESETS = window.RUST_SANDBOX_PRESETS || [];
  const PROBLEMS = window.RUSTCODE_PROBLEMS || [];
  const SPRINT_DAYS = window.SPRINT_14_DAYS || [];

  const SYMBOLS = ["let ", "mut ", "fn ", "println!(\"\");", "{}", "{:?}", "&", "&mut ", "-> ", "::", ";", "match ", "vec![]", ".iter()", ".unwrap_or()"];
  const QUICK_QUESTIONS = [
    "Дай лёгкую наводку, не пиши готовый код!",
    "Объясни Ownership (&T и &mut T) на мемах",
    "Tokio vs Axum vs Tauri — что выбрать?",
    "Какие плагины поставить в VS Code для Rust?"
  ];

  const hasAndroidBridge = () => typeof window.RustBridge !== 'undefined';
  const hasPcBridge = () => typeof window.pcBridgeCall === 'function';
  const hasBridge = () => hasAndroidBridge() || hasPcBridge();

  let androidAsyncSeq = 1;
  const androidAsyncPending = new Map();
  window.__androidAsyncResolve = function (reqId, jsonStr) {
    const cb = androidAsyncPending.get(reqId);
    if (!cb) return;
    androidAsyncPending.delete(reqId);
    try {
      cb(JSON.parse(jsonStr));
    } catch (_) {
      cb({ ok: false, message: 'Ошибка ответа Android' });
    }
  };

  async function callBridge(method, ...args) {
    if (hasPcBridge()) {
      const res = await window.pcBridgeCall(method, ...args);
      return res;
    }
    if (hasAndroidBridge()) {
      const asyncMap = {
        googleSignIn: 'googleSignInAsync',
        googlePullProgress: 'googlePullProgressAsync',
        googlePushProgress: 'googlePushProgressAsync',
        testAiKey: 'testAiKeyAsync',
        askAiTts: 'askAiTtsAsync',
        lanSyncPush: 'lanSyncPushAsync'
      };
      const asyncFn = asyncMap[method];
      if (asyncFn && typeof window.RustBridge[asyncFn] === 'function') {
        return new Promise(resolve => {
          const id = androidAsyncSeq++;
          androidAsyncPending.set(id, resolve);
          window.RustBridge[asyncFn](id, ...args);
        });
      }
      if (typeof window.RustBridge[method] === 'function') {
        const raw = window.RustBridge[method](...args);
        if (typeof raw === 'string' && (method === 'googleGetStatus' || method === 'googleSignOut')) {
          try { return JSON.parse(raw); } catch (_) {}
        }
        return raw;
      }
    }
    return null;
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function loadProgress() {
    try {
      const raw = hasAndroidBridge()
        ? window.RustBridge.loadProgress()
        : localStorage.getItem('rustrush_prog');
      const p = raw ? JSON.parse(raw) : {};
      return {
        xp: Number(p.xp) || 0,
        done: Array.isArray(p.done) ? p.done : [],
        arenaDone: Array.isArray(p.arenaDone) ? p.arenaDone : [],
        levelId: Number.isInteger(p.levelId) ? p.levelId : 0,
        taskIdx: Number.isInteger(p.taskIdx) ? p.taskIdx : 0,
        arenaId: typeof p.arenaId === 'string' ? p.arenaId : (PROBLEMS[0]?.id || 'rc_001'),
        sprintStartMs: Number(p.sprintStartMs) || Date.now(),
        dailyCounts: (p.dailyCounts && typeof p.dailyCounts === 'object') ? p.dailyCounts : {},
        streak: Number(p.streak) || 1,
        lastActiveDate: typeof p.lastActiveDate === 'string' ? p.lastActiveDate : todayStr(),
        notifyEnabled: Boolean(p.notifyEnabled),
        notifyHour: Number.isInteger(p.notifyHour) ? p.notifyHour : 19,
        notifyMin: Number.isInteger(p.notifyMin) ? p.notifyMin : 0,
        apiKey: typeof p.apiKey === 'string' ? p.apiKey : '',
        syncApiKey: p.syncApiKey !== false,
        ttsVoice: typeof p.ttsVoice === 'string' ? p.ttsVoice : '',
        lanSyncUrl: typeof p.lanSyncUrl === 'string' ? p.lanSyncUrl : '',
        savedAtMs: Number(p.savedAtMs) || Date.now(),
        chat: Array.isArray(p.chat) ? p.chat : [
          { role: 'bot', text: 'Привет! Теперь у тебя есть видео-разборы, 120 задач в Арене, 14-дневный Спринт и облачная синхронизация через Google! Если тупишь — жми «💡 Наводка» или «✦ Натолкни».' }
        ]
      };
    } catch (_) {
      return {
        xp: 0, done: [], arenaDone: [], levelId: 0, taskIdx: 0, arenaId: 'rc_001',
        sprintStartMs: Date.now(), dailyCounts: {}, streak: 1, lastActiveDate: todayStr(),
        notifyEnabled: false, notifyHour: 19, notifyMin: 0, apiKey: '', syncApiKey: true,
        ttsVoice: '', lanSyncUrl: '', savedAtMs: Date.now(), chat: []
      };
    }
  }

  let prog = loadProgress();
  let lastCompilerErr = '';
  let lastArenaErr = '';
  let tracerTimer = null;
  let tracerStepIdx = 0;
  let videoTimer = null;
  let videoSceneIdx = 0;
  let videoSpeed = 1;
  let videoVoiceOn = false;
  let theoryMode = 'all';
  let arenaHintLevel = 0;
  let arenaDiffFilter = 'Все';
  let arenaTagFilter = 'Все';
  let googleState = { signedIn: false, email: '', name: '', clientId: '', hasClientSecret: false, lastSyncMs: 0 };
  let autoSyncTimer = null;

  function saveProgress(skipCloud = false) {
    prog.savedAtMs = Date.now();
    const raw = JSON.stringify(prog);
    try {
      localStorage.setItem('rustrush_prog', raw);
      if (hasBridge()) callBridge('saveProgress', raw);
    } catch (_) {}
    if (!skipCloud && googleState.signedIn) {
      clearTimeout(autoSyncTimer);
      autoSyncTimer = setTimeout(() => {
        syncWithGoogleAccount(true);
      }, 3000);
    }
  }

  function recordDailySolve() {
    const t = todayStr();
    if (prog.lastActiveDate !== t) {
      const prev = new Date(prog.lastActiveDate);
      const cur = new Date(t);
      const diffDays = Math.round((cur - prev) / 86400000);
      prog.streak = diffDays === 1 ? (prog.streak + 1) : 1;
      prog.lastActiveDate = t;
    }
    prog.dailyCounts[t] = (prog.dailyCounts[t] || 0) + 1;
    saveProgress();
  }

  // Scroll Progress + Scroll-Reveal
  const mainScroll = document.getElementById('main-scroll');
  const progressLine = document.getElementById('scroll-progress-line');
  mainScroll.addEventListener('scroll', () => {
    const max = mainScroll.scrollHeight - mainScroll.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.round((mainScroll.scrollTop / max) * 100)) : 0;
    progressLine.style.width = `${pct}%`;
  }, { passive: true });

  const revealObserver = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { root: mainScroll, threshold: 0.05 })
    : null;

  function observeReveal(el, delayMs = 0) {
    el.classList.add('reveal-card');
    if (delayMs) el.style.transitionDelay = `${delayMs}ms`;
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add('is-visible');
  }

  let tabs = [];
  let panels = [];

  let activeAudio = null;
  let ttsSpeakSeq = 0;
  const ttsAudioCache = new Map();

  function stopVideoPlay() {
    ttsSpeakSeq++;
    if (videoTimer) {
      clearTimeout(videoTimer);
      videoTimer = null;
    }
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (_) {}
      activeAudio = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
    if (hasAndroidBridge() && typeof window.RustBridge.nativeTtsStop === 'function') {
      try { window.RustBridge.nativeTtsStop(); } catch (_) {}
    }
    const btn = document.getElementById('btn-vid-play');
    if (btn) btn.textContent = '▶ Смотреть';
  }

  function stopTracerPlay() {
    if (tracerTimer) {
      clearInterval(tracerTimer);
      tracerTimer = null;
    }
    const playBtn = document.getElementById('btn-tracer-play');
    if (playBtn) playBtn.textContent = '▶ Оживить';
  }

  function selectTab(tabId) {
    if (tabId !== 'tab-lesson') {
      stopTracerPlay();
      stopVideoPlay();
    }
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.id === tabId)));
    const activeTab = tabs.find(t => t.id === tabId);
    const targetPanel = activeTab ? activeTab.dataset.tab : 'panel-map';
    panels.forEach(p => { p.hidden = p.id !== targetPanel; });
    mainScroll.scrollTop = 0;
    progressLine.style.width = '0%';
    if (tabId === 'tab-sprint') renderSprint();
  }

  window.__registerDynamicTabs = function () {
    tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
    tabs.forEach(t => {
      if (t.dataset.boundTab) return;
      t.dataset.boundTab = '1';
      t.addEventListener('click', () => selectTab(t.id));
    });
  };
  window.__registerDynamicTabs();

  window.selectRustTab = name => {
    if (name === 'arena') selectTab('tab-arena');
    else if (name === 'sprint') selectTab('tab-sprint');
    else if (name === 'mentor') selectTab('tab-mentor');
  };

  document.getElementById('btn-top-sandbox').addEventListener('click', () => {
    selectTab('tab-mentor');
    setAiSandboxView('sandbox');
  });
  document.getElementById('jump-arena').addEventListener('click', () => selectTab('tab-arena'));
  document.getElementById('jump-sprint').addEventListener('click', () => selectTab('tab-sprint'));
  document.getElementById('jump-crates').addEventListener('click', () => openLesson(8, 0, 'theory'));
  document.getElementById('jump-ide').addEventListener('click', () => openLesson(9, 0, 'theory'));

  window.handleBack = () => {
    const solveView = document.getElementById('arena-solve-view');
    const arenaPanel = document.getElementById('panel-arena');
    if (!arenaPanel.hidden && !solveView.hidden) {
      showArenaList();
      return true;
    }
    const cur = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    if (cur && cur.id !== 'tab-map') {
      selectTab('tab-map');
      return true;
    }
    return false;
  };

  function getRank(xp) {
    if (xp >= 4000) return 'Грандмастер Ferris 🦀';
    if (xp >= 2200) return 'Архитектор Cargo';
    if (xp >= 1000) return 'Капитан Borrow';
    if (xp >= 450) return 'Инженер Rust';
    if (xp >= 150) return 'Кадет Cargo';
    return 'Юнга Cargo';
  }

  function renderHeader() {
    document.getElementById('xp-pill').textContent = `${prog.xp} XP`;
    document.getElementById('rank-label').textContent = `${getRank(prog.xp)} • 🔥 ${prog.streak} дн.`;
    const totalCourse = LEVELS.reduce((acc, lvl) => acc + lvl.tasks.length, 0);
    const totalAll = totalCourse + PROBLEMS.length;
    const solvedAll = prog.done.length + prog.arenaDone.length;
    const pct = totalAll ? Math.round((solvedAll / totalAll) * 100) : 0;
    document.getElementById('progress-ratio').textContent = `${solvedAll} / ${totalAll} всего`;
    document.getElementById('progress-fill').style.width = `${pct}%`;
  }

  function renderMap() {
    renderHeader();
    const box = document.getElementById('levels-container');
    box.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const card = document.createElement('div');
      card.className = 'level-card';
      observeReveal(card, Math.min(idx * 35, 200));

      const solvedInLvl = lvl.tasks.filter(t => prog.done.includes(t.id)).length;
      card.innerHTML = `
        <div class="level-head">
          <span class="badge">${lvl.badge}</span>
          <span class="muted">${solvedInLvl} / ${lvl.tasks.length}</span>
        </div>
        <h2 class="level-title">${lvl.title}</h2>
        <p class="muted">${lvl.subtitle}</p>
        <div class="task-chip-list"></div>
      `;

      const list = card.querySelector('.task-chip-list');
      const theoryBtn = document.createElement('button');
      theoryBtn.type = 'button';
      theoryBtn.className = 'task-row-btn';
      theoryBtn.innerHTML = `<span>📖 Теория и анимация разбора</span><span>→</span>`;
      theoryBtn.addEventListener('click', () => openLesson(lvl.id, 0, 'theory'));
      list.appendChild(theoryBtn);

      lvl.tasks.forEach((t, tIdx) => {
        const isDone = prog.done.includes(t.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `task-row-btn ${isDone ? 'is-done' : ''}`;
        btn.innerHTML = `<span>${isDone ? '✅' : '🦀'} ${t.title}</span><span class="muted">+${t.xp} XP</span>`;
        btn.addEventListener('click', () => openLesson(lvl.id, tIdx, 'task'));
        list.appendChild(btn);
      });

      box.appendChild(card);
    });
  }

  function setSubView(mode) {
    if (mode !== 'theory') {
      stopTracerPlay();
      stopVideoPlay();
    }
    document.getElementById('sub-btn-theory').classList.toggle('is-active', mode === 'theory');
    document.getElementById('sub-btn-task').classList.toggle('is-active', mode === 'task');
    document.getElementById('view-theory').hidden = mode !== 'theory';
    document.getElementById('view-task').hidden = mode !== 'task';
  }

  document.getElementById('sub-btn-theory').addEventListener('click', () => setSubView('theory'));
  document.getElementById('sub-btn-task').addEventListener('click', () => setSubView('task'));
  document.getElementById('btn-go-task').addEventListener('click', () => setSubView('task'));

  function getCurrentLevel() {
    return LEVELS.find(l => l.id === prog.levelId) || LEVELS[0];
  }

  function getCurrentTask() {
    const lvl = getCurrentLevel();
    return lvl.tasks[prog.taskIdx] || lvl.tasks[0];
  }

  function openLesson(levelId, taskIdx, mode) {
    prog.levelId = levelId;
    prog.taskIdx = taskIdx;
    saveProgress();
    renderLesson();
    setSubView(mode);
    selectTab('tab-lesson');
  }

  function renderTracerStep(trace, idx) {
    if (!trace || !trace.steps.length) return;
    tracerStepIdx = idx % trace.steps.length;
    const step = trace.steps[tracerStepIdx];

    document.querySelectorAll('#tracer-code .tracer-line').forEach((el, i) => {
      el.classList.toggle('is-active', i === step.line);
    });

    const statePill = document.getElementById('tracer-state');
    statePill.textContent = `Шаг ${tracerStepIdx + 1}/${trace.steps.length}: ${step.state}`;
    statePill.style.animation = 'none';
    void statePill.offsetWidth;
    statePill.style.animation = '';

    document.getElementById('tracer-note').textContent = step.note;
    const outBox = document.getElementById('tracer-out');
    if (step.out) {
      outBox.hidden = false;
      outBox.textContent = `> Вывод терминала: ${step.out}`;
    } else {
      outBox.hidden = true;
    }
  }

  function renderTracer(lvl) {
    stopTracerPlay();
    const box = document.getElementById('tracer-box');
    const trace = lvl.trace;
    if (!trace) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    document.getElementById('tracer-title').textContent = `▶ ${trace.title}`;
    const codeWrap = document.getElementById('tracer-code');
    codeWrap.innerHTML = '';
    trace.lines.forEach((txt, idx) => {
      const row = document.createElement('div');
      row.className = 'tracer-line';
      row.textContent = `${String(idx + 1).padStart(2, ' ')} | ${txt}`;
      codeWrap.appendChild(row);
    });
    renderTracerStep(trace, 0);
  }

  document.getElementById('btn-tracer-step').addEventListener('click', () => {
    stopTracerPlay();
    const trace = getCurrentLevel().trace;
    if (trace) renderTracerStep(trace, tracerStepIdx + 1);
  });

  document.getElementById('btn-tracer-play').addEventListener('click', () => {
    const trace = getCurrentLevel().trace;
    if (!trace) return;
    const btn = document.getElementById('btn-tracer-play');
    if (tracerTimer) {
      stopTracerPlay();
      return;
    }
    btn.textContent = '⏸ Пауза';
    renderTracerStep(trace, tracerStepIdx + 1);
    tracerTimer = setInterval(() => renderTracerStep(trace, tracerStepIdx + 1), 1700);
  });

  function applyTheoryMode() {
    const vp = document.getElementById('video-player');
    const tb = document.getElementById('theory-blocks');
    const tr = document.getElementById('tracer-box');
    const tc = document.getElementById('theory-cards');
    const lvl = getCurrentLevel();
    if (vp) vp.hidden = (theoryMode === 'text') || !lvl.video;
    if (tb) tb.hidden = (theoryMode === 'video');
    if (tc) tc.hidden = (theoryMode === 'video');
    if (tr) tr.hidden = (theoryMode === 'video') || !lvl.trace;
    if (theoryMode === 'text') stopVideoPlay();
    document.querySelectorAll('#theory-mode-bar [data-tmode]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tmode === theoryMode);
    });
  }

  document.getElementById('theory-mode-bar').addEventListener('click', e => {
    const btn = e.target.closest('[data-tmode]');
    if (!btn) return;
    theoryMode = btn.dataset.tmode;
    applyTheoryMode();
  });

  const GEMINI_VOICES = [
    { id: 'gemini:Puck', label: '🧠 Нейро-диктор: Puck (живой мужской)' },
    { id: 'gemini:Charon', label: '🧠 Нейро-диктор: Charon (спокойный мужской)' },
    { id: 'gemini:Kore', label: '🧠 Нейро-диктор: Kore (тёплый женский)' },
    { id: 'gemini:Aoede', label: '🧠 Нейро-диктор: Aoede (мягкий женский)' },
    { id: 'gemini:Zephyr', label: '🧠 Нейро-диктор: Zephyr (бодрый)' }
  ];

  function rankWebVoice(v) {
    const n = (v.name || '').toLowerCase();
    const l = (v.lang || '').toLowerCase();
    if (!l.startsWith('ru')) return -1000;
    let score = 100;
    if (n.includes('natural') || n.includes('online')) score += 500;
    if (n.includes('neural') || n.includes('wavenet')) score += 450;
    if (n.includes('google')) score += 300;
    if (n.includes('dmitry') || n.includes('svetlana') || n.includes('dariya')) score += 250;
    if (n.includes('pavel')) score += 80;
    if (n.includes('irina')) score -= 60;
    return score;
  }

  function getSortedWebRuVoices() {
    if (!window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') return [];
    return window.speechSynthesis
      .getVoices()
      .filter(v => (v.lang || '').toLowerCase().startsWith('ru'))
      .sort((a, b) => rankWebVoice(b) - rankWebVoice(a));
  }

  function getAndroidRuVoices() {
    if (!hasAndroidBridge() || typeof window.RustBridge.nativeTtsList !== 'function') return [];
    try {
      const list = JSON.parse(window.RustBridge.nativeTtsList() || '[]');
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function populateVoiceSelect() {
    const sel = document.getElementById('vid-voice-select');
    if (!sel) return;
    const prev = prog.ttsVoice || sel.value;
    sel.innerHTML = '';

    GEMINI_VOICES.forEach(gv => {
      const opt = document.createElement('option');
      opt.value = gv.id;
      opt.textContent = gv.label;
      sel.appendChild(opt);
    });

    const androidVoices = getAndroidRuVoices();
    androidVoices.forEach(av => {
      const opt = document.createElement('option');
      opt.value = `android:${av.name}`;
      opt.textContent = `📱 Google TTS: ${av.name.replace('ru-ru-x-', '').replace('-local', ' (HD)').replace('-network', ' (Online)')}`;
      sel.appendChild(opt);
    });

    const webVoices = getSortedWebRuVoices();
    webVoices.forEach(wv => {
      const opt = document.createElement('option');
      opt.value = `web:${wv.name}`;
      const isNatural = /natural|online|neural|google/i.test(wv.name);
      opt.textContent = `${isNatural ? '✨' : '🔊'} Система: ${wv.name.replace('Microsoft ', '').replace(' - Russian (Russia)', '')}`;
      sel.appendChild(opt);
    });

    let chosen = prev;
    if (!chosen || !Array.from(sel.options).some(o => o.value === chosen)) {
      if ((prog.apiKey || '').trim()) {
        chosen = 'gemini:Puck';
      } else if (webVoices.length && rankWebVoice(webVoices[0]) >= 300) {
        chosen = `web:${webVoices[0].name}`;
      } else if (androidVoices.length) {
        chosen = `android:${androidVoices[0].name}`;
      } else if (webVoices.length) {
        chosen = `web:${webVoices[0].name}`;
      } else {
        chosen = 'gemini:Puck';
      }
    }
    sel.value = chosen;
    prog.ttsVoice = chosen;
  }

  if (window.speechSynthesis && 'onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = populateVoiceSelect;
  }
  setTimeout(populateVoiceSelect, 350);
  setTimeout(populateVoiceSelect, 1400);

  const vidVoiceSel = document.getElementById('vid-voice-select');
  if (vidVoiceSel) {
    vidVoiceSel.addEventListener('change', () => {
      prog.ttsVoice = vidVoiceSel.value;
      saveProgress();
      if (videoVoiceOn) {
        const sc = getCurrentLevel().video?.scenes[videoSceneIdx];
        if (sc) speakNarration(sc.narration);
      }
    });
  }

  function pcmBase64ToWavUrl(b64, mimeType) {
    const bin = atob(b64);
    const len = bin.length;
    const lowerMime = (mimeType || '').toLowerCase();
    if (lowerMime.includes('wav') || lowerMime.includes('mpeg') || lowerMime.includes('mp3') || lowerMime.includes('ogg')) {
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
    }
    const rateMatch = /rate=(\d+)/i.exec(mimeType || '');
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    const buf = new ArrayBuffer(44 + len);
    const view = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + len, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, len, true);
    const outBytes = new Uint8Array(buf, 44);
    for (let i = 0; i < len; i++) outBytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }

  function speakLocalFallback(text) {
    const selVal = prog.ttsVoice || '';
    if (hasAndroidBridge() && typeof window.RustBridge.nativeTtsSpeak === 'function') {
      const vName = selVal.startsWith('android:') ? selVal.slice(8) : '';
      window.RustBridge.nativeTtsSpeak(text, videoSpeed, vName);
      return;
    }
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'ru-RU';
      utt.rate = videoSpeed;
      utt.pitch = 0.96;
      const voices = getSortedWebRuVoices();
      const wantedName = selVal.startsWith('web:') ? selVal.slice(4) : '';
      const chosen = (wantedName && voices.find(v => v.name === wantedName)) || voices[0];
      if (chosen) utt.voice = chosen;
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  async function prefetchGeminiTts(text, voiceName) {
    const key = (prog.apiKey || '').trim();
    if (!key || !text || !hasBridge()) return;
    const cacheKey = `${voiceName}|${text}`;
    if (ttsAudioCache.has(cacheKey)) return;
    try {
      const res = await callBridge('askAiTts', key, text, voiceName);
      if (res && res.ok && res.audioBase64) {
        ttsAudioCache.set(cacheKey, pcmBase64ToWavUrl(res.audioBase64, res.mimeType));
      }
    } catch (_) {}
  }

  async function speakNarration(text, nextText = '') {
    if (!videoVoiceOn || !text) return;
    const seq = ++ttsSpeakSeq;
    const hintEl = document.getElementById('vid-voice-hint');
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (_) {}
      activeAudio = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    if (hasAndroidBridge() && typeof window.RustBridge.nativeTtsStop === 'function') {
      try { window.RustBridge.nativeTtsStop(); } catch (_) {}
    }

    const sel = prog.ttsVoice || 'gemini:Puck';
    if (sel.startsWith('gemini:')) {
      const voiceName = sel.slice(7) || 'Puck';
      const apiKey = (prog.apiKey || '').trim();
      if (!apiKey) {
        if (hintEl) {
          hintEl.hidden = false;
          hintEl.style.color = '#ffd18c';
          hintEl.textContent = '💡 Для студийного живого голоса вставь бесплатный Gemini ключ в «✦ ИИ» — пока играет системный голос.';
        }
        speakLocalFallback(text);
        return;
      }
      const cacheKey = `${voiceName}|${text}`;
      let wavUrl = ttsAudioCache.get(cacheKey);
      if (!wavUrl && hasBridge()) {
        if (hintEl) {
          hintEl.hidden = false;
          hintEl.style.color = '#a6d4ff';
          hintEl.textContent = `🎙 Синтезирую живой нейроголос (${voiceName})…`;
        }
        const res = await callBridge('askAiTts', apiKey, text, voiceName);
        if (seq !== ttsSpeakSeq || !videoVoiceOn) return;
        if (res && res.ok && res.audioBase64) {
          wavUrl = pcmBase64ToWavUrl(res.audioBase64, res.mimeType);
          ttsAudioCache.set(cacheKey, wavUrl);
        } else {
          if (hintEl) {
            hintEl.hidden = false;
            hintEl.style.color = '#ffb0aa';
            hintEl.textContent = `${res?.message || 'Ошибка нейроголоса'} — играю системный голос.`;
          }
          speakLocalFallback(text);
          return;
        }
      }
      if (wavUrl && seq === ttsSpeakSeq && videoVoiceOn) {
        if (hintEl) hintEl.hidden = true;
        const audio = new Audio(wavUrl);
        audio.playbackRate = videoSpeed;
        activeAudio = audio;
        audio.play().catch(() => speakLocalFallback(text));
        if (nextText) prefetchGeminiTts(nextText, voiceName);
        return;
      }
    }

    if (hintEl) hintEl.hidden = true;
    speakLocalFallback(text);
  }

  function renderVideoScene(lvl, idx) {
    const vid = lvl.video;
    if (!vid || !vid.scenes.length) return;
    const total = vid.scenes.length;
    videoSceneIdx = ((idx % total) + total) % total;
    const sc = vid.scenes[videoSceneIdx];

    document.getElementById('video-title').textContent = `${vid.title} (${vid.duration || '01:20'})`;
    document.getElementById('video-scene-badge').textContent = `${sc.badge || 'Сцена'} • ${videoSceneIdx + 1}/${total}`;
    document.getElementById('video-scene-title').textContent = sc.title;
    document.getElementById('video-subtitles').textContent = sc.narration;

    const memGrid = document.getElementById('video-mem-grid');
    memGrid.innerHTML = '';
    if (Array.isArray(sc.memory) && sc.memory.length) {
      memGrid.hidden = false;
      sc.memory.forEach(m => {
        const box = document.createElement('div');
        box.className = `video-mem-box kind-${m.kind || 'stack'}`;
        box.innerHTML = `
          <div class="video-mem-label">${m.label}</div>
          <div class="video-mem-val">${m.value}</div>
          <div class="video-mem-note">${m.note || ''}</div>
        `;
        memGrid.appendChild(box);
      });
    } else {
      memGrid.hidden = true;
    }

    const codeWrap = document.getElementById('video-code');
    codeWrap.innerHTML = '';
    (sc.codeLines || []).forEach((line, i) => {
      const row = document.createElement('div');
      row.className = `tracer-line ${i === sc.activeLine ? 'is-active' : ''}`;
      row.textContent = `${String(i + 1).padStart(2, ' ')} | ${line}`;
      codeWrap.appendChild(row);
    });

    const term = document.getElementById('video-term');
    if (sc.terminal) {
      term.hidden = false;
      term.textContent = `> Терминал: ${sc.terminal}`;
    } else {
      term.hidden = true;
    }

    const mis = document.getElementById('video-mistake');
    if (sc.mistakeBox) {
      mis.hidden = false;
      mis.innerHTML = `
        <div class="video-mistake-bad">${sc.mistakeBox.bad}</div>
        <div class="video-mistake-good">${sc.mistakeBox.good}</div>
        <div class="muted" style="font-size:12px;">💡 ${sc.mistakeBox.why}</div>
      `;
    } else {
      mis.hidden = true;
      mis.innerHTML = '';
    }

    const pct = Math.round(((videoSceneIdx + 1) / total) * 100);
    document.getElementById('video-timeline-fill').style.width = `${pct}%`;
  }

  function renderVideoLesson(lvl) {
    stopVideoPlay();
    const vp = document.getElementById('video-player');
    if (!lvl.video) {
      vp.hidden = true;
      return;
    }
    vp.hidden = (theoryMode === 'text');
    renderVideoScene(lvl, 0);
  }

  function scheduleNextVideoScene() {
    if (!videoTimer) return;
    const lvl = getCurrentLevel();
    const vid = lvl.video;
    if (!vid || !vid.scenes.length) {
      stopVideoPlay();
      return;
    }
    const sc = vid.scenes[videoSceneIdx];
    const baseMs = Math.max(4200, Math.min(9000, (sc.narration || '').length * 48));
    videoTimer = setTimeout(() => {
      if (!videoTimer) return;
      if (activeAudio && !activeAudio.ended && !activeAudio.paused) {
        activeAudio.onended = () => {
          if (!videoTimer) return;
          advanceVideoScene(lvl, vid);
        };
        return;
      }
      advanceVideoScene(lvl, vid);
    }, Math.round(baseMs / videoSpeed));
  }

  function advanceVideoScene(lvl, vid) {
    if (videoSceneIdx + 1 >= vid.scenes.length) {
      stopVideoPlay();
      return;
    }
    renderVideoScene(lvl, videoSceneIdx + 1);
    const nextSc = vid.scenes[videoSceneIdx + 1];
    speakNarration(vid.scenes[videoSceneIdx].narration, nextSc ? nextSc.narration : '');
    scheduleNextVideoScene();
  }

  document.getElementById('btn-vid-play').addEventListener('click', () => {
    const lvl = getCurrentLevel();
    if (!lvl.video) return;
    const btn = document.getElementById('btn-vid-play');
    if (videoTimer) {
      stopVideoPlay();
      return;
    }
    if (videoSceneIdx >= lvl.video.scenes.length - 1) {
      renderVideoScene(lvl, 0);
    }
    btn.textContent = '⏸ Пауза';
    videoTimer = 1;
    const curSc = lvl.video.scenes[videoSceneIdx];
    const nextSc = lvl.video.scenes[videoSceneIdx + 1];
    speakNarration(curSc.narration, nextSc ? nextSc.narration : '');
    scheduleNextVideoScene();
  });

  document.getElementById('btn-vid-prev').addEventListener('click', () => {
    stopVideoPlay();
    renderVideoScene(getCurrentLevel(), videoSceneIdx - 1);
  });

  document.getElementById('btn-vid-next').addEventListener('click', () => {
    stopVideoPlay();
    renderVideoScene(getCurrentLevel(), videoSceneIdx + 1);
  });

  document.getElementById('btn-vid-speed').addEventListener('click', () => {
    const speeds = [1, 1.25, 1.5];
    videoSpeed = speeds[(speeds.indexOf(videoSpeed) + 1) % speeds.length];
    document.getElementById('btn-vid-speed').textContent = `${videoSpeed}x`;
    if (activeAudio) activeAudio.playbackRate = videoSpeed;
  });

  document.getElementById('btn-vid-voice').addEventListener('click', () => {
    videoVoiceOn = !videoVoiceOn;
    const btn = document.getElementById('btn-vid-voice');
    btn.textContent = videoVoiceOn ? '🔊 Голос: Вкл' : '🔊 Голос: Выкл';
    btn.classList.toggle('is-active', videoVoiceOn);
    if (!videoVoiceOn) {
      ttsSpeakSeq++;
      if (activeAudio) {
        try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (_) {}
        activeAudio = null;
      }
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (_) {}
      if (hasAndroidBridge() && typeof window.RustBridge.nativeTtsStop === 'function') {
        try { window.RustBridge.nativeTtsStop(); } catch (_) {}
      }
    } else {
      populateVoiceSelect();
      const vid = getCurrentLevel().video;
      const sc = vid?.scenes[videoSceneIdx];
      const nextSc = vid?.scenes[videoSceneIdx + 1];
      if (sc) speakNarration(sc.narration, nextSc ? nextSc.narration : '');
    }
  });

  document.getElementById('video-timeline').addEventListener('click', e => {
    const lvl = getCurrentLevel();
    if (!lvl.video || !lvl.video.scenes.length) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
    const idx = Math.floor(ratio * lvl.video.scenes.length);
    stopVideoPlay();
    renderVideoScene(lvl, idx);
  });

  function renderLesson() {
    const lvl = getCurrentLevel();
    const task = getCurrentTask();
    document.getElementById('lesson-badge').textContent = lvl.badge;
    document.getElementById('lesson-subtitle').textContent = lvl.subtitle;
    document.getElementById('lesson-title').textContent = lvl.title;
    document.getElementById('lesson-story').textContent = lvl.story;

    renderVideoLesson(lvl);

    const tb = document.getElementById('theory-blocks');
    tb.innerHTML = '';
    lvl.theory.forEach((b, i) => {
      const block = document.createElement('div');
      block.className = 'theory-block';
      observeReveal(block, i * 50);
      block.innerHTML = `<h3>${b.heading}</h3><p>${b.text}</p>`;
      tb.appendChild(block);
    });

    renderTracer(lvl);
    applyTheoryMode();

    const tc = document.getElementById('theory-cards');
    tc.innerHTML = '';
    if (Array.isArray(lvl.cards)) {
      lvl.cards.forEach(group => {
        const sec = document.createElement('div');
        sec.className = 'crate-section';
        sec.innerHTML = `<h3>${group.cat}</h3>`;
        group.items.forEach((item, i) => {
          const el = document.createElement('div');
          el.className = 'crate-item';
          observeReveal(el, Math.min(i * 40, 200));
          el.innerHTML = `<strong>${item.name}</strong><p>${item.desc}</p>`;
          sec.appendChild(el);
        });
        tc.appendChild(sec);
      });
    }

    document.getElementById('task-title').textContent = task.title;
    document.getElementById('task-xp').textContent = prog.done.includes(task.id) ? '✅ Пройдено' : `+${task.xp} XP`;
    document.getElementById('task-prompt').innerHTML = task.prompt;
    document.getElementById('task-hint-text').innerHTML = task.hint;
    document.getElementById('task-hint-details').open = false;
    document.getElementById('task-editor').value = task.starter;

    const con = document.getElementById('task-console');
    con.className = 'console-box';
    con.textContent = 'Нажми «Запустить (rustc)», чтобы проверить код.';
    lastCompilerErr = '';
  }

  function buildSymbolBar(barId, editorId) {
    const bar = document.getElementById(barId);
    const editor = document.getElementById(editorId);
    bar.innerHTML = '';
    SYMBOLS.forEach(sym => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sym-btn';
      b.textContent = sym;
      b.addEventListener('click', () => {
        const start = editor.selectionStart || 0;
        const end = editor.selectionEnd || 0;
        const val = editor.value;
        editor.value = val.slice(0, start) + sym + val.slice(end);
        editor.focus();
        editor.selectionStart = editor.selectionEnd = start + sym.length;
      });
      bar.appendChild(b);
    });
  }

  function explainCompilerError(stderr) {
    if (!stderr) return '';
    if (stderr.includes('cannot assign twice to immutable variable')) {
      return '\n\n💡 Наводка Ferris: Переменная по умолчанию «бетонная»! Допиши mut после let.';
    }
    if (stderr.includes('borrow of moved value')) {
      return '\n\n💡 Наводка Ferris: Значение уже «переехало» (Move)! Передавай ссылку через & вместо владения.';
    }
    if (stderr.includes('expected `;`')) {
      return '\n\n💡 Наводка Ferris: Где-то забыта точка с запятой `;`!';
    }
    if (stderr.includes('assertion `left == right` failed') || stderr.includes('assertion failed')) {
      return '\n\n💡 Наводка Ferris: Код скомпилировался, но тест assert_eq! выдал другой результат. Посмотри left vs right выше или нажми «💡 Наводка»!';
    }
    return '';
  }

  function normalizeOut(s) {
    return String(s || '').replace(/\r\n/g, '\n').trim();
  }

  document.getElementById('btn-reset-task').addEventListener('click', () => {
    document.getElementById('task-editor').value = getCurrentTask().starter;
  });

  document.getElementById('btn-run-task').addEventListener('click', () => {
    const task = getCurrentTask();
    const code = document.getElementById('task-editor').value;
    const con = document.getElementById('task-console');
    con.className = 'console-box';
    con.textContent = '🦀 Компиляция rustc…';

    setTimeout(async () => {
      let res = null;
      if (hasBridge()) {
        try {
          const raw = await callBridge('runRustCode', code);
          if (raw) res = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch (_) {}
      }

      if (res && res.ok) {
        if (res.success) {
          const out = normalizeOut(res.stdout);
          const expected = normalizeOut(task.expectedStdout);
          const hasTokens = (task.requiredTokens || []).every(tok => code.includes(tok));
          if (out === expected && hasTokens) {
            con.className = 'console-box is-ok';
            let msg = `✅ Скомпилировалось! Вывод:\n${out}`;
            if (!prog.done.includes(task.id)) {
              prog.done.push(task.id);
              prog.xp += task.xp;
              recordDailySolve();
              renderMap();
              document.getElementById('task-xp').textContent = '✅ Пройдено';
              msg += `\n\n🎉 Миссия выполнена! +${task.xp} XP`;
            }
            lastCompilerErr = '';
            con.textContent = msg;
          } else if (out === expected) {
            const missing = (task.requiredTokens || []).filter(tok => !code.includes(tok));
            con.className = 'console-box is-err';
            con.textContent = `⚠ Вывод совпал (${out}), но по заданию нужно применить: ${missing.join(', ')}`;
            lastCompilerErr = con.textContent;
          } else {
            con.className = 'console-box is-err';
            con.textContent = `⚠ Вывод не совпал.\nОжидалось:\n${expected}\n\nПолучено:\n${out || '(пусто)'}`;
            lastCompilerErr = con.textContent;
          }
        } else {
          con.className = 'console-box is-err';
          lastCompilerErr = res.stderr || 'Ошибка компиляции';
          con.textContent = `❌ Ошибка rustc:\n${lastCompilerErr}${explainCompilerError(lastCompilerErr)}`;
        }
        return;
      }

      const passedOffline = typeof task.offlineHintCheck === 'function' && task.offlineHintCheck(code);
      if (passedOffline) {
        con.className = 'console-box is-ok';
        let msg = `✅ Проверено локально (офлайн-режим)!\nОжидаемый вывод:\n${task.expectedStdout}`;
        if (!prog.done.includes(task.id)) {
          prog.done.push(task.id);
          prog.xp += task.xp;
          recordDailySolve();
          renderMap();
          document.getElementById('task-xp').textContent = '✅ Пройдено';
          msg += `\n\n🎉 +${task.xp} XP`;
        }
        con.textContent = msg;
      } else {
        con.className = 'console-box is-err';
        con.textContent = `${res && res.message ? res.message + '\n' : ''}Пока не хватает нужной конструкции. Загляни в «💡 Подсказка» или спроси ✦ ИИ!`;
      }
    }, 30);
  });

  document.getElementById('btn-prev-task').addEventListener('click', () => {
    if (prog.taskIdx > 0) {
      prog.taskIdx -= 1;
      saveProgress();
      renderLesson();
    } else if (prog.levelId > 0) {
      const prev = LEVELS[prog.levelId - 1];
      openLesson(prev.id, prev.tasks.length - 1, 'task');
    }
  });

  document.getElementById('btn-next-task').addEventListener('click', () => {
    const lvl = getCurrentLevel();
    if (prog.taskIdx + 1 < lvl.tasks.length) {
      prog.taskIdx += 1;
      saveProgress();
      renderLesson();
    } else if (prog.levelId + 1 < LEVELS.length) {
      const next = LEVELS[prog.levelId + 1];
      openLesson(next.id, 0, 'theory');
    } else {
      selectTab('tab-arena');
    }
  });

  // === RUSTCODE 120 ARENA (LEETCODE) ===
  function getCurrentArenaProblem() {
    return PROBLEMS.find(p => p.id === prog.arenaId) || PROBLEMS[0];
  }

  function showArenaList() {
    document.getElementById('arena-list-view').hidden = false;
    document.getElementById('arena-solve-view').hidden = true;
    renderArenaList();
  }

  function formatInlineCode(str) {
    return String(str || '').replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function openArenaProblem(id) {
    prog.arenaId = id;
    saveProgress();
    const p = getCurrentArenaProblem();
    arenaHintLevel = 0;
    lastArenaErr = '';

    document.getElementById('arena-list-view').hidden = true;
    document.getElementById('arena-solve-view').hidden = false;

    const diffBadge = document.getElementById('arena-solve-diff');
    diffBadge.textContent = prog.arenaDone.includes(p.id) ? `${p.diff} • ✅ Решено` : p.diff;
    diffBadge.className = `badge diff-${p.diff}`;

    document.getElementById('arena-solve-title').textContent = `#${p.num}. ${p.title}`;
    document.getElementById('arena-solve-tag').textContent = `Категория: ${p.tag}`;
    document.getElementById('arena-solve-prompt').innerHTML = formatInlineCode(p.prompt);
    document.getElementById('arena-solve-example').textContent = `Пример: ${p.example}`;
    document.getElementById('arena-editor').value = p.starter;
    document.getElementById('arena-hints-box').innerHTML = '';
    document.getElementById('btn-arena-hint').textContent = `💡 Наводка (шаг 1/${p.hints.length})`;

    const con = document.getElementById('arena-console');
    con.className = 'console-box';
    con.textContent = 'Напиши решение и нажми «Проверить» — запущу настоящие тесты assert_eq! на rustc.';
    mainScroll.scrollTop = 0;
  }

  function renderArenaTags() {
    const tags = ['Все', ...new Set(PROBLEMS.map(p => p.tag))];
    const row = document.getElementById('arena-tag-filters');
    row.innerHTML = '';
    tags.forEach(tag => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `filter-chip ${arenaTagFilter === tag ? 'is-active' : ''}`;
      b.textContent = tag;
      b.addEventListener('click', () => {
        arenaTagFilter = tag;
        renderArenaTags();
        renderArenaList();
      });
      row.appendChild(b);
    });
  }

  function renderArenaList() {
    const solved = prog.arenaDone.length;
    document.getElementById('arena-count-badge').textContent = `${solved} / ${PROBLEMS.length}`;
    document.getElementById('arena-progress-fill').style.width = `${Math.round((solved / PROBLEMS.length) * 100)}%`;

    const q = (document.getElementById('arena-search').value || '').trim().toLowerCase();
    const list = document.getElementById('arena-problems-list');
    list.innerHTML = '';

    const filtered = PROBLEMS.filter(p => {
      if (arenaDiffFilter === 'Unsolved' && prog.arenaDone.includes(p.id)) return false;
      else if (arenaDiffFilter !== 'Все' && arenaDiffFilter !== 'Unsolved' && p.diff !== arenaDiffFilter) return false;
      if (arenaTagFilter !== 'Все' && p.tag !== arenaTagFilter) return false;
      if (q) {
        const hay = `${p.num} ${p.title} ${p.tag} ${p.diff}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      list.innerHTML = `<p class="muted" style="text-align:center; padding:16px;">По этому фильтру задач нет.</p>`;
      return;
    }

    filtered.forEach(p => {
      const done = prog.arenaDone.includes(p.id);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `arena-row ${done ? 'is-solved' : ''}`;
      row.innerHTML = `
        <div>
          <strong>${done ? '✅' : '▫️'} #${p.num} ${p.title}</strong>
          <div class="muted" style="font-size:12px;">${p.tag}</div>
        </div>
        <span class="badge diff-${p.diff}">${p.diff}</span>
      `;
      row.addEventListener('click', () => openArenaProblem(p.id));
      list.appendChild(row);
    });
  }

  document.getElementById('arena-diff-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-diff]');
    if (!btn) return;
    arenaDiffFilter = btn.dataset.diff;
    document.querySelectorAll('#arena-diff-filters .filter-chip').forEach(b => {
      b.classList.toggle('is-active', b.dataset.diff === arenaDiffFilter);
    });
    renderArenaList();
  });

  document.getElementById('arena-search').addEventListener('input', renderArenaList);
  document.getElementById('btn-arena-back').addEventListener('click', showArenaList);

  document.getElementById('btn-arena-reset').addEventListener('click', () => {
    document.getElementById('arena-editor').value = getCurrentArenaProblem().starter;
  });

  document.getElementById('btn-arena-hint').addEventListener('click', () => {
    const p = getCurrentArenaProblem();
    if (arenaHintLevel >= p.hints.length) return;
    const box = document.getElementById('arena-hints-box');
    const card = document.createElement('div');
    card.className = 'hint-card';
    card.innerHTML = `💡 Наводка ${arenaHintLevel + 1}: ${formatInlineCode(p.hints[arenaHintLevel])}`;
    box.appendChild(card);
    arenaHintLevel += 1;
    const btn = document.getElementById('btn-arena-hint');
    btn.textContent = arenaHintLevel >= p.hints.length
      ? '💡 Все 3 наводки открыты'
      : `💡 Наводка (шаг ${arenaHintLevel + 1}/${p.hints.length})`;
  });

  document.getElementById('btn-arena-run').addEventListener('click', () => {
    const p = getCurrentArenaProblem();
    const userCode = document.getElementById('arena-editor').value;
    const fullCode = `${userCode}\n\n${p.testHarness}`;
    const con = document.getElementById('arena-console');
    con.className = 'console-box';
    con.textContent = `🦀 Запускаю тесты #${p.num} через rustc…`;

    setTimeout(async () => {
      if (!hasBridge()) {
        con.textContent = 'Запуск доступен в Android / ПК версии.';
        return;
      }
      try {
        const raw = await callBridge('runRustCode', fullCode);
        const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (res.ok && res.success) {
          const out = normalizeOut(res.stdout);
          if (out.includes('ALL_TESTS_PASSED')) {
            con.className = 'console-box is-ok';
            const xpGain = p.diff === 'Hard' ? 120 : (p.diff === 'Medium' ? 75 : 45);
            let msg = `✅ ALL TESTS PASSED! (#${p.num} ${p.title})`;
            if (!prog.arenaDone.includes(p.id)) {
              prog.arenaDone.push(p.id);
              prog.xp += xpGain;
              recordDailySolve();
              renderMap();
              renderArenaList();
              document.getElementById('arena-solve-diff').textContent = `${p.diff} • ✅ Решено`;
              msg += `\n🎉 Задача зачтена в 14-дневный спринт! +${xpGain} XP`;
            }
            lastArenaErr = '';
            con.textContent = msg;
          } else {
            con.className = 'console-box is-err';
            con.textContent = `⚠ Вывод без ALL_TESTS_PASSED:\n${out}`;
          }
        } else if (res.ok) {
          con.className = 'console-box is-err';
          lastArenaErr = res.stderr || 'Ошибка теста';
          con.textContent = `❌ Тест / rustc не прошёл:\n${lastArenaErr}${explainCompilerError(lastArenaErr)}`;
        } else {
          con.className = 'console-box is-err';
          con.textContent = res.message || 'Для полного запуска assert_eq! нужен интернет (наводки 1–3 работают офлайн).';
        }
      } catch (_) {
        con.className = 'console-box is-err';
        con.textContent = 'Ошибка запуска тестов';
      }
    }, 30);
  });

  document.getElementById('btn-arena-ai').addEventListener('click', () => {
    const p = getCurrentArenaProblem();
    const ctx = `Задача Арены #${p.num}: ${p.title} (${p.diff})\nУсловие: ${p.prompt.replace(/<[^>]+>/g, '')}\nМой код:\n${document.getElementById('arena-editor').value}\nОшибка/Тест:\n${lastArenaErr}`;
    selectTab('tab-mentor');
    setAiSandboxView('ai');
    sendMentorQuestion('Я застрял в этой задаче. Подскажи, пожалуйста, потихоньку — без готового решения целиком!', ctx);
  });

  // === 14-DAY DUOLINGO SPRINT ===
  function currentSprintDayNum() {
    const elapsedDays = Math.floor(Math.max(0, Date.now() - prog.sprintStartMs) / 86400000);
    return Math.min(14, Math.max(1, elapsedDays + 1));
  }

  function renderSprint() {
    const dayNum = currentSprintDayNum();
    const todayInfo = SPRINT_DAYS[dayNum - 1] || SPRINT_DAYS[0];
    const todayCount = prog.dailyCounts[todayStr()] || 0;
    const goal = todayInfo.dailyGoal;
    const pct = Math.min(100, Math.round((todayCount / goal) * 100));

    document.getElementById('sprint-day-badge').textContent = `День ${dayNum} / 14`;
    document.getElementById('sprint-today-goal').textContent = `Сегодня: ${todayInfo.target}`;
    document.getElementById('sprint-today-fill').style.width = `${pct}%`;
    document.getElementById('sprint-today-stats').textContent = `Решено сегодня: ${todayCount} / ${goal} • Серия: ${prog.streak} дн. 🔥`;

    document.getElementById('opt-notify-enabled').checked = prog.notifyEnabled;
    document.getElementById('opt-notify-time').value = `${String(prog.notifyHour).padStart(2, '0')}:${String(prog.notifyMin).padStart(2, '0')}`;

    const list = document.getElementById('sprint-days-list');
    list.innerHTML = '';
    SPRINT_DAYS.forEach(d => {
      const card = document.createElement('div');
      card.className = `sprint-day-card ${d.day === dayNum ? 'is-today' : ''}`;
      const statusTag = d.day < dayNum ? '✔ Пройден день' : (d.day === dayNum ? '🔥 СЕГОДНЯ' : `План: ${d.dailyGoal} задач`);
      card.innerHTML = `
        <div class="level-head">
          <strong>${d.title}</strong>
          <span class="badge">${statusTag}</span>
        </div>
        <p class="muted" style="margin:6px 0 8px;">${d.target}</p>
        <div class="btn-row">
          <button type="button" class="chip-btn" data-sprint-lvl="${d.levelHint}">📖 Урок</button>
          <button type="button" class="chip-btn" data-sprint-tag="${d.arenaTag}">⚔ Задачи (${d.arenaTag})</button>
        </div>
      `;
      card.querySelector('[data-sprint-lvl]').addEventListener('click', () => openLesson(d.levelHint, 0, 'theory'));
      card.querySelector('[data-sprint-tag]').addEventListener('click', () => {
        arenaTagFilter = d.arenaTag;
        arenaDiffFilter = 'Все';
        renderArenaTags();
        showArenaList();
        selectTab('tab-arena');
      });
      list.appendChild(card);
    });
  }

  document.getElementById('btn-notify-perm').addEventListener('click', () => {
    const fb = document.getElementById('notify-feedback');
    if (hasAndroidBridge() && typeof window.RustBridge.hasNotificationPermission === 'function') {
      if (window.RustBridge.hasNotificationPermission()) {
        fb.textContent = 'Разрешение на уведомления уже выдано ✅';
      } else {
        window.RustBridge.requestNotificationPermission();
        fb.textContent = 'Подтверди разрешение на уведомления в системном окне.';
      }
    } else {
      fb.textContent = 'Доступно на Android.';
    }
  });

  document.getElementById('btn-save-notify').addEventListener('click', () => {
    const enabled = document.getElementById('opt-notify-enabled').checked;
    const timeStr = document.getElementById('opt-notify-time').value || '19:00';
    const [hStr, mStr] = timeStr.split(':');
    const h = Math.max(0, Math.min(23, parseInt(hStr, 10) || 19));
    const m = Math.max(0, Math.min(59, parseInt(mStr, 10) || 0));

    prog.notifyEnabled = enabled;
    prog.notifyHour = h;
    prog.notifyMin = m;
    saveProgress();

    const fb = document.getElementById('notify-feedback');
    if (hasAndroidBridge() && typeof window.RustBridge.configureDailyReminder === 'function') {
      if (enabled && !window.RustBridge.hasNotificationPermission()) {
        window.RustBridge.requestNotificationPermission();
      }
      const res = JSON.parse(window.RustBridge.configureDailyReminder(enabled, h, m));
      fb.textContent = res.message || 'Сохранено!';
    } else {
      fb.textContent = `Сохранено (${h}:${String(m).padStart(2, '0')})`;
    }
  });

  document.getElementById('btn-test-notify').addEventListener('click', () => {
    const fb = document.getElementById('notify-feedback');
    if (hasPcBridge()) {
      callBridge('sendTestSprintNotification');
      fb.textContent = 'Отправил Windows-уведомление в трей 🦀';
      return;
    }
    if (hasAndroidBridge() && typeof window.RustBridge.sendTestSprintNotification === 'function') {
      if (!window.RustBridge.hasNotificationPermission()) {
        window.RustBridge.requestNotificationPermission();
        fb.textContent = 'Сначала разреши уведомления и нажми «Тест» ещё раз!';
        return;
      }
      window.RustBridge.sendTestSprintNotification();
      fb.textContent = 'Отправил уведомление в шторку! Потяни шторку вниз 🦀';
    }
  });

  // === SANDBOX & AI MENTOR ===
  function setAiSandboxView(mode) {
    document.getElementById('sub-btn-ai').classList.toggle('is-active', mode === 'ai');
    document.getElementById('sub-btn-sandbox').classList.toggle('is-active', mode === 'sandbox');
    document.getElementById('view-ai').hidden = mode !== 'ai';
    document.getElementById('view-sandbox').hidden = mode !== 'sandbox';
  }
  document.getElementById('sub-btn-ai').addEventListener('click', () => setAiSandboxView('ai'));
  document.getElementById('sub-btn-sandbox').addEventListener('click', () => setAiSandboxView('sandbox'));

  const sandboxEd = document.getElementById('sandbox-editor');
  const sandboxCon = document.getElementById('sandbox-console');
  sandboxEd.value = PRESETS[0].code;

  const presetsRow = document.getElementById('sandbox-presets');
  PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sym-btn';
    b.textContent = p.name;
    b.addEventListener('click', () => { sandboxEd.value = p.code; });
    presetsRow.appendChild(b);
  });

  document.getElementById('btn-run-sandbox').addEventListener('click', () => {
    const code = sandboxEd.value;
    sandboxCon.className = 'console-box';
    sandboxCon.textContent = '🦀 Компиляция rustc…';
    setTimeout(async () => {
      if (!hasBridge()) return;
      try {
        const raw = await callBridge('runRustCode', code);
        const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (res.ok && res.success) {
          sandboxCon.className = 'console-box is-ok';
          sandboxCon.textContent = res.stdout || '(без вывода)';
        } else if (res.ok) {
          sandboxCon.className = 'console-box is-err';
          sandboxCon.textContent = res.stderr + explainCompilerError(res.stderr);
        } else {
          sandboxCon.className = 'console-box is-err';
          sandboxCon.textContent = res.message || 'Нет сети';
        }
      } catch (_) {
        sandboxCon.className = 'console-box is-err';
        sandboxCon.textContent = 'Ошибка запуска';
      }
    }, 30);
  });

  let pendingOtaUrl = '';
  let pendingOtaVer = '';

  async function runOtaCheck(silent = false) {
    const line = document.getElementById('ota-status-line');
    const actBox = document.getElementById('ota-banner-actions');
    const instBtn = document.getElementById('btn-ota-install');
    if (!silent) {
      line.hidden = false;
      selectTab('tab-map');
      line.textContent = 'Проверяю GitHub Releases (mastermindexperience/rustrush)…';
    }
    if (!hasBridge()) {
      if (!silent) line.textContent = 'Установлена версия v3.6.1';
      return;
    }
    try {
      const raw = await callBridge('checkUpdates', 'mastermindexperience/rustrush');
      const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (res.ok && res.hasUpdate && res.apkUrl) {
        pendingOtaUrl = res.apkUrl;
        pendingOtaVer = res.latestVersion;
        line.hidden = false;
        line.textContent = `Доступна новая RustRush v${res.latestVersion} (текущая v${res.currentVersion})!`;
        instBtn.textContent = hasPcBridge()
          ? `⬇ Обновить папку ПК до v${res.latestVersion}`
          : `⬇ Обновить APK до v${res.latestVersion}`;
        actBox.hidden = false;
      } else if (res.ok && !silent) {
        actBox.hidden = true;
        line.hidden = false;
        line.textContent = `Установлена актуальная RustRush v${res.currentVersion}`;
      } else if (!silent) {
        line.hidden = false;
        line.textContent = res.message || 'Ошибка проверки';
      }
    } catch (_) {
      if (!silent) {
        line.hidden = false;
        line.textContent = 'Не удалось проверить обновление';
      }
    }
  }

  document.getElementById('btn-ota-check').addEventListener('click', () => runOtaCheck(false));

  document.getElementById('btn-ota-install').addEventListener('click', async () => {
    if (!pendingOtaUrl || !hasBridge()) return;
    const line = document.getElementById('ota-status-line');
    line.hidden = false;
    if (hasPcBridge()) {
      line.textContent = `⬇ Скачиваю и обновляю файлы ПК до v${pendingOtaVer}…`;
      const res = await callBridge('installUpdatePc', pendingOtaUrl);
      line.textContent = res && res.message ? res.message : 'Обновляю…';
    } else {
      line.textContent = `⬇ Скачиваю APK v${pendingOtaVer} и запускаю установку…`;
      setTimeout(() => {
        const inst = JSON.parse(window.RustBridge.installUpdate(pendingOtaUrl));
        line.textContent = inst.message || 'Подтверди установку…';
      }, 50);
    }
  });

  // Explicit Export / Import Progress Backup (PC + Android)
  document.getElementById('btn-export-progress').addEventListener('click', async () => {
    const line = document.getElementById('ota-status-line');
    line.hidden = false;
    if (hasPcBridge()) {
      const saveRes = await callBridge('saveProgress', JSON.stringify(prog));
      const paths = (saveRes && Array.isArray(saveRes.paths)) ? saveRes.paths : [];
      line.textContent = paths.length
        ? `💾 Прогресс сохранён в ${paths.length} местах (AppData, папка программы, Документы/D:): ${paths[0]}`
        : '💾 Прогресс сохранён на ПК';
      return;
    }
    const blob = new Blob([JSON.stringify(prog, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rustrush_progress_${todayStr()}.json`;
    a.click();
    line.textContent = '💾 Бэкап прогресса сохранён в загрузки!';
  });

  const progFileInput = document.getElementById('progress-file-input');
  document.getElementById('btn-import-progress').addEventListener('click', () => progFileInput.click());
  progFileInput.addEventListener('change', () => {
    const file = progFileInput.files && progFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed && typeof parsed === 'object') {
          prog = mergeProgress(prog, parsed);
          mentorKeyInput.value = prog.apiKey || '';
          if (syncApiKeyChk) syncApiKeyChk.checked = prog.syncApiKey !== false;
          saveProgress();
          renderMap();
          renderLesson();
          renderArenaList();
          renderSprint();
          renderChat();
          const line = document.getElementById('ota-status-line');
          line.hidden = false;
          line.textContent = '✅ Прогресс успешно восстановлен из файла!';
        }
      } catch (_) {}
    };
    reader.readAsText(file);
    progFileInput.value = '';
  });

  // === 3-WAY SYNC (WI-FI LAN, CODE-LINK, GOOGLE DRIVE) ===
  function applyMergedProgress(mergedObj) {
    prog = mergeProgress(prog, mergedObj);
    mentorKeyInput.value = prog.apiKey || '';
    if (syncApiKeyChk) syncApiKeyChk.checked = prog.syncApiKey !== false;
    saveProgress(true);
    renderMap();
    renderLesson();
    renderArenaList();
    renderSprint();
    renderChat();
  }

  window.__onLanProgressSynced = function (mergedStr) {
    try {
      const parsed = JSON.parse(mergedStr);
      applyMergedProgress(parsed);
      const st = document.getElementById('wifi-sync-status');
      if (st) st.textContent = `✅ Телефон синхронизирован с ПК! (${prog.done.length} уроков, ${prog.arenaDone.length} задач, ${prog.xp} XP)`;
    } catch (_) {}
  };

  let syncMode = 'wifi';
  function setSyncMode(mode) {
    syncMode = mode;
    document.querySelectorAll('#sync-mode-bar [data-smode]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.smode === mode);
    });
    ['wifi', 'code', 'google'].forEach(m => {
      const el = document.getElementById(`sync-pane-${m}`);
      if (el) el.hidden = m !== mode;
    });
  }
  document.getElementById('sync-mode-bar').addEventListener('click', e => {
    const btn = e.target.closest('[data-smode]');
    if (btn) setSyncMode(btn.dataset.smode);
  });

  const wifiPcBox = document.getElementById('wifi-pc-box');
  const wifiMobileBox = document.getElementById('wifi-mobile-box');
  const wifiPcUrlEl = document.getElementById('wifi-pc-url');
  const wifiMobileUrlEl = document.getElementById('wifi-mobile-url');
  const wifiCopyBtn = document.getElementById('btn-wifi-copy');
  const wifiStatusEl = document.getElementById('wifi-sync-status');

  if (hasPcBridge()) {
    if (wifiPcBox) wifiPcBox.hidden = false;
  } else {
    if (wifiMobileBox) wifiMobileBox.hidden = false;
    if (wifiMobileUrlEl && prog.lanSyncUrl) wifiMobileUrlEl.value = prog.lanSyncUrl;
  }

  document.getElementById('btn-wifi-start').addEventListener('click', async () => {
    if (!hasPcBridge()) return;
    const res = await callBridge('lanSyncStart');
    if (res && res.ok && res.url) {
      wifiPcUrlEl.hidden = false;
      wifiPcUrlEl.value = res.url;
      wifiCopyBtn.hidden = false;
      wifiStatusEl.textContent = `📡 Wi-Fi мост включён! Вставь эту ссылку на телефоне (в одной Wi-Fi сети):`;
    } else {
      wifiStatusEl.textContent = `❌ ${res?.message || 'Не удалось запустить Wi-Fi мост'}`;
    }
  });

  wifiCopyBtn.addEventListener('click', () => {
    const u = wifiPcUrlEl.value.trim();
    if (!u) return;
    if (navigator.clipboard) navigator.clipboard.writeText(u).catch(() => {});
    wifiStatusEl.textContent = '📋 Ссылка скопирована! Отправь её на телефон (или вставь там в поле Wi-Fi синхронизации).';
  });

  document.getElementById('btn-wifi-sync-now').addEventListener('click', async () => {
    const url = (wifiMobileUrlEl.value || '').trim();
    if (!url) {
      wifiStatusEl.textContent = 'Вставь ссылку вида http://192.168.x.x:47535/sync?pin=... с ПК!';
      return;
    }
    prog.lanSyncUrl = url;
    saveProgress(true);
    wifiStatusEl.textContent = '⏳ Синхронизирую с ПК по Wi-Fi…';
    if (hasAndroidBridge()) {
      const res = await callBridge('lanSyncPush', url, JSON.stringify(prog));
      if (res && res.ok && res.mergedJson) {
        applyMergedProgress(JSON.parse(res.mergedJson));
        wifiStatusEl.textContent = `✅ Готово! Синхронизировано (${prog.done.length} уроков, ${prog.arenaDone.length} задач, ${prog.xp} XP).`;
      } else {
        wifiStatusEl.textContent = `⚠ ${res?.message || 'Ошибка Wi-Fi синхронизации'}`;
      }
    } else {
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(prog) });
        const merged = await r.json();
        applyMergedProgress(merged);
        wifiStatusEl.textContent = '✅ Синхронизировано по Wi-Fi!';
      } catch (_) {
        wifiStatusEl.textContent = '⚠ Не удалось подключиться к ПК.';
      }
    }
  });

  function encodeSyncCode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'RR3:' + btoa(bin);
  }

  function decodeSyncCode(rawStr) {
    const clean = String(rawStr || '').trim();
    if (clean.startsWith('RR3:')) {
      const bin = atob(clean.slice(4));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    }
    return JSON.parse(clean);
  }

  document.getElementById('btn-code-copy').addEventListener('click', () => {
    const cid = document.getElementById('gsync-client-id')?.value.trim() || googleState.clientId || '';
    const csec = document.getElementById('gsync-client-secret')?.value.trim() || '';
    const payloadObj = { p: prog };
    if (cid) payloadObj.g = { clientId: cid, clientSecret: csec };
    const code = encodeSyncCode(payloadObj);
    if (hasAndroidBridge()) window.RustBridge.copyText(code);
    else if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    const st = document.getElementById('code-sync-status');
    st.hidden = false;
    st.textContent = '📋 Код прогресса (RR3:...) скопирован! Перешли его на второе устройство и нажми «📥 Вставить и объединить».';
  });

  document.getElementById('btn-code-paste').addEventListener('click', async () => {
    let raw = '';
    try {
      if (navigator.clipboard && navigator.clipboard.readText) raw = await navigator.clipboard.readText();
    } catch (_) {}
    if (!raw || (!raw.trim().startsWith('RR3:') && !raw.trim().startsWith('{'))) {
      raw = window.prompt('Вставь скопированный код прогресса (RR3:...):') || '';
    }
    const st = document.getElementById('code-sync-status');
    st.hidden = false;
    if (!raw.trim()) return;
    try {
      const decoded = decodeSyncCode(raw);
      const remoteProg = decoded.p || decoded;
      applyMergedProgress(remoteProg);
      if (decoded.g && decoded.g.clientId) {
        const cidEl = document.getElementById('gsync-client-id');
        const csecEl = document.getElementById('gsync-client-secret');
        if (cidEl) cidEl.value = decoded.g.clientId;
        if (csecEl && decoded.g.clientSecret) csecEl.value = decoded.g.clientSecret;
      }
      st.textContent = `✅ Прогресс объединён (${prog.done.length} уроков, ${prog.arenaDone.length} задач, ${prog.xp} XP)!`;
    } catch (_) {
      st.textContent = '❌ Не удалось прочитать код прогресса.';
    }
  });

  document.getElementById('btn-gsync-open-console').addEventListener('click', () => {
    const url = 'https://console.cloud.google.com/apis/credentials';
    if (hasBridge()) callBridge('openExternalUrl', url);
    else window.open(url, '_blank');
  });

  // === GOOGLE ACCOUNT CLOUD SYNC (DRIVE APPDATA) ===
  function computeEarnedXp(doneIds, arenaDoneIds) {
    let xp = 0;
    LEVELS.forEach(lvl => lvl.tasks.forEach(t => { if (doneIds.includes(t.id)) xp += t.xp; }));
    PROBLEMS.forEach(p => {
      if (arenaDoneIds.includes(p.id)) {
        xp += p.diff === 'Hard' ? 120 : (p.diff === 'Medium' ? 75 : 45);
      }
    });
    return xp;
  }

  function mergeProgress(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    const lDone = Array.isArray(local.done) ? local.done : [];
    const rDone = Array.isArray(remote.done) ? remote.done : [];
    const mergedDone = Array.from(new Set([...lDone, ...rDone]));

    const lArena = Array.isArray(local.arenaDone) ? local.arenaDone : [];
    const rArena = Array.isArray(remote.arenaDone) ? remote.arenaDone : [];
    const mergedArena = Array.from(new Set([...lArena, ...rArena]));

    const mergedXp = Math.max(
      Number(local.xp) || 0,
      Number(remote.xp) || 0,
      computeEarnedXp(mergedDone, mergedArena)
    );

    const mergedDaily = { ...(remote.dailyCounts || {}), ...(local.dailyCounts || {}) };
    Object.keys(mergedDaily).forEach(k => {
      mergedDaily[k] = Math.max(
        Number(local.dailyCounts?.[k]) || 0,
        Number(remote.dailyCounts?.[k]) || 0
      );
    });

    const lDate = local.lastActiveDate || '';
    const rDate = remote.lastActiveDate || '';
    let lastDate = lDate >= rDate ? lDate : rDate;
    let streak = Number(local.streak) || 1;
    if (rDate > lDate) streak = Number(remote.streak) || 1;
    else if (rDate === lDate) streak = Math.max(Number(local.streak) || 1, Number(remote.streak) || 1);

    const rNewer = (Number(remote.savedAtMs) || 0) > (Number(local.savedAtMs) || 0);
    const newer = rNewer ? remote : local;
    const older = rNewer ? local : remote;

    let apiKey = local.apiKey || '';
    if (local.syncApiKey !== false && remote.syncApiKey !== false) {
      apiKey = (newer.apiKey && newer.apiKey.trim()) ? newer.apiKey : (older.apiKey || '');
    }

    return {
      ...local,
      xp: mergedXp,
      done: mergedDone,
      arenaDone: mergedArena,
      dailyCounts: mergedDaily,
      sprintStartMs: Math.min(
        Number(local.sprintStartMs) || Date.now(),
        Number(remote.sprintStartMs) || Date.now()
      ),
      streak,
      lastActiveDate: lastDate || todayStr(),
      levelId: Number.isInteger(newer.levelId) ? newer.levelId : local.levelId,
      taskIdx: Number.isInteger(newer.taskIdx) ? newer.taskIdx : local.taskIdx,
      arenaId: typeof newer.arenaId === 'string' ? newer.arenaId : local.arenaId,
      notifyEnabled: typeof newer.notifyEnabled === 'boolean' ? newer.notifyEnabled : local.notifyEnabled,
      notifyHour: Number.isInteger(newer.notifyHour) ? newer.notifyHour : local.notifyHour,
      notifyMin: Number.isInteger(newer.notifyMin) ? newer.notifyMin : local.notifyMin,
      apiKey,
      chat: (Array.isArray(newer.chat) && newer.chat.length) ? newer.chat : local.chat,
      savedAtMs: Math.max(Number(local.savedAtMs) || 0, Number(remote.savedAtMs) || 0, Date.now())
    };
  }

  function renderGoogleSyncUi(customMsg = '') {
    const badge = document.getElementById('gsync-badge');
    const status = document.getElementById('gsync-status');
    const btnLogin = document.getElementById('btn-gsync-login');
    const btnNow = document.getElementById('btn-gsync-now');
    const btnLogout = document.getElementById('btn-gsync-logout');
    const cidInput = document.getElementById('gsync-client-id');
    const details = document.getElementById('gsync-setup-details');
    if (!badge || !status) return;

    if (googleState.clientId && cidInput && !cidInput.value) {
      cidInput.value = googleState.clientId;
    }

    if (googleState.signedIn) {
      badge.textContent = googleState.email ? `✅ ${googleState.email}` : '✅ Подключён';
      badge.className = 'badge diff-Easy';
      btnLogin.hidden = true;
      btnNow.hidden = false;
      btnLogout.hidden = false;
      if (details) details.open = false;
      const syncTime = googleState.lastSyncMs
        ? new Date(googleState.lastSyncMs).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        : 'ещё не синхронизировано';
      status.textContent = customMsg || `Аккаунт: ${googleState.name || googleState.email || 'Google'}. Последняя синхронизация: ${syncTime}.`;
    } else {
      badge.textContent = '3 способа';
      badge.className = 'badge';
      btnLogin.hidden = false;
      btnNow.hidden = true;
      btnLogout.hidden = true;
      status.textContent = customMsg || 'Войди через один Google-аккаунт на ПК и телефоне — прогресс и ключ будут синхронизироваться автоматически в скрытой папке Google Drive.';
    }
  }

  async function refreshGoogleSyncStatus() {
    if (!hasBridge()) return;
    try {
      const st = await callBridge('googleGetStatus');
      if (st && st.ok) {
        googleState = { ...googleState, ...st };
        renderGoogleSyncUi();
      }
    } catch (_) {}
  }

  async function syncWithGoogleAccount(silent = false) {
    if (!hasBridge() || !googleState.signedIn) return;
    const status = document.getElementById('gsync-status');
    if (!silent && status) status.textContent = '⏳ Синхронизирую прогресс с Google Drive…';
    try {
      const pull = await callBridge('googlePullProgress');
      if (!pull || !pull.ok) {
        if (!silent) renderGoogleSyncUi(`⚠ ${pull?.message || 'Не удалось скачать прогресс'}`);
        return;
      }
      if (pull.found && pull.dataJson) {
        const remote = JSON.parse(pull.dataJson);
        prog = mergeProgress(prog, remote);
        saveProgress(true);
        mentorKeyInput.value = prog.apiKey || '';
        renderMap();
        renderLesson();
        renderArenaList();
        renderSprint();
        renderChat();
      }
      const push = await callBridge('googlePushProgress', JSON.stringify(prog));
      if (push && push.ok) {
        googleState.lastSyncMs = push.lastSyncMs || Date.now();
        renderGoogleSyncUi(silent ? '' : `✅ Синхронизировано (${prog.done.length} уроков, ${prog.arenaDone.length} задач, ${prog.xp} XP)!`);
      } else if (!silent) {
        renderGoogleSyncUi(`⚠ ${push?.message || 'Ошибка отправки в Google Drive'}`);
      }
    } catch (e) {
      if (!silent) renderGoogleSyncUi('⚠ Ошибка синхронизации с Google');
    }
  }

  document.getElementById('btn-gsync-login').addEventListener('click', async () => {
    if (!hasBridge()) {
      renderGoogleSyncUi('Доступно в Android / ПК приложении RustRush.');
      return;
    }
    const cid = document.getElementById('gsync-client-id').value.trim();
    const csec = document.getElementById('gsync-client-secret').value.trim();
    if (!cid && !googleState.clientId) {
      document.getElementById('gsync-setup-details').open = true;
      renderGoogleSyncUi('Сначала раскрой «Настройка Google OAuth» ниже и вставь Client ID + Secret.');
      return;
    }
    renderGoogleSyncUi('🌐 Открываю браузер для входа в Google-аккаунт (ожидаю подтверждение)…');
    const res = await callBridge('googleSignIn', cid, csec);
    if (res && res.ok) {
      await refreshGoogleSyncStatus();
      await syncWithGoogleAccount(false);
    } else {
      renderGoogleSyncUi(`❌ ${res?.message || 'Не удалось войти через Google'}`);
    }
  });

  document.getElementById('btn-gsync-now').addEventListener('click', () => syncWithGoogleAccount(false));

  document.getElementById('btn-gsync-logout').addEventListener('click', async () => {
    await callBridge('googleSignOut');
    googleState.signedIn = false;
    googleState.email = '';
    googleState.name = '';
    renderGoogleSyncUi('Вышли из Google-аккаунта. Локальный прогресс сохранён.');
  });

  document.getElementById('btn-gsync-copy-cfg').addEventListener('click', () => {
    const cid = document.getElementById('gsync-client-id').value.trim() || googleState.clientId || '';
    const csec = document.getElementById('gsync-client-secret').value.trim();
    if (!cid) {
      renderGoogleSyncUi('Сначала введи OAuth Client ID.');
      return;
    }
    const payload = JSON.stringify({ rrGAuth: { clientId: cid, clientSecret: csec } });
    if (hasAndroidBridge()) window.RustBridge.copyText(payload);
    else if (navigator.clipboard) navigator.clipboard.writeText(payload).catch(() => {});
    renderGoogleSyncUi('📋 Конфиг OAuth скопирован! На втором устройстве нажми «📥 Вставить конфиг».');
  });

  document.getElementById('btn-gsync-paste-cfg').addEventListener('click', async () => {
    let raw = '';
    try {
      if (navigator.clipboard && navigator.clipboard.readText) raw = await navigator.clipboard.readText();
    } catch (_) {}
    if (!raw) raw = window.prompt('Вставь скопированный JSON конфига OAuth:') || '';
    try {
      const parsed = JSON.parse(raw.trim());
      const cfg = parsed.rrGAuth || parsed;
      if (cfg.clientId) {
        document.getElementById('gsync-client-id').value = cfg.clientId;
        if (cfg.clientSecret) document.getElementById('gsync-client-secret').value = cfg.clientSecret;
        renderGoogleSyncUi('✅ Конфиг OAuth подставлен! Нажми «🔵 Войти через Google».');
      }
    } catch (_) {
      renderGoogleSyncUi('❌ Неверный формат конфига.');
    }
  });

  const mentorKeyInput = document.getElementById('mentor-key');
  const syncApiKeyChk = document.getElementById('opt-sync-apikey');
  const aiKeyFb = document.getElementById('ai-key-feedback');
  const mentorLog = document.getElementById('mentor-chat-log');
  const mentorInput = document.getElementById('mentor-input');
  mentorKeyInput.value = prog.apiKey || '';
  if (syncApiKeyChk) syncApiKeyChk.checked = prog.syncApiKey !== false;

  mentorKeyInput.addEventListener('change', () => {
    prog.apiKey = mentorKeyInput.value.trim();
    saveProgress();
  });

  if (syncApiKeyChk) {
    syncApiKeyChk.addEventListener('change', () => {
      prog.syncApiKey = syncApiKeyChk.checked;
      saveProgress();
    });
  }

  document.getElementById('btn-get-ai-key').addEventListener('click', () => {
    const url = 'https://aistudio.google.com/apikey';
    if (hasBridge()) callBridge('openExternalUrl', url);
    else window.open(url, '_blank');
    if (aiKeyFb) {
      aiKeyFb.hidden = false;
      aiKeyFb.style.color = '#a6d4ff';
      aiKeyFb.textContent = 'Открыл Google AI Studio: нажми «Create API key», скопируй AIza... и вставь в поле выше (это бесплатно!).';
    }
  });

  document.getElementById('btn-test-ai-key').addEventListener('click', async () => {
    prog.apiKey = mentorKeyInput.value.trim();
    saveProgress();
    if (!aiKeyFb) return;
    aiKeyFb.hidden = false;
    aiKeyFb.style.color = '#ffd18c';
    aiKeyFb.textContent = '⏳ Проверяю бесплатный Gemini API-ключ…';
    const res = await callBridge('testAiKey', prog.apiKey);
    aiKeyFb.style.color = (res && res.ok) ? '#8ef5a7' : '#ffb0aa';
    aiKeyFb.textContent = (res && res.message) ? res.message : 'Нет ответа от сервера';
  });

  function renderChat() {
    mentorLog.innerHTML = '';
    prog.chat.slice(-20).forEach(m => {
      const div = document.createElement('div');
      div.className = `chat-msg ${m.role === 'user' ? 'user' : 'bot'}`;
      div.textContent = m.text;
      mentorLog.appendChild(div);
    });
  }

  function buildTaskContext() {
    const t = getCurrentTask();
    const code = document.getElementById('task-editor').value;
    return `Задача: ${t.title}\nУсловие: ${t.prompt.replace(/<[^>]+>/g, '')}\nТекущий код:\n${code}\nОшибка:\n${lastCompilerErr}`;
  }

  function sendMentorQuestion(questionText, extraContext = '') {
    const q = questionText.trim();
    if (!q) return;
    prog.apiKey = mentorKeyInput.value.trim();
    prog.chat.push({ role: 'user', text: q });
    saveProgress();
    renderChat();
    mentorInput.value = '';

    if (!hasBridge()) return;
    setTimeout(async () => {
      try {
        const raw = await callBridge('askAiMentor', prog.apiKey, extraContext, q);
        const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
        prog.chat.push({ role: 'bot', text: res.ok ? res.text : (res.message || 'Ошибка ИИ') });
      } catch (_) {
        prog.chat.push({ role: 'bot', text: 'Не удалось связаться с ИИ.' });
      }
      saveProgress();
      renderChat();
    }, 30);
  }

  document.getElementById('btn-mentor-send').addEventListener('click', () => {
    sendMentorQuestion(mentorInput.value, '');
  });

  document.getElementById('btn-ask-error').addEventListener('click', () => {
    const ctx = buildTaskContext();
    selectTab('tab-mentor');
    setAiSandboxView('ai');
    sendMentorQuestion('Объясни, что не так в моей задаче и дай наводку без спойлера.', ctx);
  });

  document.getElementById('btn-sandbox-ai').addEventListener('click', () => {
    const ctx = `Код из Песочницы:\n${sandboxEd.value}\nКонсоль:\n${sandboxCon.textContent}`;
    setAiSandboxView('ai');
    sendMentorQuestion('Разбери мой код из песочницы и подскажи, как улучшить.', ctx);
  });

  document.getElementById('btn-open-gemini-web').addEventListener('click', () => {
    if (hasBridge()) callBridge('openGeminiAppOrWeb');
    else window.open('https://gemini.google.com', '_blank');
  });

  document.getElementById('btn-copy-prompt').addEventListener('click', () => {
    const p = getCurrentArenaProblem();
    const isArena = !document.getElementById('panel-arena').hidden;
    const ctx = isArena
      ? `Задача #${p.num}: ${p.title}\nКод:\n${document.getElementById('arena-editor').value}\nОшибка:\n${lastArenaErr}`
      : buildTaskContext();
    const promptTxt = `Помоги разобраться с Rust (дай мягкую подсказку без готового ответа)!\n${ctx}`;
    if (hasAndroidBridge()) {
      window.RustBridge.copyText(promptTxt);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(promptTxt).catch(() => {});
    }
    prog.chat.push({ role: 'bot', text: '📋 Скопировал задачу, код и ошибку — вставь в любой чат с ИИ!' });
    saveProgress();
    renderChat();
  });

  const quickBar = document.getElementById('mentor-quick-chips');
  QUICK_QUESTIONS.forEach(q => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sym-btn';
    b.textContent = q;
    b.addEventListener('click', () => sendMentorQuestion(q, ''));
    quickBar.appendChild(b);
  });

  buildSymbolBar('task-symbol-bar', 'task-editor');
  buildSymbolBar('arena-symbol-bar', 'arena-editor');
  buildSymbolBar('sandbox-symbol-bar', 'sandbox-editor');
  renderMap();
  renderLesson();
  renderArenaTags();
  renderArenaList();
  renderSprint();
  renderChat();

  if (window.__pcInitialProgressPromise) {
    window.__pcInitialProgressPromise.then(async raw => {
      try {
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          prog = { ...prog, ...parsed };
          mentorKeyInput.value = prog.apiKey || '';
          if (syncApiKeyChk) syncApiKeyChk.checked = prog.syncApiKey !== false;
          renderMap();
          renderLesson();
          renderArenaList();
          renderSprint();
          renderChat();
        }
      } catch (_) {}
      await refreshGoogleSyncStatus();
      if (googleState.signedIn) syncWithGoogleAccount(true);
    });
  } else {
    refreshGoogleSyncStatus().then(() => {
      if (googleState.signedIn) syncWithGoogleAccount(true);
    });
  }

  if (hasAndroidBridge() && typeof window.RustBridge.consumeInitialTab === 'function') {
    const initTab = window.RustBridge.consumeInitialTab();
    if (initTab) window.selectRustTab(initTab);
  }

  // Auto-check GitHub Releases at startup
  setTimeout(() => runOtaCheck(true), 1200);
})();
