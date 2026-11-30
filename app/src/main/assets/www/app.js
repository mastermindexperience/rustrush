(() => {
  const LEVELS = window.RUST_LEVELS || [];
  const PRESETS = window.RUST_SANDBOX_PRESETS || [];
  const SYMBOLS = ["let ", "mut ", "fn ", "println!(\"{}\", );", "&", "&mut ", "-> ", "::", "{}", ";", "match ", "vec![]", ".iter()", ".unwrap_or()"];
  const QUICK_QUESTIONS = [
    "Объясни Ownership (&T и &mut T) на мемах",
    "Tokio vs Actix-web vs Axum — что выбрать?",
    "Какие плагины поставить в VS Code для Rust?",
    "Почему в Rust не нужен null и как работает Option?"
  ];

  const hasBridge = () => typeof window.RustBridge !== 'undefined';

  function loadProgress() {
    try {
      const raw = hasBridge() ? window.RustBridge.loadProgress() : localStorage.getItem('rustrush_prog');
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        xp: Number(parsed.xp) || 0,
        done: Array.isArray(parsed.done) ? parsed.done : [],
        levelId: Number.isInteger(parsed.levelId) ? parsed.levelId : 0,
        taskIdx: Number.isInteger(parsed.taskIdx) ? parsed.taskIdx : 0,
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
        chat: Array.isArray(parsed.chat) ? parsed.chat : [
          { role: 'bot', text: 'Привет! Я твой наставник по Rust. Выбирай уровень на Карте — внутри есть живая анимация выполнения кода, разбор топ-библиотек и настройка VS Code / RustRover!' }
        ]
      };
    } catch (_) {
      return { xp: 0, done: [], levelId: 0, taskIdx: 0, apiKey: '', chat: [] };
    }
  }

  let prog = loadProgress();
  let lastCompilerErr = '';
  let tracerTimer = null;
  let tracerStepIdx = 0;

  function saveProgress() {
    const raw = JSON.stringify(prog);
    try {
      if (hasBridge()) window.RustBridge.saveProgress(raw);
      else localStorage.setItem('rustrush_prog', raw);
    } catch (_) {}
  }

  // Scroll reading progress bar + Scroll-Reveal cards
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
      }, { root: mainScroll, threshold: 0.06 })
    : null;

  function observeReveal(el, delayMs = 0) {
    el.classList.add('reveal-card');
    if (delayMs) el.style.transitionDelay = `${delayMs}ms`;
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add('is-visible');
    }
  }

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function stopTracerPlay() {
    if (tracerTimer) {
      clearInterval(tracerTimer);
      tracerTimer = null;
    }
    const playBtn = document.getElementById('btn-tracer-play');
    if (playBtn) playBtn.textContent = '▶ Оживить';
  }

  function selectTab(tabId) {
    if (tabId !== 'tab-lesson') stopTracerPlay();
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.id === tabId)));
    const activeTab = tabs.find(t => t.id === tabId);
    const targetPanel = activeTab ? activeTab.dataset.tab : 'panel-map';
    panels.forEach(p => { p.hidden = p.id !== targetPanel; });
    mainScroll.scrollTop = 0;
    progressLine.style.width = '0%';
  }

  tabs.forEach(t => t.addEventListener('click', () => selectTab(t.id)));
  document.getElementById('btn-top-mentor').addEventListener('click', () => selectTab('tab-mentor'));

  document.getElementById('jump-ownership').addEventListener('click', () => openLesson(3, 0, 'theory'));
  document.getElementById('jump-crates').addEventListener('click', () => openLesson(8, 0, 'theory'));
  document.getElementById('jump-ide').addEventListener('click', () => openLesson(9, 0, 'theory'));

  window.handleBack = () => {
    const cur = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    if (cur && cur.id !== 'tab-map') {
      selectTab('tab-map');
      return true;
    }
    return false;
  };

  function getRank(xp) {
    if (xp >= 1200) return 'Архитектор Cargo 🦀';
    if (xp >= 750) return 'Капитан Ferris';
    if (xp >= 420) return 'Инженер Ownership';
    if (xp >= 200) return 'Кадет Rust';
    if (xp >= 80) return 'Матрос Cargo';
    return 'Юнга Cargo';
  }

  function renderHeader() {
    document.getElementById('xp-pill').textContent = `${prog.xp} XP`;
    document.getElementById('rank-label').textContent = getRank(prog.xp);
    const totalTasks = LEVELS.reduce((acc, lvl) => acc + lvl.tasks.length, 0);
    const doneCount = prog.done.length;
    const pct = totalTasks ? Math.round((doneCount / totalTasks) * 100) : 0;
    document.getElementById('progress-ratio').textContent = `${doneCount} / ${totalTasks} миссий`;
    document.getElementById('progress-fill').style.width = `${pct}%`;
  }

  function renderMap() {
    renderHeader();
    const box = document.getElementById('levels-container');
    box.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const card = document.createElement('div');
      card.className = 'level-card';
      observeReveal(card, Math.min(idx * 45, 220));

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
    if (mode !== 'theory') stopTracerPlay();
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

    const lineEls = document.querySelectorAll('#tracer-code .tracer-line');
    lineEls.forEach((el, i) => {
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
    tracerTimer = setInterval(() => {
      renderTracerStep(trace, tracerStepIdx + 1);
    }, 1700);
  });

  function renderLesson() {
    const lvl = getCurrentLevel();
    const task = getCurrentTask();
    document.getElementById('lesson-badge').textContent = lvl.badge;
    document.getElementById('lesson-subtitle').textContent = lvl.subtitle;
    document.getElementById('lesson-title').textContent = lvl.title;
    document.getElementById('lesson-story').textContent = lvl.story;

    const tb = document.getElementById('theory-blocks');
    tb.innerHTML = '';
    lvl.theory.forEach((b, i) => {
      const block = document.createElement('div');
      block.className = 'theory-block';
      observeReveal(block, i * 60);
      block.innerHTML = `<h3>${b.heading}</h3><p>${b.text}</p>`;
      tb.appendChild(block);
    });

    renderTracer(lvl);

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
          observeReveal(el, Math.min(i * 45, 220));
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
      return '\n\n💡 Перевод Ferris: Переменная по умолчанию «бетонная»! Допиши mut после let.';
    }
    if (stderr.includes('borrow of moved value')) {
      return '\n\n💡 Перевод Ferris: Значение уже «переехало» (Move)! Передавай ссылку через & вместо владения.';
    }
    if (stderr.includes('expected `;`')) {
      return '\n\n💡 Перевод Ferris: Где-то забыта точка с запятой `;`!';
    }
    if (stderr.includes('mismatched types') && stderr.includes('found `()`')) {
      return '\n\n💡 Перевод Ferris: Похоже, в конце функции случайно стоит `;` и она ничего не возвращает!';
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
    con.textContent = '🦀 Отправляю в rustc (play.rust-lang.org)…';

    setTimeout(() => {
      let res = null;
      if (hasBridge() && typeof window.RustBridge.runRustCode === 'function') {
        try { res = JSON.parse(window.RustBridge.runRustCode(code)); } catch (_) {}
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
              saveProgress();
              renderMap();
              document.getElementById('task-xp').textContent = '✅ Пройдено';
              msg += `\n\n🎉 Миссия выполнена! +${task.xp} XP`;
            }
            lastCompilerErr = '';
            con.textContent = msg;
          } else {
            con.className = 'console-box is-err';
            con.textContent = `⚠ Код скомпилировался, но результат не совпал.\nОжидалось:\n${expected}\n\nПолучено:\n${out || '(пусто)'}${hasTokens ? '' : '\n\nПроверь условие миссии.'}`;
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
          saveProgress();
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
      selectTab('tab-map');
    }
  });

  // Sandbox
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
    setTimeout(() => {
      if (!hasBridge()) {
        sandboxCon.textContent = 'На телефоне выполнит код через rustc.';
        return;
      }
      try {
        const res = JSON.parse(window.RustBridge.runRustCode(code));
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

  // OTA Updates check
  document.getElementById('btn-ota-check').addEventListener('click', () => {
    const line = document.getElementById('ota-status-line');
    line.hidden = false;
    line.textContent = 'Проверяю GitHub Releases (mastermindexperience/rustrush)…';
    setTimeout(() => {
      if (!hasBridge() || typeof window.RustBridge.checkUpdates !== 'function') {
        line.textContent = 'Установлена версия v2.0.0';
        return;
      }
      try {
        const res = JSON.parse(window.RustBridge.checkUpdates('mastermindexperience/rustrush'));
        if (res.ok && res.hasUpdate && res.apkUrl) {
          line.textContent = `Доступна новая v${res.latestVersion}! Скачиваю…`;
          setTimeout(() => {
            const inst = JSON.parse(window.RustBridge.installUpdate(res.apkUrl));
            line.textContent = inst.message || 'Запуск установки…';
          }, 50);
        } else if (res.ok) {
          line.textContent = `Установлена актуальная RustRush v${res.currentVersion}`;
        } else {
          line.textContent = res.message || 'Ошибка проверки';
        }
      } catch (_) {
        line.textContent = 'Не удалось проверить обновление';
      }
    }, 30);
  });

  // AI Mentor
  const mentorKeyInput = document.getElementById('mentor-key');
  const mentorLog = document.getElementById('mentor-chat-log');
  const mentorInput = document.getElementById('mentor-input');
  mentorKeyInput.value = prog.apiKey || '';

  mentorKeyInput.addEventListener('change', () => {
    prog.apiKey = mentorKeyInput.value.trim();
    saveProgress();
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

    if (!hasBridge()) {
      prog.chat.push({ role: 'bot', text: 'На телефоне отправит вопрос в Gemini 2.5 Flash.' });
      renderChat();
      return;
    }

    setTimeout(() => {
      try {
        const res = JSON.parse(window.RustBridge.askAiMentor(prog.apiKey, extraContext, q));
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
    sendMentorQuestion('Объясни, что не так в моей задаче и дай подсказку без готового ответа.', ctx);
  });

  document.getElementById('btn-sandbox-ai').addEventListener('click', () => {
    const ctx = `Код из Песочницы:\n${sandboxEd.value}\nКонсоль:\n${sandboxCon.textContent}`;
    selectTab('tab-mentor');
    sendMentorQuestion('Разбери мой код из песочницы и подскажи, как улучшить.', ctx);
  });

  document.getElementById('btn-open-gemini-web').addEventListener('click', () => {
    if (hasBridge()) window.RustBridge.openGeminiAppOrWeb();
    else window.open('https://gemini.google.com', '_blank');
  });

  document.getElementById('btn-copy-prompt').addEventListener('click', () => {
    const txt = `Помоги разобраться с Rust!\n${buildTaskContext()}`;
    if (hasBridge()) {
      window.RustBridge.copyText(txt);
      prog.chat.push({ role: 'bot', text: '📋 Скопировал задачу, код и ошибку в буфер — вставь в любой чат с ИИ!' });
      saveProgress();
      renderChat();
    }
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
  buildSymbolBar('sandbox-symbol-bar', 'sandbox-editor');
  renderMap();
  renderLesson();
  renderChat();
})();
