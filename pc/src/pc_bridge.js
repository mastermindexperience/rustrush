(() => {
  if (!window.ipc) return;

  let nextId = 1;
  const pending = new Map();

  window.__rustPcResolve = function (msg) {
    const cb = pending.get(msg.id);
    if (!cb) return;
    pending.delete(msg.id);
    cb(msg.result);
  };

  function rpc(method, ...args) {
    return new Promise((resolve) => {
      const id = nextId++;
      pending.set(id, resolve);
      window.ipc.postMessage(JSON.stringify({ id, method, args }));
    });
  }

  window.pcBridgeCall = rpc;
  window.isRustRushDesktop = true;

  // Boot-time progress sync from %APPDATA%\RustRush\progress.json
  window.__pcInitialProgressPromise = rpc('loadProgress');

  // Inject "🖥 ПК / Крейты" tab and panel into the shared UI
  window.addEventListener('DOMContentLoaded', () => {
    const main = document.getElementById('main-scroll');
    const tablist = document.querySelector('.bottom-nav [role="tablist"]');
    const bottomNav = document.querySelector('.bottom-nav');
    if (!main || !tablist || !bottomNav) return;

    bottomNav.style.gridTemplateColumns = 'repeat(6, 1fr)';

    const tabBtn = document.createElement('button');
    tabBtn.type = 'button';
    tabBtn.className = 'nav-tab';
    tabBtn.role = 'tab';
    tabBtn.id = 'tab-pc';
    tabBtn.setAttribute('aria-selected', 'false');
    tabBtn.dataset.tab = 'panel-pc';
    tabBtn.innerHTML = '<span>🖥</span><span>ПК/Крейты</span>';
    tablist.appendChild(tabBtn);

    const panel = document.createElement('section');
    panel.role = 'tabpanel';
    panel.id = 'panel-pc';
    panel.setAttribute('aria-labelledby', 'tab-pc');
    panel.className = 'tab-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="card hero-card">
        <div class="level-head">
          <strong>🖥 Центр ПК: Язык, IDE и Библиотеки</strong>
          <button type="button" class="chip-btn" id="pc-btn-rescan">↻ Проверить ПК</button>
        </div>
        <p class="muted" style="margin:6px 0 10px;">
          Нативный Rust-бэкенд (WebView2, минимум ОЗУ). Ставит сам Rust, компоненты, IDE и любые библиотеки/фреймворки с <code>crates.io</code> прямо в твой проект!
        </p>
        <div id="pc-env-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(155px, 1fr)); gap:8px;"></div>
        <div id="pc-live-status" class="hint-card" hidden></div>
      </div>

      <div class="card">
        <div class="level-head">
          <h2 class="level-title" style="margin:0;">💾 Диск D:\ и отдельные папки</h2>
          <span class="badge" id="pc-storage-badge">C: (по умолчанию)</span>
        </div>
        <p class="muted" style="margin:6px 0 8px;">
          Перенесёт уже скачанные <code>.rustup</code>, <code>.cargo</code> и проекты с диска C:, создаст отдельные папки (<code>rustup</code>, <code>cargo</code>, <code>projects</code>, <code>downloads</code>, <code>tools</code>) и настроит скачивание всех программ и крейтов туда!
        </p>
        <div class="btn-row">
          <input type="text" id="pc-base-dir" class="text-input" style="flex:1;" value="D:\RustDev" placeholder="D:\RustDev">
          <button type="button" class="btn-primary" id="pc-btn-migrate-d">💾 Перенести и качать туда</button>
          <button type="button" class="btn-secondary" id="pc-btn-open-base">📁</button>
        </div>
      </div>

      <div class="card">
        <h2 class="level-title" style="margin-top:0;">1. Язык Rust, Компоненты и IDE</h2>
        <div class="btn-row" style="align-items:center; margin-bottom:8px;">
          <span class="muted" style="font-size:12px;">Куда ставить и качать:</span>
          <button type="button" class="chip-btn" data-drive-opt="C">💿 На диск C:</button>
          <button type="button" class="chip-btn is-active" data-drive-opt="D">💾 На диск D:</button>
          <span class="badge diff-Easy" id="pc-drive-hint-1">D:\RustDev</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-primary" data-pc-install="rust_gnu">🦀 Установить Rust (GNU — без 6GB VS)</button>
          <button type="button" class="btn-secondary" data-pc-install="rust_msvc">🦀 Rust (winget MSVC)</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-secondary" data-pc-install="rust_components">🧩 Clippy + Rustfmt + WASM + Android</button>
          <button type="button" class="btn-secondary" data-pc-install="git">🌿 Установить Git</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-secondary" data-pc-install="vscode">💻 VS Code</button>
          <button type="button" class="btn-secondary" data-pc-install="vscode_exts">🔌 Топ-5 плагинов в VS Code</button>
          <button type="button" class="btn-secondary" data-pc-install="zed">⚡ Zed</button>
          <button type="button" class="btn-secondary" data-pc-install="rustrover">🚀 RustRover</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-secondary" data-pc-install="cargo_tools">🛠 CLI: cargo-watch, tauri-cli, trunk</button>
        </div>
      </div>

      <div class="card">
        <h2 class="level-title" style="margin-top:0;">2. Скачать Фреймворки и Крейты (crates.io)</h2>
        <div class="btn-row" style="align-items:center; margin-bottom:8px;">
          <span class="muted" style="font-size:12px;">Кэш Cargo и скачивание:</span>
          <button type="button" class="chip-btn" data-drive-opt="C">💿 На диск C:</button>
          <button type="button" class="chip-btn is-active" data-drive-opt="D">💾 На диск D:</button>
          <span class="badge diff-Easy" id="pc-drive-hint-2">D:\RustDev\cargo</span>
        </div>
        <label for="pc-project-dir" class="muted">Папка Cargo-проекта:</label>
        <div class="btn-row" style="margin-top:4px;">
          <input type="text" id="pc-project-dir" class="text-input" style="flex:1;" placeholder="C:\\Users\\...\\RustProjects\\my_rust_app">
          <button type="button" class="btn-secondary" id="pc-btn-init-proj">Создать</button>
          <button type="button" class="btn-secondary" id="pc-btn-open-vsc">В VS Code</button>
          <button type="button" class="btn-secondary" id="pc-btn-open-dir">📁</button>
        </div>

        <label for="pc-custom-crate" class="muted" style="display:block; margin-top:10px;">Любой крейт с crates.io (через <code>cargo add</code>):</label>
        <div class="btn-row" style="margin-top:4px;">
          <input type="text" id="pc-custom-crate" class="text-input" style="flex:1;" placeholder="Например: tokio --features full или rand">
          <button type="button" class="btn-primary" id="pc-btn-add-custom" style="flex:0 0 auto;">⬇ Скачать</button>
        </div>

        <p class="muted" style="margin:10px 0 6px;">Топ-фреймворки и библиотеки в 1 клик:</p>
        <div class="symbol-bar" style="flex-wrap:wrap; overflow:visible;">
          <button type="button" class="sym-btn" data-add-crate="tokio --features full">+ Tokio (async)</button>
          <button type="button" class="sym-btn" data-add-crate="axum">+ Axum (web)</button>
          <button type="button" class="sym-btn" data-add-crate="actix-web">+ Actix-web</button>
          <button type="button" class="sym-btn" data-add-crate="serde --features derive">+ Serde</button>
          <button type="button" class="sym-btn" data-add-crate="serde_json">+ serde_json</button>
          <button type="button" class="sym-btn" data-add-crate="reqwest --features json">+ Reqwest</button>
          <button type="button" class="sym-btn" data-add-crate="sqlx --features runtime-tokio,sqlite">+ SQLx</button>
          <button type="button" class="sym-btn" data-add-crate="eframe">+ eframe (UI)</button>
          <button type="button" class="sym-btn" data-add-crate="slint">+ Slint (UI)</button>
          <button type="button" class="sym-btn" data-add-crate="tauri">+ Tauri</button>
          <button type="button" class="sym-btn" data-add-crate="bevy">+ Bevy (игры)</button>
          <button type="button" class="sym-btn" data-add-crate="clap --features derive">+ Clap (CLI)</button>
          <button type="button" class="sym-btn" data-add-crate="ratatui">+ Ratatui (TUI)</button>
          <button type="button" class="sym-btn" data-add-crate="rayon">+ Rayon</button>
          <button type="button" class="sym-btn" data-add-crate="anyhow">+ Anyhow</button>
        </div>

        <div class="console-box" id="pc-console">Готов к установке инструментов и крейтов.</div>
      </div>
    `;
    main.appendChild(panel);

    if (typeof window.__registerDynamicTabs === 'function') {
      window.__registerDynamicTabs();
    }

    const pcCon = document.getElementById('pc-console');
    const pcLive = document.getElementById('pc-live-status');
    const dirInput = document.getElementById('pc-project-dir');
    const baseInput = document.getElementById('pc-base-dir');
    const driveHint1 = document.getElementById('pc-drive-hint-1');
    const driveHint2 = document.getElementById('pc-drive-hint-2');
    let targetDrive = 'D';
    let lastDefaultProjectC = '';
    let logLines = [];

    function getCustomD() {
      const raw = (baseInput && baseInput.value ? baseInput.value : '').trim().replace(/[\\/]+$/, '');
      return raw || 'D:\\RustDev';
    }

    function updateDriveUi(updateProjectPath) {
      const customD = getCustomD();
      panel.querySelectorAll('[data-drive-opt]').forEach(btn => {
        const active = btn.dataset.driveOpt === targetDrive;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (driveHint1) {
        driveHint1.textContent = targetDrive === 'D' ? customD : 'C:\\Users\\... (.rustup / AppData)';
        driveHint1.className = `badge ${targetDrive === 'D' ? 'diff-Easy' : 'diff-Medium'}`;
      }
      if (driveHint2) {
        driveHint2.textContent = targetDrive === 'D' ? `${customD}\\cargo` : 'C:\\Users\\...\\.cargo';
        driveHint2.className = `badge ${targetDrive === 'D' ? 'diff-Easy' : 'diff-Medium'}`;
      }
      if (updateProjectPath) {
        const cur = dirInput.value.trim();
        const isAutoPath = !cur || cur.endsWith('\\RustProjects\\my_rust_app') || cur.endsWith('\\projects\\my_rust_app');
        if (isAutoPath) {
          dirInput.value = targetDrive === 'D'
            ? `${customD}\\projects\\my_rust_app`
            : (lastDefaultProjectC || cur || 'C:\\RustProjects\\my_rust_app');
        }
      }
    }

    panel.querySelectorAll('[data-drive-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        targetDrive = btn.dataset.driveOpt === 'C' ? 'C' : 'D';
        updateDriveUi(true);
      });
    });
    if (baseInput) {
      baseInput.addEventListener('input', () => updateDriveUi(false));
    }

    window.__pcStreamLog = function (line, replaceLast) {
      if (!pcCon || !pcLive) return;
      if (replaceLast && logLines.length > 0) {
        logLines[logLines.length - 1] = line;
      } else {
        logLines.push(line);
      }
      if (logLines.length > 80) logLines = logLines.slice(-80);
      pcLive.hidden = false;
      pcLive.textContent = line;
      pcCon.textContent = logLines.join('\n');
      pcCon.scrollTop = pcCon.scrollHeight;
    };

    async function refreshEnv() {
      const env = await rpc('scanPcEnv', getCustomD());
      const storageBadge = document.getElementById('pc-storage-badge');
      if (env.customBaseDir) {
        baseInput.value = env.customBaseDir;
        storageBadge.textContent = `Активно: ${env.customBaseDir}`;
        storageBadge.className = 'badge diff-Easy';
      } else {
        storageBadge.textContent = 'C: (по умолчанию, настроен выбор C/D)';
        storageBadge.className = 'badge diff-Medium';
      }
      if (env.defaultProjectDir && !env.defaultProjectDir.includes('\\projects\\')) {
        lastDefaultProjectC = env.defaultProjectDir;
      }
      if (!dirInput.value || dirInput.value.includes('RustProjects')) {
        dirInput.value = targetDrive === 'D' ? `${getCustomD()}\\projects\\my_rust_app` : (env.defaultProjectDir || '');
      }
      updateDriveUi(false);
      const grid = document.getElementById('pc-env-grid');
      const items = [
        ['rustc', env.rustc],
        ['cargo', env.cargo],
        ['rustup', env.rustup],
        ['VS Code', env.code],
        ['Плагины VSC', env.vsc_exts || { installed: false, version: 'не проверено' }],
        ['Git', env.git],
        ['winget', env.winget]
      ];
      grid.innerHTML = items.map(([label, info]) => `
        <div class="crate-item" style="margin:0;">
          <div class="level-head">
            <strong>${label}</strong>
            <span class="badge ${info.installed ? 'diff-Easy' : 'diff-Hard'}">${info.installed ? 'OK' : 'Нет'}</span>
          </div>
          <p style="font-size:11.5px; word-break:break-word;">${info.version}</p>
        </div>
      `).join('');
    }

    document.getElementById('pc-btn-rescan').addEventListener('click', refreshEnv);

    document.getElementById('pc-btn-migrate-d').addEventListener('click', async () => {
      const target = getCustomD();
      logLines = [`💾 Настраиваю и переношу всё в ${target}…`];
      pcLive.hidden = false;
      pcLive.textContent = logLines[0];
      pcCon.className = 'console-box';
      pcCon.textContent = logLines[0];
      const res = await rpc('migrateToBaseDir', target);
      pcCon.className = `console-box ${res.ok ? 'is-ok' : 'is-err'}`;
      pcCon.textContent = res.log || (res.ok ? 'Готово!' : 'Ошибка переноса');
      pcLive.textContent = res.ok ? `✅ Теперь всё качается в ${res.baseDir}` : `❌ ${res.log}`;
      if (res.ok) targetDrive = 'D';
      if (res.defaultProjectDir) dirInput.value = res.defaultProjectDir;
      pcCon.scrollTop = pcCon.scrollHeight;
      refreshEnv();
    });

    document.getElementById('pc-btn-open-base').addEventListener('click', () => {
      rpc('openFolder', getCustomD());
    });

    panel.querySelectorAll('[data-pc-install]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const kind = btn.dataset.pcInstall;
        const customD = getCustomD();
        logLines = [`⏳ Запускаю задачу (${kind}) → Диск ${targetDrive}: (${targetDrive === 'D' ? customD : 'C:'})…`];
        pcLive.hidden = false;
        pcLive.textContent = logLines[0];
        pcCon.className = 'console-box';
        pcCon.textContent = logLines[0];
        const res = await rpc('installTool', kind, targetDrive, customD);
        pcCon.className = `console-box ${res.ok ? 'is-ok' : 'is-err'}`;
        if (!res.ok) {
          logLines.push(res.log || 'Ошибка установки');
          pcCon.textContent = logLines.join('\n');
        }
        pcLive.textContent = res.ok ? `✅ Установка на диск ${targetDrive}: завершена!` : `❌ ${res.log || 'Ошибка'}`;
        pcCon.scrollTop = pcCon.scrollHeight;
        refreshEnv();
      });
    });

    document.getElementById('pc-btn-init-proj').addEventListener('click', async () => {
      logLines = [`⏳ Создаю Cargo-проект (Диск ${targetDrive}:)…`];
      pcLive.hidden = false;
      pcLive.textContent = logLines[0];
      pcCon.className = 'console-box';
      pcCon.textContent = logLines[0];
      const res = await rpc('ensureCargoProject', dirInput.value, targetDrive, getCustomD());
      pcCon.className = `console-box ${res.ok ? 'is-ok' : 'is-err'}`;
      pcCon.textContent = res.log || 'Готово';
      pcLive.textContent = res.ok ? '✅ Проект готов' : `❌ ${res.log}`;
    });

    async function addCrate(spec) {
      const customD = getCustomD();
      logLines = [`⬇ [Диск ${targetDrive}:] Запускаю: cargo add ${spec}…`];
      pcLive.hidden = false;
      pcLive.textContent = logLines[0];
      pcCon.className = 'console-box';
      pcCon.textContent = logLines[0];
      const res = await rpc('cargoAddCrate', dirInput.value, spec, targetDrive, customD);
      pcCon.className = `console-box ${res.ok ? 'is-ok' : 'is-err'}`;
      if (res.log) {
        pcCon.textContent = res.log;
      }
      pcLive.textContent = res.ok ? `✅ Подключён крейт: ${spec} (${targetDrive}:)` : '❌ Ошибка cargo add (см. консоль ниже)';
      pcCon.scrollTop = pcCon.scrollHeight;
    }

    document.getElementById('pc-btn-add-custom').addEventListener('click', () => {
      const spec = document.getElementById('pc-custom-crate').value.trim();
      addCrate(spec);
    });

    panel.querySelectorAll('[data-add-crate]').forEach(btn => {
      btn.addEventListener('click', () => addCrate(btn.dataset.addCrate));
    });

    document.getElementById('pc-btn-open-dir').addEventListener('click', () => {
      rpc('openFolder', dirInput.value);
    });
    document.getElementById('pc-btn-open-vsc').addEventListener('click', () => {
      rpc('openInVscode', dirInput.value, getCustomD());
    });

    // Add quick jump pill on Map for Desktop users
    const jumps = document.querySelector('.quick-jumps');
    if (jumps) {
      const pcJump = document.createElement('button');
      pcJump.type = 'button';
      pcJump.className = 'jump-pill';
      pcJump.textContent = '🖥 Скачать Rust / Крейты / IDE';
      pcJump.addEventListener('click', () => tabBtn.click());
      jumps.prepend(pcJump);
    }

    refreshEnv();
  });
})();
