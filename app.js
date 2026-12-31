(() => {
  'use strict';

  const DATA = window.DGN_DATA;
  const COOKIE_NAME = 'dgn_v2';
  const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 365 days

  // --- Safe Browser Cookie Persistence (compact JSON, <4KB) ---
  function readCookie(name) {
    try {
      const pairs = (document.cookie || '').split(';');
      const prefix = name + '=';
      for (let i = 0; i < pairs.length; i++) {
        const part = pairs[i].trim();
        if (part.indexOf(prefix) === 0) {
          return decodeURIComponent(part.slice(prefix.length));
        }
      }
    } catch (e) {}
    return null;
  }

  function writeCookie(name, value) {
    try {
      const encoded = encodeURIComponent(value);
      if (encoded.length > 3800) return false; // Stay safely under 4KB limit
      document.cookie = `${name}=${encoded}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`;
      return true;
    } catch (e) {
      return false;
    }
  }

  function ensureAdmin() {
    if (!state.players.length) return;
    if (!state.players.some(p => p.isAdmin)) {
      state.players[0].isAdmin = true;
    }
  }

  function loadState() {
    try {
      const raw = readCookie(COOKIE_NAME);
      if (raw) {
        const d = JSON.parse(raw);
        if (Array.isArray(d.p)) {
          const players = d.p.slice(0, 12).map((x, idx) => ({
            id: String(x.i || 'p' + idx),
            name: String(x.n || `Player ${idx + 1}`).slice(0, 18),
            avatar: String(x.a || DATA.avatars[idx % DATA.avatars.length]),
            score: Math.max(0, Number(x.s) || 0),
            isAdmin: !!x.m
          }));
          if (players.length && !players.some(p => p.isAdmin)) players[0].isAdmin = true;
          return {
            players,
            turnIndex: players.length ? Math.min(Math.max(0, Number(d.t) || 0), players.length - 1) : 0,
            muted: !!d.u
          };
        }
      }
    } catch (e) {}
    // Default fresh state: 0 players!
    return { players: [], turnIndex: 0, muted: false };
  }

  let state = loadState();
  let streaks = {}; // in-memory trivia streaks per player id

  function saveState() {
    ensureAdmin();
    const compact = {
      p: state.players.map(p => ({ i: p.id, n: p.name.slice(0, 18), a: p.avatar, s: p.score, m: p.isAdmin ? 1 : 0 })),
      t: state.turnIndex,
      u: state.muted ? 1 : 0
    };
    writeCookie(COOKIE_NAME, JSON.stringify(compact));
  }

  function currentPlayer() {
    if (!state.players.length) return null;
    state.turnIndex = state.turnIndex % state.players.length;
    return state.players[state.turnIndex];
  }

  function getAdmin() {
    return state.players.find(p => p.isAdmin) || state.players[0] || null;
  }

  function nextTurn() {
    if (!state.players.length) return;
    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    saveState();
    renderScoreStrip();
  }

  function addScore(playerId, delta) {
    const p = state.players.find(x => x.id === playerId);
    if (!p) return;
    p.score = Math.max(0, (p.score || 0) + delta);
    saveState();
    renderScoreStrip();
  }

  // --- Audio (Web Audio API) ---
  let audioCtx = null;
  function ensureAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  const sfx = {
    tap: () => tone(520, 0.06, 'triangle', 0.08),
    lock: () => { tone(420, 0.07, 'triangle', 0.09, 0); tone(620, 0.08, 'triangle', 0.09, 0.06); },
    correct: () => {
      tone(523.25, 0.11, 'triangle', 0.14, 0);
      tone(659.25, 0.11, 'triangle', 0.14, 0.08);
      tone(783.99, 0.22, 'triangle', 0.16, 0.16);
    },
    wrong: () => { tone(210, 0.16, 'sawtooth', 0.1, 0); tone(155, 0.24, 'sawtooth', 0.1, 0.1); },
    tick: () => tone(880, 0.04, 'square', 0.04),
    buzzer: () => { tone(160, 0.4, 'sawtooth', 0.14, 0); tone(120, 0.45, 'sawtooth', 0.12, 0.08); },
    pass: () => tone(320, 0.12, 'sine', 0.1),
    fanfare: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.24, 'triangle', 0.14, i * 0.09))
  };

  // --- Confetti ---
  const confCanvas = document.getElementById('confetti-canvas');
  const confCtx = confCanvas.getContext('2d');
  let particles = [];
  let confRaf = null;

  function resizeConfetti() {
    confCanvas.width = window.innerWidth;
    confCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function launchConfetti(count = 75) {
    const colors = ['#ff6b35', '#ff2e93', '#00e5ff', '#ffd166', '#18e09e', '#9b5de5'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: window.innerWidth * (0.25 + Math.random() * 0.5),
        y: window.innerHeight * 0.25,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        size: 6 + Math.random() * 7,
        color: colors[i % colors.length],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        life: 110 + Math.random() * 40
      });
    }
    if (!confRaf) stepConfetti();
  }

  function stepConfetti() {
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    particles = particles.filter(p => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.36; p.rot += p.vrot; p.life -= 1;
      confCtx.save();
      confCtx.translate(p.x, p.y);
      confCtx.rotate((p.rot * Math.PI) / 180);
      confCtx.globalAlpha = Math.max(0, Math.min(1, p.life / 40));
      confCtx.fillStyle = p.color;
      confCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      confCtx.restore();
    }
    if (particles.length) confRaf = requestAnimationFrame(stepConfetti);
    else { confRaf = null; confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height); }
  }

  // --- Toast & Utils ---
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, s => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[s]));
  }

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  // --- Timers ---
  let activeIntervals = [];
  function clearTimers() {
    activeIntervals.forEach(id => clearInterval(id));
    activeIntervals = [];
  }
  function startInterval(fn, ms) {
    const id = setInterval(fn, ms);
    activeIntervals.push(id);
    return id;
  }

  // --- Router ---
  const mainEl = document.getElementById('main-content');
  let currentView = 'home';

  function go(view) {
    clearTimers();
    detachHeadsUpKeys();
    currentView = view;
    renderScoreStrip();
    if (view === 'home') renderHome();
    else if (view === 'trivia') renderTriviaSetup();
    else if (view === 'headsup') renderHeadsUpSetup();
    else if (view === 'impostor') renderImpostorSetup();
    else if (view === 'social') renderSocialSetup();
    else if (view === 'wavelength') renderWavelengthSetup();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- Topbar & Score Strip ---
  function updateSoundBtn() {
    const btn = document.getElementById('sound-btn');
    btn.textContent = state.muted ? '🔇' : '🔊';
    btn.title = state.muted ? 'Sound muted (tap to unmute)' : 'Sound on (tap to mute)';
  }

  function renderScoreStrip() {
    const strip = document.getElementById('score-strip');
    const turnBtn = document.getElementById('turn-pill');
    const cp = currentPlayer();
    if (!cp) {
      turnBtn.textContent = '0 Players';
      turnBtn.title = 'Tap to add your first player';
      if (strip) strip.innerHTML = '';
      return;
    }
    turnBtn.textContent = `${cp.avatar} ${cp.name}${cp.isAdmin ? ' 👑' : ''}`;
    turnBtn.title = 'Tap to advance active turn';
    if (!strip) return;
    strip.innerHTML = state.players.map((p, idx) => `
      <button class="player-chip ${idx === state.turnIndex ? 'is-turn' : ''}" data-turn-idx="${idx}" title="Switch turn to ${esc(p.name)}">
        <span class="player-avatar">${esc(p.avatar)}</span>
        <span class="player-meta">
          <div class="p-name">${esc(p.name)}${p.isAdmin ? ' <span title="Admin">👑</span>' : ''}</div>
          <div class="p-score">${p.score} pts</div>
        </span>
        ${idx === state.turnIndex ? '<span class="player-turn-dot"></span>' : ''}
      </button>
    `).join('');
    strip.querySelectorAll('[data-turn-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        sfx.tap();
        state.turnIndex = Number(btn.dataset.turnIdx);
        saveState();
        renderScoreStrip();
        toast(`Active turn: ${currentPlayer().name}`);
      });
    });
  }

  // --- Players & Admin Modal ---
  const playersModal = document.getElementById('players-modal');
  function openPlayersModal() {
    sfx.tap();
    renderPlayersModalBody();
    playersModal.classList.add('open');
  }
  function closePlayersModal() { playersModal.classList.remove('open'); }

  function renderPlayersModalBody() {
    const list = document.getElementById('players-list');
    const banner = document.getElementById('admin-banner');
    const adminCtrl = document.getElementById('admin-controls');
    const adminHint = document.getElementById('admin-hint');
    const resetBtn = document.getElementById('reset-scores-btn');
    const skipBtn = document.getElementById('admin-next-turn-btn');

    if (!state.players.length) {
      banner.classList.add('hidden');
      adminCtrl.classList.add('hidden');
      list.innerHTML = `<div class="center-text muted" style="padding:18px 8px">No players yet! The <strong>first player</strong> you add automatically becomes the 👑 <strong>Admin</strong>.</div>`;
      return;
    }

    const admin = getAdmin();
    banner.classList.remove('hidden');
    banner.innerHTML = `👑 <strong>${esc(admin.name)}</strong> is the Room Admin. Removing the Admin promotes the next player automatically.`;
    adminCtrl.classList.remove('hidden');
    resetBtn.disabled = false;
    skipBtn.disabled = state.players.length < 2;
    adminHint.textContent = `Admin controls (${admin.name}) • Scores & players persist in browser cookies.`;

    list.innerHTML = state.players.map((p, idx) => `
      <div class="player-row">
        <button class="mini-btn" data-avatar-idx="${idx}" title="Change avatar">${esc(p.avatar)}</button>
        <div style="flex:1;min-width:0;display:flex;align-items:center;gap:6px">
          <input type="text" value="${esc(p.name)}" data-name-idx="${idx}" maxlength="18" aria-label="Player name" />
          ${p.isAdmin ? '<span class="admin-badge">👑 Admin</span>' : ''}
        </div>
        <button class="mini-btn" data-minus-id="${p.id}" title="Subtract 1 point">−</button>
        <strong style="min-width:34px;text-align:center;color:var(--gold)">${p.score}</strong>
        <button class="mini-btn" data-plus-id="${p.id}" title="Add 1 point">+</button>
        <button class="mini-btn del" data-del-idx="${idx}" title="Remove player (Admin)">✕</button>
      </div>
    `).join('');

    list.querySelectorAll('[data-avatar-idx]').forEach(b => b.addEventListener('click', () => {
      sfx.tap();
      const i = Number(b.dataset.avatarIdx);
      const cur = DATA.avatars.indexOf(state.players[i].avatar);
      state.players[i].avatar = DATA.avatars[(cur + 1) % DATA.avatars.length];
      saveState(); renderPlayersModalBody(); renderScoreStrip();
    }));
    list.querySelectorAll('[data-name-idx]').forEach(inp => inp.addEventListener('input', () => {
      const i = Number(inp.dataset.nameIdx);
      state.players[i].name = inp.value.trim() || `Player ${i + 1}`;
      saveState(); renderScoreStrip();
    }));
    list.querySelectorAll('[data-minus-id]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); addScore(b.dataset.minusId, -1); renderPlayersModalBody();
    }));
    list.querySelectorAll('[data-plus-id]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); addScore(b.dataset.plusId, 1); renderPlayersModalBody();
    }));
    list.querySelectorAll('[data-del-idx]').forEach(b => b.addEventListener('click', () => {
      sfx.tap();
      const i = Number(b.dataset.delIdx);
      const removed = state.players.splice(i, 1)[0];
      if (removed && removed.isAdmin && state.players.length) {
        state.players[0].isAdmin = true;
        toast(`${state.players[0].name} is now the 👑 Admin`);
      }
      state.turnIndex = state.players.length ? state.turnIndex % state.players.length : 0;
      saveState(); renderPlayersModalBody(); renderScoreStrip();
      if (currentView === 'home') renderHome();
    }));
  }

  // --- Common Scoreboard Modal (Read-only, never reveals answers or interrupts timers) ---
  const sbModal = document.getElementById('scoreboard-modal');
  function openScoreboard() {
    sfx.tap();
    const body = document.getElementById('scoreboard-body');
    if (!state.players.length) {
      body.innerHTML = `<div class="center-text muted" style="padding:22px 10px">No players on the board yet. Add players to start tracking scores!</div>`;
    } else {
      const ranked = state.players.slice().sort((a, b) => b.score - a.score);
      const medals = ['🥇', '🥈', '🥉'];
      body.innerHTML = ranked.map((p, idx) => `
        <div class="lb-row ${idx === 0 && p.score > 0 ? 'rank-1' : ''}">
          <div class="lb-left">
            <span class="lb-rank">${medals[idx] || idx + 1}</span>
            <span style="font-size:1.35rem">${esc(p.avatar)}</span>
            <div style="min-width:0">
              <div style="font-weight:700;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <span>${esc(p.name)}</span>
                ${p.isAdmin ? '<span class="admin-badge">👑 Admin</span>' : ''}
              </div>
            </div>
          </div>
          <div class="lb-score">${p.score} pts</div>
        </div>
      `).join('');
    }
    sbModal.classList.add('open');
  }
  function closeScoreboard() { sbModal.classList.remove('open'); }

  // --- Per-Game Help Modal ---
  const helpModal = document.getElementById('help-modal');
  function openHelp(gameKey) {
    sfx.tap();
    const info = DATA.help[gameKey];
    if (!info) return;
    document.getElementById('help-modal-title').textContent = info.title;
    document.getElementById('help-body').innerHTML = `
      <ol class="help-list">
        ${info.steps.map(s => `<li>${esc(s)}</li>`).join('')}
      </ol>
      <div class="help-scoring"><strong style="color:var(--emerald)">Scoring:</strong> ${esc(info.scoring)}</div>
    `;
    helpModal.classList.add('open');
  }
  function closeHelp() { helpModal.classList.remove('open'); }

  // Global Header & Modal listeners
  document.getElementById('brand-home').addEventListener('click', () => { sfx.tap(); go('home'); });
  document.getElementById('sound-btn').addEventListener('click', () => {
    state.muted = !state.muted; saveState(); updateSoundBtn(); if (!state.muted) sfx.tap();
  });
  document.getElementById('players-btn').addEventListener('click', openPlayersModal);
  document.getElementById('scoreboard-btn').addEventListener('click', openScoreboard);
  document.getElementById('turn-pill').addEventListener('click', () => {
    if (!state.players.length) { openPlayersModal(); return; }
    sfx.tap(); nextTurn(); toast(`Next up: ${currentPlayer().name}`);
  });
  document.getElementById('close-players-modal').addEventListener('click', closePlayersModal);
  document.getElementById('close-scoreboard-modal').addEventListener('click', closeScoreboard);
  document.getElementById('sb-close-btn').addEventListener('click', closeScoreboard);
  document.getElementById('sb-manage-btn').addEventListener('click', () => { closeScoreboard(); openPlayersModal(); });
  document.getElementById('close-help-modal').addEventListener('click', closeHelp);
  document.getElementById('help-got-it-btn').addEventListener('click', closeHelp);
  [playersModal, sbModal, helpModal].forEach(m => m.addEventListener('click', e => {
    if (e.target === m) m.classList.remove('open');
  }));

  document.getElementById('add-player-form').addEventListener('submit', e => {
    e.preventDefault();
    const inp = document.getElementById('new-player-name');
    const name = inp.value.trim();
    if (!name) return;
    if (state.players.length >= 12) { toast('Max 12 players allowed'); return; }
    sfx.tap();
    const isFirst = state.players.length === 0;
    state.players.push({
      id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 99),
      name: name.slice(0, 18),
      avatar: DATA.avatars[state.players.length % DATA.avatars.length],
      score: 0,
      isAdmin: isFirst
    });
    inp.value = '';
    saveState();
    renderPlayersModalBody();
    renderScoreStrip();
    if (isFirst) toast(`👑 ${name} joined as Admin!`);
    if (currentView === 'home') renderHome();
  });

  document.getElementById('admin-next-turn-btn').addEventListener('click', () => {
    if (state.players.length < 2) return;
    sfx.tap(); nextTurn(); toast(`Admin skipped turn → ${currentPlayer().name}`);
  });

  document.getElementById('reset-scores-btn').addEventListener('click', () => {
    if (!state.players.length) return;
    sfx.pass();
    state.players.forEach(p => { p.score = 0; });
    streaks = {};
    state.turnIndex = 0;
    saveState(); renderPlayersModalBody(); renderScoreStrip();
    toast('Admin reset all scores to 0');
  });

  function gameHeaderHTML(title, gameKey, backLabel = '← Lobby') {
    return `
      <div class="panel-header">
        <h2 class="panel-title">${title}</h2>
        <div class="panel-header-actions">
          <button class="help-btn-inline" data-help="${gameKey}" title="How to play">? Help</button>
          <button class="back-btn" data-back>${backLabel}</button>
        </div>
      </div>
    `;
  }

  function wireHelpButtons(container = mainEl) {
    container.querySelectorAll('[data-help]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openHelp(btn.dataset.help);
      });
    });
  }

  function renderNeedPlayers(minCount, gameTitle, gameKey) {
    mainEl.innerHTML = `
      <section class="view panel center-text">
        ${gameHeaderHTML(gameTitle, gameKey)}
        <div style="font-size:2.6rem;margin:10px 0">👥</div>
        <h3>Add at least ${minCount} ${minCount === 1 ? 'player' : 'players'} to play</h3>
        <p class="muted">You currently have <strong>${state.players.length}</strong> ${state.players.length === 1 ? 'player' : 'players'}. The first person added becomes the 👑 Admin.</p>
        <div class="btn-row mt-18">
          <button class="btn btn-primary btn-lg" id="need-add-btn">+ Add Players</button>
          <button class="btn btn-secondary" data-back>← Back to Lobby</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); go('home'); });
    document.getElementById('need-add-btn').addEventListener('click', openPlayersModal);
  }

  // --- HOME LOBBY ---
  function renderHome() {
    const emptyCTA = state.players.length === 0 ? `
      <div class="empty-lobby-card">
        <div>
          <h3>👋 Welcome! Add your crew to start</h3>
          <p>Start with 0 players — the <strong>first player</strong> added automatically gets the 👑 <strong>Admin</strong> role. Everything saves in browser cookies.</p>
        </div>
        <button class="btn btn-primary btn-lg" id="empty-add-cta">+ Add First Player</button>
      </div>
    ` : '';

    mainEl.innerHTML = `
      <section class="view">
        <div class="hero">
          <div class="hero-eyebrow">🎉 Ultimate Room Party • 2025–2026 Edition</div>
          <h1>One Screen. Five Games. <span class="grad-text">Zero Peeking.</span></h1>
          <p>Pass one phone around the couch or cast to a TV. Private turn-by-turn curtains keep answers secret, while the live Scoreboard stays one tap away.</p>
        </div>
        ${emptyCTA}
        <div class="games-grid">
          <div class="game-card-wrap game-card-featured">
            <button class="card-help-btn" data-help="trivia" title="How to play Trivia" aria-label="Trivia help">?</button>
            <button class="game-card" data-go="trivia" style="--accent: linear-gradient(90deg, var(--gold), var(--saffron), var(--magenta));">
              <span class="game-tag">25 Real Questions • Private Mode</span>
              <div class="game-icon">🔥</div>
              <h2>Desi Meme &amp; Bollywood Trivia (2025–2026)</h2>
              <p>Each player answers privately behind a curtain before the reveal — no peeking! Covers viral 2025–2026 Indian memes, reels audio, cricket moments, and cinema.</p>
              <div class="game-card-footer"><span>Play Trivia • 20s Timer</span><span>→</span></div>
            </button>
          </div>

          <div class="game-card-wrap">
            <button class="card-help-btn" data-help="headsup" title="How to play Heads Up" aria-label="Heads Up help">?</button>
            <button class="game-card" data-go="headsup" style="--accent: linear-gradient(90deg, var(--emerald), var(--cyan));">
              <span class="game-tag">60s Chaos</span>
              <div class="game-icon">🎬</div>
              <h2>Heads Up / Act It Out</h2>
              <p>Act out Bollywood movies, desi situations, and slang with tap, keyboard, or optional mobile tilt controls.</p>
              <div class="game-card-footer"><span>Start Round</span><span>→</span></div>
            </button>
          </div>

          <div class="game-card-wrap">
            <button class="card-help-btn" data-help="impostor" title="How to play Impostor" aria-label="Impostor help">?</button>
            <button class="game-card" data-go="impostor" style="--accent: linear-gradient(90deg, var(--danger), var(--magenta));">
              <span class="game-tag">3+ Players • Private Vote</span>
              <div class="game-icon">🕵️</div>
              <h2>Impostor (Desi Edition)</h2>
              <p>Secret role cards and private ballot voting behind a curtain. Bluff your way through foods, cities, and Bollywood.</p>
              <div class="game-card-footer"><span>Pass &amp; Bluff</span><span>→</span></div>
            </button>
          </div>

          <div class="game-card-wrap">
            <button class="card-help-btn" data-help="social" title="How to play Most Likely To / NHIE" aria-label="Social game help">?</button>
            <button class="game-card" data-go="social" style="--accent: linear-gradient(90deg, var(--magenta), var(--violet));">
              <span class="game-tag">4 Party Packs • Private Vote</span>
              <div class="game-icon">🗳️</div>
              <h2>Most Likely To / NHIE</h2>
              <p>Chill, Chaotic, Desi Household, and Late Night packs. Lock in votes privately and reveal totals only.</p>
              <div class="game-card-footer"><span>Expose Everyone</span><span>→</span></div>
            </button>
          </div>

          <div class="game-card-wrap">
            <button class="card-help-btn" data-help="wavelength" title="How to play Hot Take Dial" aria-label="Wavelength help">?</button>
            <button class="game-card" data-go="wavelength" style="--accent: linear-gradient(90deg, var(--cyan), var(--gold));">
              <span class="game-tag">Hot Take Dial</span>
              <div class="game-icon">🎛️</div>
              <h2>Wavelength (Desi Spectrum)</h2>
              <p>Peek the target secretly, give one killer clue, pass the dial, and chase the 4-point bullseye.</p>
              <div class="game-card-footer"><span>Spin the Dial</span><span>→</span></div>
            </button>
          </div>
        </div>
      </section>
    `;
    const cta = document.getElementById('empty-add-cta');
    if (cta) cta.addEventListener('click', openPlayersModal);
    wireHelpButtons();
    mainEl.querySelectorAll('[data-go]').forEach(card => {
      card.addEventListener('click', () => { sfx.tap(); go(card.dataset.go); });
    });
  }

  // --- GAME 1: DESI MEME & BOLLYWOOD TRIVIA (Private per-player locking!) ---
  let triviaCfg = { cat: 'Mixed', length: 10 };
  let triviaRun = null;

  function renderTriviaSetup() {
    if (!state.players.length) { renderNeedPlayers(1, '🔥 Desi Meme & Bollywood Trivia', 'trivia'); return; }
    const cats = ['Mixed', '2025 Memes', '2026 Memes', 'Bollywood'];
    const lens = [5, 10, 15, 25];
    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML('🔥 Desi Meme &amp; Bollywood Trivia', 'trivia')}
        <p class="muted"><strong>Private Pass Mode:</strong> Every player locks in their answer behind a privacy curtain for the same question. Nobody sees who picked what — scores update silently on reveal!</p>
        <div class="setting-label">Category Filter</div>
        <div class="pill-group">
          ${cats.map(c => `<button class="pill ${triviaCfg.cat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
        </div>
        <div class="setting-label">Round Length</div>
        <div class="pill-group">
          ${lens.map(n => `<button class="pill ${triviaCfg.length === n ? 'active' : ''}" data-len="${n}">${n === 25 ? 'All Available' : `${n} Questions`}</button>`).join('')}
        </div>
        <div class="btn-row mt-18">
          <button class="btn btn-primary btn-lg" id="start-trivia">Start Trivia (${state.players.length} ${state.players.length === 1 ? 'player' : 'players'})</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); go('home'); });
    mainEl.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); triviaCfg.cat = b.dataset.cat; renderTriviaSetup();
    }));
    mainEl.querySelectorAll('[data-len]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); triviaCfg.length = Number(b.dataset.len); renderTriviaSetup();
    }));
    document.getElementById('start-trivia').addEventListener('click', startTrivia);
  }

  function startTrivia() {
    sfx.tap();
    let pool = triviaCfg.cat === 'Mixed' ? DATA.trivia : DATA.trivia.filter(q => q.cat === triviaCfg.cat);
    pool = shuffle(pool).slice(0, triviaCfg.length);
    triviaRun = {
      pool,
      idx: 0,
      turnInQ: 0,
      unlocked: state.players.length === 1, // Single player skips curtain
      picks: [], // { playerId, choice, timeLeft } kept strictly private
      phase: 'ask', // 'ask' | 'reveal'
      timeLeft: 20,
      roundRightCount: 0
    };
    renderTriviaStep();
  }

  function renderTriviaStep() {
    clearTimers();
    const r = triviaRun;
    if (r.idx >= r.pool.length) {
      sfx.fanfare();
      launchConfetti(90);
      mainEl.innerHTML = `
        <section class="view panel center-text">
          ${gameHeaderHTML('🏁 Trivia Complete', 'trivia')}
          <div style="font-size:3rem;margin:8px 0">🏆</div>
          <h2>Final standings are live!</h2>
          <p class="muted">Individual picks stay private. Open the <strong>Scoreboard</strong> to see who rules 2025–2026 meme culture.</p>
          <div class="btn-row mt-18">
            <button class="btn btn-primary btn-lg" id="triv-open-sb">🏆 View Scoreboard</button>
            <button class="btn btn-secondary" id="triv-again">Play Again</button>
            <button class="btn btn-secondary" id="triv-home">Lobby</button>
          </div>
        </section>
      `;
      wireHelpButtons();
      mainEl.querySelector('[data-back]').addEventListener('click', () => go('home'));
      document.getElementById('triv-open-sb').addEventListener('click', openScoreboard);
      document.getElementById('triv-again').addEventListener('click', renderTriviaSetup);
      document.getElementById('triv-home').addEventListener('click', () => go('home'));
      return;
    }

    const q = r.pool[r.idx];
    if (r.phase === 'reveal') {
      mainEl.innerHTML = `
        <section class="view panel">
          ${gameHeaderHTML(`🔥 Q ${r.idx + 1}/${r.pool.length} Reveal`, 'trivia', '← Exit')}
          <h2 class="trivia-q">${esc(q.q)}</h2>
          <div class="options-grid">
            ${q.options.map((opt, i) => `
              <button class="option-btn ${i === q.answer ? 'correct' : ''}" disabled>
                <span class="option-key">${String.fromCharCode(65 + i)}</span>
                <span>${esc(opt)}</span>
              </button>
            `).join('')}
          </div>
          <div class="explain-box">
            <strong>✅ Answer: ${esc(q.options[q.answer])} (${r.roundRightCount}/${state.players.length} got it!)</strong>
            <div>${esc(q.explain)}</div>
            <div class="muted mt-12" style="font-size:0.82rem">Scores updated silently — individual picks remain private.</div>
          </div>
          <div class="btn-row mt-18">
            <button class="btn btn-primary btn-lg" id="triv-next-q">${r.idx + 1 >= r.pool.length ? 'Finish Round →' : 'Next Question →'}</button>
          </div>
        </section>
      `;
      wireHelpButtons();
      mainEl.querySelector('[data-back]').addEventListener('click', () => go('home'));
      document.getElementById('triv-next-q').addEventListener('click', () => {
        sfx.tap();
        r.idx += 1;
        r.turnInQ = 0;
        r.picks = [];
        r.phase = 'ask';
        r.unlocked = state.players.length === 1;
        renderTriviaStep();
      });
      return;
    }

    const p = state.players[r.turnInQ];
    const statusChips = state.players.map((pl, idx) =>
      `<span class="status-chip ${idx < r.picks.length ? 'done' : ''}">${esc(pl.avatar)} ${esc(pl.name)} ${idx < r.picks.length ? '✓ Locked' : '…'}</span>`
    ).join('');

    if (!r.unlocked) {
      mainEl.innerHTML = `
        <section class="view panel center-text">
          ${gameHeaderHTML(`🔥 Q ${r.idx + 1}/${r.pool.length} • ${esc(q.cat)}`, 'trivia', '← Exit')}
          <div class="status-pills">${statusChips}</div>
          <div class="privacy-curtain">
            <div style="font-size:2.6rem">🔒</div>
            <h3>Pass to ${esc(p.avatar)} <span style="color:var(--gold)">${esc(p.name)}</span></h3>
            <p class="muted">No peeking! Your pick will lock privately before passing to the next player.</p>
            <button class="btn btn-primary btn-lg mt-12" id="triv-unlock">Tap to Unlock Question</button>
          </div>
        </section>
      `;
      wireHelpButtons();
      mainEl.querySelector('[data-back]').addEventListener('click', () => go('home'));
      document.getElementById('triv-unlock').addEventListener('click', () => {
        sfx.tap(); r.unlocked = true; renderTriviaStep();
      });
      return;
    }

    r.timeLeft = 20;
    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML(`🔥 Q ${r.idx + 1}/${r.pool.length} • ${esc(q.cat)}`, 'trivia', '← Exit')}
        <div class="hud-row">
          <span class="hud-badge">${esc(p.avatar)} ${esc(p.name)}’s private turn</span>
          <span class="hud-badge streak">🔥 Streak: ${streaks[p.id] || 0}</span>
          <span class="hud-badge" id="triv-clock">⏱ 20s</span>
        </div>
        <div class="timer-track"><div class="timer-fill" id="triv-bar"></div></div>
        <h2 class="trivia-q">${esc(q.q)}</h2>
        <div class="options-grid">
          ${q.options.map((opt, i) => `
            <button class="option-btn" data-opt="${i}">
              <span class="option-key">${String.fromCharCode(65 + i)}</span>
              <span>${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => go('home'));
    mainEl.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => lockTriviaPick(Number(btn.dataset.opt)));
    });

    startInterval(() => {
      r.timeLeft -= 1;
      const clock = document.getElementById('triv-clock');
      const bar = document.getElementById('triv-bar');
      if (clock) clock.textContent = `⏱ ${Math.max(0, r.timeLeft)}s`;
      if (bar) bar.style.width = `${Math.max(0, (r.timeLeft / 20) * 100)}%`;
      if (r.timeLeft <= 5 && r.timeLeft > 0) sfx.tick();
      if (r.timeLeft <= 0) lockTriviaPick(-1);
    }, 1000);
  }

  function lockTriviaPick(choice) {
    clearTimers();
    const r = triviaRun;
    const p = state.players[r.turnInQ];
    r.picks.push({ playerId: p.id, choice, timeLeft: Math.max(0, r.timeLeft) });
    sfx.lock();

    if (r.turnInQ + 1 < state.players.length) {
      r.turnInQ += 1;
      r.unlocked = false;
      toast(`${p.name}’s answer locked privately!`);
      renderTriviaStep();
    } else {
      // Score everyone privately & show aggregate reveal
      const q = r.pool[r.idx];
      let rightCount = 0;
      r.picks.forEach(pk => {
        if (pk.choice === q.answer) {
          rightCount += 1;
          streaks[pk.playerId] = (streaks[pk.playerId] || 0) + 1;
          const speed = Math.round((pk.timeLeft / 20) * 5);
          const sBonus = streaks[pk.playerId] >= 2 ? (streaks[pk.playerId] - 1) * 2 : 0;
          addScore(pk.playerId, 10 + speed + sBonus);
        } else {
          streaks[pk.playerId] = 0;
        }
      });
      r.roundRightCount = rightCount;
      r.phase = 'reveal';
      if (rightCount > 0) { sfx.correct(); if (rightCount === state.players.length) launchConfetti(40); }
      else sfx.wrong();
      renderTriviaStep();
    }
  }

  // --- GAME 2: HEADS UP / ACT IT OUT ---
  let huCfg = { deck: 'Mix All', tilt: false };
  let huRun = null;
  let huKeyHandler = null;
  let huTiltHandler = null;
  let huTiltLocked = false;

  function detachHeadsUpKeys() {
    if (huKeyHandler) { window.removeEventListener('keydown', huKeyHandler); huKeyHandler = null; }
    if (huTiltHandler) { window.removeEventListener('deviceorientation', huTiltHandler); huTiltHandler = null; }
  }

  function renderHeadsUpSetup() {
    if (!state.players.length) { renderNeedPlayers(1, '🎬 Heads Up / Act It Out', 'headsup'); return; }
    const decks = ['Mix All', ...Object.keys(DATA.headsup)];
    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML('🎬 Heads Up / Act It Out', 'headsup')}
        <p class="muted">60 seconds! Hold it on your forehead or show on a TV. Tap <strong>Got It</strong> / <strong>Pass</strong>, use arrow keys, or turn on mobile tilt.</p>
        <div class="setting-label">Choose Deck</div>
        <div class="pill-group">
          ${decks.map(d => `<button class="pill ${huCfg.deck === d ? 'active' : ''}" data-deck="${d}">${d}</button>`).join('')}
        </div>
        <div class="setting-label">Mobile Tilt Controls (Optional)</div>
        <div class="pill-group">
          <button class="pill ${!huCfg.tilt ? 'active' : ''}" id="tilt-off">Tap / Keys Only</button>
          <button class="pill ${huCfg.tilt ? 'active' : ''}" id="tilt-on">Enable Tilt</button>
        </div>
        <div class="btn-row mt-18">
          <button class="btn btn-primary btn-lg" id="start-hu">Start 60s for ${esc(currentPlayer().name)}</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); go('home'); });
    mainEl.querySelectorAll('[data-deck]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); huCfg.deck = b.dataset.deck; renderHeadsUpSetup();
    }));
    document.getElementById('tilt-off').addEventListener('click', () => { sfx.tap(); huCfg.tilt = false; renderHeadsUpSetup(); });
    document.getElementById('tilt-on').addEventListener('click', async () => {
      sfx.tap();
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const res = await DeviceOrientationEvent.requestPermission();
          if (res !== 'granted') { toast('Motion permission denied — using tap controls'); return; }
        } catch (e) { toast('Tilt unavailable on this device'); return; }
      }
      huCfg.tilt = true; toast('Tilt enabled: dip down = Got It, tilt up = Pass'); renderHeadsUpSetup();
    });
    document.getElementById('start-hu').addEventListener('click', startHeadsUp);
  }

  function startHeadsUp() {
    sfx.tap();
    const cards = huCfg.deck === 'Mix All' ? Object.values(DATA.headsup).flat() : DATA.headsup[huCfg.deck];
    huRun = { pool: shuffle(cards), idx: 0, timeLeft: 60, got: [], passed: [], active: true };
    renderHeadsUpPlay();

    huKeyHandler = e => {
      if (!huRun || !huRun.active) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); huAction(true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); huAction(false); }
    };
    window.addEventListener('keydown', huKeyHandler);

    if (huCfg.tilt && typeof DeviceOrientationEvent !== 'undefined') {
      huTiltHandler = e => {
        if (!huRun || !huRun.active || e.beta === null) return;
        if (huTiltLocked) {
          if (Math.abs(e.beta) < 40 || (e.beta > 60 && e.beta < 110)) huTiltLocked = false;
          return;
        }
        if (e.beta > 125) { huTiltLocked = true; huAction(false); }
        else if (e.beta < 35) { huTiltLocked = true; huAction(true); }
      };
      window.addEventListener('deviceorientation', huTiltHandler);
    }

    startInterval(() => {
      if (!huRun || !huRun.active) return;
      huRun.timeLeft -= 1;
      const tEl = document.getElementById('hu-clock');
      const bEl = document.getElementById('hu-bar');
      if (tEl) tEl.textContent = `${huRun.timeLeft}s`;
      if (bEl) bEl.style.width = `${Math.max(0, (huRun.timeLeft / 60) * 100)}%`;
      if (huRun.timeLeft <= 5 && huRun.timeLeft > 0) sfx.tick();
      if (huRun.timeLeft <= 0) finishHeadsUp();
    }, 1000);
  }

  function renderHeadsUpPlay() {
    const r = huRun;
    const word = r.pool[r.idx % r.pool.length];
    const cp = currentPlayer();
    mainEl.innerHTML = `
      <section class="view panel">
        <div class="panel-header">
          <span class="hud-badge">${esc(cp.avatar)} ${esc(cp.name)} • Got: ${r.got.length}</span>
          <span class="headsup-timer" id="hu-clock">${r.timeLeft}s</span>
          <div class="panel-header-actions">
            <button class="help-btn-inline" data-help="headsup">?</button>
            <button class="back-btn" id="hu-end">End</button>
          </div>
        </div>
        <div class="timer-track"><div class="timer-fill" id="hu-bar" style="width:${(r.timeLeft / 60) * 100}%"></div></div>
        <div class="headsup-stage" id="hu-stage">
          <div class="headsup-sub">${esc(huCfg.deck)}</div>
          <div class="headsup-word">${esc(word)}</div>
          <div class="headsup-sub">No saying the word! Act, hum, or describe it.</div>
        </div>
        <div class="headsup-controls">
          <button class="btn btn-warn" id="hu-pass">⏭ Pass (←)</button>
          <button class="btn btn-success" id="hu-got">✅ Got It! (→)</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    document.getElementById('hu-end').addEventListener('click', finishHeadsUp);
    document.getElementById('hu-pass').addEventListener('click', () => huAction(false));
    document.getElementById('hu-got').addEventListener('click', () => huAction(true));
  }

  function huAction(isGot) {
    if (!huRun || !huRun.active) return;
    const word = huRun.pool[huRun.idx % huRun.pool.length];
    if (isGot) { huRun.got.push(word); sfx.correct(); }
    else { huRun.passed.push(word); sfx.pass(); }
    huRun.idx += 1;
    renderHeadsUpPlay();
    const stage = document.getElementById('hu-stage');
    if (stage) {
      stage.classList.add(isGot ? 'flash-got' : 'flash-pass');
      setTimeout(() => stage.classList.remove('flash-got', 'flash-pass'), 180);
    }
  }

  function finishHeadsUp() {
    clearTimers(); detachHeadsUpKeys();
    if (!huRun) return;
    huRun.active = false;
    sfx.buzzer();
    const cp = currentPlayer();
    const pts = huRun.got.length * 2;
    addScore(cp.id, pts);
    if (huRun.got.length >= 4) launchConfetti(70);

    const items = [
      ...huRun.got.map(w => `<div class="summary-item got"><span>${esc(w)}</span><span style="color:var(--emerald)">Got It (+2)</span></div>`),
      ...huRun.passed.map(w => `<div class="summary-item pass"><span>${esc(w)}</span><span style="color:var(--gold)">Passed</span></div>`)
    ].join('') || '<div class="muted center-text">No cards played this round.</div>';

    mainEl.innerHTML = `
      <section class="view panel center-text">
        <div class="hud-badge streak">${esc(cp.avatar)} ${esc(cp.name)} scored</div>
        <div class="big-score">+${pts} pts</div>
        <p class="muted">${huRun.got.length} got • ${huRun.passed.length} passed</p>
        <div class="summary-list">${items}</div>
        <div class="btn-row">
          <button class="btn btn-primary btn-lg" id="hu-next-p">Next Player →</button>
          <button class="btn btn-secondary" id="hu-lobby">Lobby</button>
        </div>
      </section>
    `;
    document.getElementById('hu-next-p').addEventListener('click', () => { sfx.tap(); nextTurn(); renderHeadsUpSetup(); });
    document.getElementById('hu-lobby').addEventListener('click', () => { sfx.tap(); go('home'); });
  }

  // --- GAME 3: IMPOSTOR / UNDERCOVER (Secret role + Private ballot!) ---
  let impCfg = { cat: 'Desi Foods', mins: 3, showHint: true };
  let impRun = null;

  function renderImpostorSetup() {
    if (state.players.length < 3) { renderNeedPlayers(3, '🕵️ Impostor (Desi Edition)', 'impostor'); return; }
    const cats = Object.keys(DATA.impostor);
    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML('🕵️ Impostor (Desi Edition)', 'impostor')}
        <p class="muted">Pass privately to all <strong>${state.players.length} players</strong>. Everyone sees the secret word except 1 Impostor — and votes are cast privately behind a curtain!</p>
        <div class="setting-label">Secret Word Category</div>
        <div class="pill-group">
          ${cats.map(c => `<button class="pill ${impCfg.cat === c ? 'active' : ''}" data-icat="${c}">${c}</button>`).join('')}
        </div>
        <div class="setting-label">Discussion Timer</div>
        <div class="pill-group">
          ${[1, 2, 3, 5].map(m => `<button class="pill ${impCfg.mins === m ? 'active' : ''}" data-imins="${m}">${m} min</button>`).join('')}
        </div>
        <div class="setting-label">Impostor Clue Hint</div>
        <div class="pill-group">
          <button class="pill ${impCfg.showHint ? 'active' : ''}" id="hint-on">Show subtle hint</button>
          <button class="pill ${!impCfg.showHint ? 'active' : ''}" id="hint-off">No hint (Hard)</button>
        </div>
        <div class="btn-row mt-18">
          <button class="btn btn-primary btn-lg" id="start-imp">Deal Secret Cards</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); go('home'); });
    mainEl.querySelectorAll('[data-icat]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); impCfg.cat = b.dataset.icat; renderImpostorSetup();
    }));
    mainEl.querySelectorAll('[data-imins]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); impCfg.mins = Number(b.dataset.imins); renderImpostorSetup();
    }));
    document.getElementById('hint-on').addEventListener('click', () => { sfx.tap(); impCfg.showHint = true; renderImpostorSetup(); });
    document.getElementById('hint-off').addEventListener('click', () => { sfx.tap(); impCfg.showHint = false; renderImpostorSetup(); });
    document.getElementById('start-imp').addEventListener('click', startImpostor);
  }

  function startImpostor() {
    sfx.tap();
    const list = DATA.impostor[impCfg.cat];
    const pick = list[Math.floor(Math.random() * list.length)];
    const impIdx = Math.floor(Math.random() * state.players.length);
    impRun = { pick, impIdx, step: 0, revealed: false, timeLeft: impCfg.mins * 60, voteStep: 0, voteUnlocked: false, votes: [] };
    renderImpostorPass();
  }

  function renderImpostorPass() {
    const r = impRun;
    const p = state.players[r.step];
    const isImp = r.step === r.impIdx;
    mainEl.innerHTML = `
      <section class="view panel center-text">
        ${gameHeaderHTML(`🕵️ Deal ${r.step + 1}/${state.players.length}`, 'impostor', '← Cancel')}
        <h2>Pass privately to ${esc(p.avatar)} <span style="color:var(--gold)">${esc(p.name)}</span></h2>
        <div class="secret-card ${r.revealed ? 'revealed' + (isImp ? ' impostor' : '') : ''}" id="imp-card">
          ${!r.revealed ? `
            <div style="font-size:2.4rem">🤫</div>
            <div class="secret-word">Tap to Reveal Role</div>
            <div class="muted">Make sure nobody else is peeking!</div>
          ` : isImp ? `
            <div style="font-size:2.4rem">🕵️</div>
            <div class="secret-word" style="color:var(--danger)">YOU ARE THE IMPOSTOR</div>
            <div class="muted">${impCfg.showHint ? `Category: ${esc(impCfg.cat)} • Hint: ${esc(r.pick.hint)}` : `Category: ${esc(impCfg.cat)} (No hint!)`}</div>
          ` : `
            <div class="muted">Secret Word (${esc(impCfg.cat)})</div>
            <div class="secret-word" style="color:var(--cyan)">${esc(r.pick.word)}</div>
            <div class="muted">Give a subtle clue — don’t make it too obvious!</div>
          `}
        </div>
        <div class="btn-row">
          ${r.revealed ? `<button class="btn btn-primary btn-lg" id="imp-next">${r.step + 1 >= state.players.length ? 'Start Discussion →' : 'Hide & Pass Next →'}</button>` : ''}
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); renderImpostorSetup(); });
    document.getElementById('imp-card').addEventListener('click', () => { sfx.tap(); r.revealed = !r.revealed; renderImpostorPass(); });
    const nb = document.getElementById('imp-next');
    if (nb) nb.addEventListener('click', () => {
      sfx.lock(); r.step += 1; r.revealed = false;
      if (r.step >= state.players.length) renderImpostorDiscuss();
      else renderImpostorPass();
    });
  }

  function renderImpostorDiscuss() {
    clearTimers();
    const r = impRun;
    mainEl.innerHTML = `
      <section class="view panel center-text">
        ${gameHeaderHTML('🕵️ Discussion', 'impostor', '← Cancel')}
        <div class="hud-badge streak">Category: ${esc(impCfg.cat)}</div>
        <div class="big-score" id="imp-timer">${formatMMSS(r.timeLeft)}</div>
        <p class="muted">Go around saying ONE clue word each. When ready, start the <strong>private ballot</strong> so nobody sees how others vote!</p>
        <div class="btn-row mt-18">
          <button class="btn btn-danger btn-lg" id="imp-start-vote">Start Private Vote →</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); renderImpostorSetup(); });
    document.getElementById('imp-start-vote').addEventListener('click', () => {
      clearTimers(); sfx.tap(); r.voteStep = 0; r.voteUnlocked = false; r.votes = []; renderImpostorVote();
    });
    startInterval(() => {
      r.timeLeft -= 1;
      const el = document.getElementById('imp-timer');
      if (el) el.textContent = formatMMSS(Math.max(0, r.timeLeft));
      if (r.timeLeft === 10) sfx.tick();
      if (r.timeLeft <= 0) { clearTimers(); sfx.buzzer(); toast('Time up! Tap Start Private Vote'); }
    }, 1000);
  }

  function renderImpostorVote() {
    const r = impRun;
    const voter = state.players[r.voteStep];
    const chips = state.players.map((pl, idx) =>
      `<span class="status-chip ${idx < r.votes.length ? 'done' : ''}">${esc(pl.avatar)} ${esc(pl.name)} ${idx < r.votes.length ? '✓ Voted' : '…'}</span>`
    ).join('');

    if (!r.voteUnlocked) {
      mainEl.innerHTML = `
        <section class="view panel center-text">
          ${gameHeaderHTML('🕵️ Private Ballot', 'impostor', '← Cancel')}
          <div class="status-pills">${chips}</div>
          <div class="privacy-curtain">
            <div style="font-size:2.5rem">🗳️</div>
            <h3>Pass to ${esc(voter.avatar)} <span style="color:var(--gold)">${esc(voter.name)}</span></h3>
            <p class="muted">Tap to cast your secret vote. Individual votes stay hidden forever!</p>
            <button class="btn btn-primary btn-lg mt-12" id="imp-unlock-vote">Tap to Vote Privately</button>
          </div>
        </section>
      `;
      wireHelpButtons();
      mainEl.querySelector('[data-back]').addEventListener('click', () => renderImpostorSetup());
      document.getElementById('imp-unlock-vote').addEventListener('click', () => {
        sfx.tap(); r.voteUnlocked = true; renderImpostorVote();
      });
      return;
    }

    mainEl.innerHTML = `
      <section class="view panel center-text">
        ${gameHeaderHTML(`🕵️ ${esc(voter.name)}’s Secret Vote`, 'impostor', '← Cancel')}
        <p class="muted">Who do you think is the Impostor? Your pick locks immediately.</p>
        <div class="suspect-grid">
          ${state.players.map((p, idx) => `
            <button class="suspect-btn" data-vidx="${idx}">
              <span style="font-size:1.7rem">${esc(p.avatar)}</span>
              <span>${esc(p.name)}</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => renderImpostorSetup());
    mainEl.querySelectorAll('[data-vidx]').forEach(b => b.addEventListener('click', () => {
      sfx.lock();
      r.votes.push(Number(b.dataset.vidx));
      if (r.voteStep + 1 < state.players.length) {
        r.voteStep += 1;
        r.voteUnlocked = false;
        toast('Vote locked privately!');
        renderImpostorVote();
      } else {
        revealImpostor();
      }
    }));
  }

  function revealImpostor() {
    clearTimers();
    const r = impRun;
    const counts = {};
    r.votes.forEach(idx => { counts[idx] = (counts[idx] || 0) + 1; });
    const topIdx = Number(Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]);
    const realImp = state.players[r.impIdx];
    const accused = state.players[topIdx];
    const caught = topIdx === r.impIdx;

    if (caught) {
      sfx.fanfare(); launchConfetti(85);
      state.players.forEach((p, idx) => { if (idx !== r.impIdx) addScore(p.id, 3); });
    } else {
      sfx.buzzer();
      addScore(realImp.id, 5);
    }

    mainEl.innerHTML = `
      <section class="view panel center-text">
        <div style="font-size:3rem">${caught ? '🎉' : '😈'}</div>
        <h2>${caught ? 'Impostor Caught! Citizens Win!' : 'Impostor Escaped!'}</h2>
        <p class="muted">The room ejected <strong>${esc(accused.avatar)} ${esc(accused.name)}</strong> (${counts[topIdx]} vote${counts[topIdx] === 1 ? '' : 's'}).</p>
        <p class="muted">The real Impostor was <strong style="color:var(--gold)">${esc(realImp.avatar)} ${esc(realImp.name)}</strong> • Word: <strong style="color:var(--cyan)">${esc(r.pick.word)}</strong></p>
        <div class="explain-box mt-12">
          <strong>${caught ? '+3 pts awarded to every citizen!' : `+5 pts awarded to ${esc(realImp.name)}!`}</strong>
          <div class="muted" style="font-size:0.82rem;margin-top:4px">Individual ballots remain private.</div>
        </div>
        <div class="btn-row mt-18">
          <button class="btn btn-primary btn-lg" id="imp-again">Play Again</button>
          <button class="btn btn-secondary" id="imp-home">Lobby</button>
        </div>
      </section>
    `;
    document.getElementById('imp-again').addEventListener('click', renderImpostorSetup);
    document.getElementById('imp-home').addEventListener('click', () => go('home'));
  }

  // --- GAME 4: MOST LIKELY TO / NEVER HAVE I EVER (Private votes!) ---
  let socialCfg = { mode: 'mlt', pack: 'Chaotic' };
  let socialRun = null;

  function renderSocialSetup() {
    if (!state.players.length) { renderNeedPlayers(1, '🗳️ Most Likely To / NHIE', 'social'); return; }
    const packs = ['Chill', 'Chaotic', 'Desi Household', 'Late Night'];
    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML('🗳️ Most Likely To / NHIE', 'social')}
        <p class="muted">Pass the phone for private votes or responses — nobody sees who voted for whom, only the group totals!</p>
        <div class="setting-label">Mode</div>
        <div class="pill-group">
          <button class="pill ${socialCfg.mode === 'mlt' ? 'active' : ''}" data-smode="mlt">Most Likely To</button>
          <button class="pill ${socialCfg.mode === 'nhie' ? 'active' : ''}" data-smode="nhie">Never Have I Ever</button>
        </div>
        <div class="setting-label">Party Pack</div>
        <div class="pill-group">
          ${packs.map(p => `<button class="pill ${socialCfg.pack === p ? 'active' : ''}" data-spack="${p}">${p}</button>`).join('')}
        </div>
        <div class="btn-row mt-18">
          <button class="btn btn-primary btn-lg" id="start-social">Open Pack</button>
        </div>
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); go('home'); });
    mainEl.querySelectorAll('[data-smode]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); socialCfg.mode = b.dataset.smode; renderSocialSetup();
    }));
    mainEl.querySelectorAll('[data-spack]').forEach(b => b.addEventListener('click', () => {
      sfx.tap(); socialCfg.pack = b.dataset.spack; renderSocialSetup();
    }));
    document.getElementById('start-social').addEventListener('click', () => {
      sfx.tap();
      const src = socialCfg.mode === 'mlt' ? DATA.mostLikely[socialCfg.pack] : DATA.nhie[socialCfg.pack];
      socialRun = { cards: shuffle(src), idx: 0, voterIdx: 0, unlocked: state.players.length === 1, ballots: [], phase: 'vote' };
      renderSocialCard();
    });
  }

  function renderSocialCard() {
    const r = socialRun;
    const text = r.cards[r.idx];
    const isMLT = socialCfg.mode === 'mlt';

    if (r.phase === 'reveal') {
      let resultHtml = '';
      if (isMLT) {
        const counts = {};
        r.ballots.forEach(b => { counts[b.targetId] = (counts[b.targetId] || 0) + 1; });
        const max = Math.max(...Object.values(counts));
        const winners = state.players.filter(p => counts[p.id] === max);
        winners.forEach(w => addScore(w.id, 1));
        resultHtml = `
          <div class="explain-box center-text">
            <strong>🏆 Most Voted (${max} vote${max === 1 ? '' : 's'}): ${winners.map(w => `${esc(w.avatar)} ${esc(w.name)}`).join(', ')}</strong>
            <div class="muted" style="font-size:0.84rem;margin-top:4px">+1 pt awarded! Individual votes stay secret.</div>
          </div>
        `;
      } else {
        const didIt = r.ballots.filter(b => b.didIt);
        didIt.forEach(b => addScore(b.voterId, 1));
        resultHtml = `
          <div class="explain-box center-text">
            <strong>🔥 ${didIt.length} of ${state.players.length} said "I Have!"</strong>
            <div class="muted" style="font-size:0.84rem;margin-top:4px">+1 chaos pt added to each — no names exposed!</div>
          </div>
        `;
      }
      sfx.correct();
      mainEl.innerHTML = `
        <section class="view panel">
          ${gameHeaderHTML(`${isMLT ? 'Most Likely To' : 'NHIE'} • Card ${r.idx + 1}/${r.cards.length}`, 'social', '← Packs')}
          <div class="swipe-card">
            <span class="swipe-pack-badge">${esc(socialCfg.pack)}</span>
            <div class="swipe-prompt">${esc(text)}</div>
          </div>
          ${resultHtml}
          <div class="btn-row mt-18">
            <button class="btn btn-primary btn-lg" id="soc-next">${r.idx + 1 >= r.cards.length ? 'Shuffle Pack ↻' : 'Next Card →'}</button>
          </div>
        </section>
      `;
      wireHelpButtons();
      mainEl.querySelector('[data-back]').addEventListener('click', () => renderSocialSetup());
      document.getElementById('soc-next').addEventListener('click', () => {
        sfx.tap();
        if (r.idx + 1 >= r.cards.length) { r.cards = shuffle(r.cards); r.idx = 0; toast('Pack reshuffled!'); }
        else r.idx += 1;
        r.voterIdx = 0; r.ballots = []; r.phase = 'vote'; r.unlocked = state.players.length === 1;
        renderSocialCard();
      });
      return;
    }

    const voter = state.players[r.voterIdx];
    const chips = state.players.map((pl, idx) =>
      `<span class="status-chip ${idx < r.ballots.length ? 'done' : ''}">${esc(pl.avatar)} ${esc(pl.name)} ${idx < r.ballots.length ? '✓ Ready' : '…'}</span>`
    ).join('');

    if (!r.unlocked) {
      mainEl.innerHTML = `
        <section class="view panel center-text">
          ${gameHeaderHTML(`${isMLT ? 'Most Likely To' : 'NHIE'} • Card ${r.idx + 1}/${r.cards.length}`, 'social', '← Packs')}
          <div class="status-pills">${chips}</div>
          <div class="privacy-curtain">
            <div style="font-size:2.5rem">🔒</div>
            <h3>Pass to ${esc(voter.avatar)} <span style="color:var(--gold)">${esc(voter.name)}</span></h3>
            <p class="muted">Tap to unlock and submit your private response.</p>
            <button class="btn btn-primary btn-lg mt-12" id="soc-unlock">Tap to Unlock</button>
          </div>
        </section>
      `;
      wireHelpButtons();
      mainEl.querySelector('[data-back]').addEventListener('click', () => renderSocialSetup());
      document.getElementById('soc-unlock').addEventListener('click', () => {
        sfx.tap(); r.unlocked = true; renderSocialCard();
      });
      return;
    }

    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML(`${esc(voter.avatar)} ${esc(voter.name)}’s Turn`, 'social', '← Packs')}
        <div class="swipe-card">
          <span class="swipe-pack-badge">${esc(socialCfg.pack)}</span>
          <div class="swipe-prompt">${esc(text)}</div>
        </div>
        ${isMLT ? `
          <div class="setting-label center-text">Tap your private vote</div>
          <div class="vote-grid">
            ${state.players.map(p => `<button class="vote-chip" data-vid="${p.id}">${esc(p.avatar)} ${esc(p.name)}</button>`).join('')}
          </div>
        ` : `
          <div class="btn-row mt-12">
            <button class="btn btn-secondary btn-lg" id="nhie-never">😇 Never</button>
            <button class="btn btn-primary btn-lg" id="nhie-have">😅 I Have</button>
          </div>
        `}
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => renderSocialSetup());

    const submitBallot = entry => {
      sfx.lock();
      r.ballots.push(entry);
      if (r.voterIdx + 1 < state.players.length) {
        r.voterIdx += 1;
        r.unlocked = false;
        toast('Locked privately!');
      } else {
        r.phase = 'reveal';
      }
      renderSocialCard();
    };

    if (isMLT) {
      mainEl.querySelectorAll('[data-vid]').forEach(b => b.addEventListener('click', () => {
        submitBallot({ voterId: voter.id, targetId: b.dataset.vid });
      }));
    } else {
      document.getElementById('nhie-never').addEventListener('click', () => submitBallot({ voterId: voter.id, didIt: false }));
      document.getElementById('nhie-have').addEventListener('click', () => submitBallot({ voterId: voter.id, didIt: true }));
    }
  }

  // --- GAME 5: WAVELENGTH / HOT TAKE DIAL ---
  let wlRun = null;

  function renderWavelengthSetup() {
    if (!state.players.length) { renderNeedPlayers(1, '🎛️ Hot Take Dial', 'wavelength'); return; }
    sfx.tap();
    const pair = DATA.wavelength[Math.floor(Math.random() * DATA.wavelength.length)];
    const target = 10 + Math.floor(Math.random() * 81);
    wlRun = { left: pair[0], right: pair[1], target, guess: 50, clue: '', phase: 'peek', peekVisible: false };
    renderWavelength();
  }

  function dialSVG(guess, target, showTarget) {
    const cx = 200, cy = 190, r = 152;
    const toRad = pct => Math.PI - (pct / 100) * Math.PI;
    const pt = (pct, rad = r) => {
      const a = toRad(pct);
      return [cx + Math.cos(a) * rad, cy - Math.sin(a) * rad];
    };
    const arcPath = (p1, p2) => {
      const [x1, y1] = pt(Math.max(0, p1));
      const [x2, y2] = pt(Math.min(100, p2));
      return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
    };
    const [nx, ny] = pt(guess, r - 6);
    return `
      <svg viewBox="0 0 400 212" id="wl-svg" aria-label="Wavelength dial">
        <defs>
          <linearGradient id="dialBg" x1="0" x2="1">
            <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.22"/>
            <stop offset="50%" stop-color="#ffd166" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#ff2e93" stop-opacity="0.24"/>
          </linearGradient>
        </defs>
        <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="url(#dialBg)" stroke="rgba(255,255,255,0.2)" stroke-width="3"/>
        ${showTarget ? `
          <path d="${arcPath(target - 14, target + 14)}" fill="rgba(255,107,53,0.45)" />
          <path d="${arcPath(target - 8.5, target + 8.5)}" fill="rgba(255,209,102,0.68)" />
          <path d="${arcPath(target - 3.5, target + 3.5)}" fill="rgba(24,224,158,0.92)" />
        ` : ''}
        <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
        <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="10" fill="#ffd166" stroke="#080810" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="14" fill="#1d1d34" stroke="#fff" stroke-width="3"/>
      </svg>
    `;
  }

  function renderWavelength() {
    const r = wlRun;
    const cp = currentPlayer();
    const showTarget = r.phase === 'reveal' || (r.phase === 'peek' && r.peekVisible);

    let verdict = '';
    if (r.phase === 'reveal') {
      const diff = Math.abs(r.guess - r.target);
      if (diff <= 3.5) verdict = '🎯 BULLSEYE! (+4 pts)';
      else if (diff <= 8.5) verdict = '🔥 So close! (+3 pts)';
      else if (diff <= 14) verdict = '👏 Nice read! (+2 pts)';
      else verdict = '😬 Way off! (0 pts)';
    }

    mainEl.innerHTML = `
      <section class="view panel">
        ${gameHeaderHTML('🎛️ Hot Take Dial', 'wavelength')}
        <div class="hud-row">
          <span class="hud-badge">${esc(cp.avatar)} Clue-giver: ${esc(cp.name)}</span>
          <button class="pill" id="wl-new-spec">↻ New Spectrum</button>
        </div>
        <div class="spectrum-ends">
          <span class="left-end">${esc(r.left)}</span>
          <span class="right-end">${esc(r.right)}</span>
        </div>
        <div class="dial-wrap">${dialSVG(r.guess, r.target, showTarget)}</div>

        ${r.phase === 'peek' ? `
          <p class="muted center-text">Only <strong>${esc(cp.name)}</strong> should look! Peek privately at the green bullseye, hide it, and drop one clue.</p>
          <input class="clue-input" id="wl-clue-inp" placeholder="Optional: type your clue for the TV (e.g. 'Goa trip')" value="${esc(r.clue)}" maxlength="60" />
          <div class="btn-row">
            <button class="btn btn-secondary" id="wl-toggle-peek">${r.peekVisible ? '🙈 Hide Target' : '👁 Peek Secret Target'}</button>
            <button class="btn btn-primary btn-lg" id="wl-lock-clue">Lock &amp; Pass to Guess →</button>
          </div>
        ` : r.phase === 'guess-curtain' ? `
          <div class="privacy-curtain" style="min-height:170px;padding:20px">
            <h3>🤫 Target Hidden! Ready to Guess?</h3>
            <p class="muted">Hand the device to the guessing team/player.</p>
            <button class="btn btn-primary btn-lg" id="wl-open-guess">Tap to Start Guessing</button>
          </div>
        ` : r.phase === 'guess' ? `
          ${r.clue ? `<div class="clue-display">“${esc(r.clue)}”</div>` : ''}
          <p class="muted center-text">Drag the dial (or slide below) to lock in your guess!</p>
          <input type="range" min="0" max="100" value="${r.guess}" class="dial-range" id="wl-range" />
          <div class="btn-row">
            <button class="btn btn-success btn-lg" id="wl-reveal">Reveal Target! ✨</button>
          </div>
        ` : `
          <div class="clue-display">${verdict}</div>
          <p class="muted center-text">Target: <strong>${r.target}%</strong> • Guess: <strong>${Math.round(r.guess)}%</strong></p>
          <div class="btn-row mt-12">
            <button class="btn btn-primary btn-lg" id="wl-next-round">Next Turn &amp; Spectrum →</button>
          </div>
        `}
      </section>
    `;
    wireHelpButtons();
    mainEl.querySelector('[data-back]').addEventListener('click', () => { sfx.tap(); go('home'); });
    document.getElementById('wl-new-spec').addEventListener('click', renderWavelengthSetup);

    if (r.phase === 'peek') {
      document.getElementById('wl-clue-inp').addEventListener('input', e => { r.clue = e.target.value; });
      document.getElementById('wl-toggle-peek').addEventListener('click', () => {
        sfx.tap(); r.peekVisible = !r.peekVisible; renderWavelength();
      });
      document.getElementById('wl-lock-clue').addEventListener('click', () => {
        sfx.lock(); r.peekVisible = false; r.phase = 'guess-curtain'; renderWavelength();
      });
    } else if (r.phase === 'guess-curtain') {
      document.getElementById('wl-open-guess').addEventListener('click', () => {
        sfx.tap(); r.phase = 'guess'; renderWavelength();
      });
    } else if (r.phase === 'guess') {
      const range = document.getElementById('wl-range');
      const updateGuess = pct => {
        r.guess = Math.max(0, Math.min(100, pct));
        if (range) range.value = r.guess;
        document.querySelector('.dial-wrap').innerHTML = dialSVG(r.guess, r.target, false);
        attachSvgDrag();
      };
      const handlePointer = e => {
        const el = document.getElementById('wl-svg');
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + (190 / 212) * rect.height;
        const clamped = Math.max(0, Math.min(Math.PI, Math.atan2(cy - e.clientY, e.clientX - cx)));
        updateGuess((1 - clamped / Math.PI) * 100);
      };
      let dragging = false;
      function attachSvgDrag() {
        const s = document.getElementById('wl-svg');
        if (!s) return;
        s.addEventListener('pointerdown', e => { dragging = true; handlePointer(e); });
        s.addEventListener('pointermove', e => { if (dragging) handlePointer(e); });
        window.addEventListener('pointerup', () => { dragging = false; }, { once: true });
      }
      attachSvgDrag();
      range.addEventListener('input', e => updateGuess(Number(e.target.value)));
      document.getElementById('wl-reveal').addEventListener('click', () => {
        r.phase = 'reveal';
        const diff = Math.abs(r.guess - r.target);
        const score = diff <= 3.5 ? 4 : diff <= 8.5 ? 3 : diff <= 14 ? 2 : 0;
        if (score > 0) {
          addScore(currentPlayer().id, score);
          sfx.correct();
          if (score === 4) { sfx.fanfare(); launchConfetti(95); }
        } else sfx.wrong();
        renderWavelength();
      });
    } else if (r.phase === 'reveal') {
      document.getElementById('wl-next-round').addEventListener('click', () => {
        nextTurn(); renderWavelengthSetup();
      });
    }
  }

  // --- Boot ---
  updateSoundBtn();
  renderScoreStrip();
  renderHome();
})();
