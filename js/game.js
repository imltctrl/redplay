// Red Play — Main Game Loop, Physics, Combat, Shops, Home Base & Victory Controller

(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;   // 960
  const H = canvas.height;  // 540
  const GROUND_Y = window.RedPlayLevels.GROUND_Y; // 472

  const Audio = window.RedPlayAudio;
  const R = window.RedPlayRenderer;
  const Levels = window.RedPlayLevels;
  const Shops = window.RedPlayShops;
  const Saves = window.RedPlaySaves;

  // Physics constants calibrated to exact 1.5x player height jump!
  // Player height = 56px -> 1.5x = 84px. With G=1550, JUMP_VY=-520 -> peak = 87.2px!
  const GRAVITY = 1550;
  const JUMP_VY = -520;
  const RUN_SPEED = 250;

  // DOM Elements
  const splashScreen   = document.getElementById('splash-screen');
  const savesScreen    = document.getElementById('saves-screen');
  const hudBar         = document.getElementById('hud-bar');
  const healthSegsEl   = document.getElementById('health-segments');
  const livesCountEl   = document.getElementById('lives-count');
  const keyBadgeEl     = document.getElementById('hud-key-badge');
  const levelAreaLabel = document.getElementById('level-area-label');
  const btnLevels      = document.getElementById('btn-levels');
  const btnInventory   = document.getElementById('btn-inventory');
  const btnWarp        = document.getElementById('btn-warp');
  const btnMute        = document.getElementById('btn-mute');
  const controlsFooter = document.getElementById('controls-footer');
  const touchControls  = document.getElementById('touch-controls');
  const touchBtnOpen   = document.getElementById('touch-btn-open');
  const toastBanner    = document.getElementById('toast-banner');

  const inventoryModal  = document.getElementById('inventory-modal');
  const mapShopModal    = document.getElementById('map-shop-modal');
  const modelShopModal  = document.getElementById('model-shop-modal');
  const pencilShopModal = document.getElementById('pencil-shop-modal');
  const armorShopModal  = document.getElementById('armor-shop-modal');
  const paymentModal    = document.getElementById('payment-modal');
  const mapPreviewModal = document.getElementById('map-preview-modal');
  const warpModal       = document.getElementById('warp-modal');
  const gameoverModal   = document.getElementById('gameover-modal');
  const victoryActions = document.getElementById('victory-actions');

  // Home Base geometry matching user's hand-drawn sketch!
  const HOME_GROUND_Y = H - 48; // 492
  const HOME_UPPER_Y  = 264;
  const HOME_UPPER_W  = 684;

  // 9 crisp blocky stairs climbing smoothly from right ground floor up to upper floor!
  const homeStairs = [];
  const stairCount = 9;
  const stairStartX = HOME_UPPER_W - 2;
  const stairTotalW = 192; // Leaves generous 50px landing space at bottom right!
  const stepW = stairTotalW / stairCount;
  const stepRise = (HOME_GROUND_Y - HOME_UPPER_Y) / stairCount;
  for (let i = 0; i < stairCount; i++) {
    const sy = HOME_UPPER_Y + i * stepRise;
    homeStairs.push({
      x: stairStartX + i * stepW,
      y: sy,
      w: stepW + 3,
      h: HOME_GROUND_Y - sy
    });
  }

  const homeShops = {
    maps:     { id: 'maps',     title: 'Map Shop',      x: 70,  y: HOME_GROUND_Y - 122, w: 158, h: 122, floor: 'bottom', closed: false },
    pencils:  { id: 'pencils',  title: 'Pencil Shop',   x: 348, y: HOME_GROUND_Y - 118, w: 162, h: 118, floor: 'bottom', closed: false },
    models:   { id: 'models',   title: 'Model Shop',    x: 78,  y: HOME_UPPER_Y  - 118, w: 160, h: 118, floor: 'top',    closed: false },
    armor:    { id: 'armor',    title: 'Armor Shop',    x: 356, y: HOME_UPPER_Y  - 118, w: 164, h: 118, floor: 'top',    closed: false }
  };

  // Master Game State
  const state = {
    mode: 'SPLASH', // SPLASH | SAVES | HOME_BASE | PLAYING | DOOR_ANIM | PIPE_ANIM | GAME_OVER_POPUP | VICTORY | PAUSED_INVENTORY | SHOP_OPEN
    prevModeBeforeModal: 'HOME_BASE',
    time: 0,

    // Active Save Slot
    activeSlotIndex: null,
    activeSlotName: '',

    // Progression & Economy
    lives: 5,
    health: 5,
    maxHealth: 5,
    currentUnfinishedLevel: 0, // 0..2 = World 1 (Sunny Park), 3..5 = World 2 (Gaming Hard)
    purse: Shops.createEmptyPurse(),
    ownedMaps: Levels.LEVEL_BLUEPRINTS.map(() => false),
    ownedPencils: { yellow: false, black: false, red: false },
    mapDrawings: Levels.LEVEL_BLUEPRINTS.map(() => []), // Saved pencil strokes per level map
    ownedArmor: {
      iron:    { helmet: false, legs: false },
      copper:  { helmet: false, legs: false },
      gold:    { helmet: false, legs: false },
      diamond: { helmet: false, legs: false }
    },
    equippedArmor: { helmet: null, legs: null },
    models: {
      monsterTruck: { chassis: false, shell: false, battery: false },
      sportsCar:    { chassis: false, shell: false, battery: false },
      f1Car:        { chassis: false, shell: false, battery: false }
    },

    // Active level / area state
    levelRun: null,
    areaIndex: 0,
    hasKey: false,
    camX: 0,

    // Home base refs
    homeStairs,
    homeShops,
    nearShop: null,

    // Player entity
    player: {
      x: 90,
      y: HOME_GROUND_Y - 56,
      w: 34,
      h: 56,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      dropTimer: 0,
      ridingPlatform: null,
      invulnTimer: 0,
      knockbackTimer: 0,
      swordTimer: 0,
      swordDuration: 0.22,
      swordCooldown: 0,
      hitWormsThisSwing: new Set()
    },

    // Animations & FX
    particles: [],
    doorAnim: null,
    pipeAnim: null,
    victory: null,
    toastTimer: 0,
    pendingPurchase: null,
    previewLevelIndex: null,
    activePencil: null,
    isDrawingOnMap: false
  };

  // Input state (Keyboard + Touch Virtual Joystick + Bluetooth Gamepad!)
  const keys = { left: false, right: false, up: false, down: false };
  const touchInput = { left: false, right: false, up: false, down: false };
  const padInput = { left: false, right: false, up: false, down: false };

  let isTouchDevice = (
    'ontouchstart' in window ||
    (navigator.maxTouchPoints || 0) > 0 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
  );

  // Remember left/right swapped touch controls layout in localStorage
  const TOUCH_SWAP_KEY = 'redplay_touch_swapped';
  let touchSwapped = false;
  try {
    touchSwapped = window.localStorage.getItem(TOUCH_SWAP_KEY) === '1';
  } catch (_) {}

  function applyTouchLayout() {
    if (touchControls) {
      touchControls.classList.toggle('swapped', touchSwapped);
    }
    const desc = document.getElementById('touch-layout-desc');
    if (desc) {
      desc.textContent = touchSwapped
        ? 'Jump / Sword / Open on Left • Joystick on Right'
        : 'Joystick on Left • Jump / Sword / Open on Right';
    }
  }
  applyTouchLayout();

  function getMoveInput() {
    return {
      left:  keys.left  || touchInput.left  || padInput.left,
      right: keys.right || touchInput.right || padInput.right,
      up:    keys.up    || touchInput.up    || padInput.up,
      down:  keys.down  || touchInput.down  || padInput.down
    };
  }

  function triggerJump() {
    if (state.mode !== 'PLAYING' && state.mode !== 'HOME_BASE') return;
    if (state.player.onGround) {
      state.player.vy = getEffectiveJumpVy();
      state.player.onGround = false;
      Audio.playJump();
    }
  }

  function refreshTouchControlsVisibility() {
    if (!touchControls) return;
    const playable = state.mode === 'HOME_BASE' || state.mode === 'PLAYING';
    touchControls.classList.toggle('hidden', !(isTouchDevice && playable));
    if (controlsFooter) {
      controlsFooter.classList.toggle('hidden', isTouchDevice || state.mode === 'SPLASH' || state.mode === 'SAVES');
    }
  }

  function updateTouchOpenHighlight() {
    if (!touchBtnOpen || !isTouchDevice) return;
    let canOpen = false;
    if (state.mode === 'HOME_BASE') {
      canOpen = !!(state.nearShop && !state.nearShop.closed);
    } else if (state.mode === 'PLAYING') {
      const area = getCurrentArea();
      const pCenter = state.player.x + state.player.w / 2;
      if (area && area.door && Math.abs(pCenter - (area.door.x + area.door.w / 2)) < 62) canOpen = true;
      if (area && area.pipe && Math.abs(pCenter - (area.pipe.x + area.pipe.w / 2)) < 62) canOpen = true;
    }
    touchBtnOpen.classList.toggle('ready', canOpen);
  }

  // Toast helper
  function showToast(msg, duration = 2.4) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove('hidden');
    state.toastTimer = duration;
  }

  // Spawn blocky celebration/impact particles
  function spawnParticles(x, y, color, count = 10, speed = 160) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 4 + Math.random() * 5,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7
      });
    }
  }

  // Update HUD UI elements
  function refreshHUD() {
    if (state.mode === 'SPLASH' || state.mode === 'SAVES') {
      hudBar.classList.add('hidden');
      controlsFooter.classList.add('hidden');
      refreshTouchControlsVisibility();
      return;
    }
    hudBar.classList.remove('hidden');
    refreshTouchControlsVisibility();

    // Health bar segments (5)
    healthSegsEl.innerHTML = '';
    for (let i = 0; i < state.maxHealth; i++) {
      const seg = document.createElement('div');
      seg.className = 'hp-seg' + (i < state.health ? ' filled' : '');
      healthSegsEl.appendChild(seg);
    }

    livesCountEl.textContent = `× ${state.lives}`;
    keyBadgeEl.classList.toggle('hidden', !state.hasKey);

    if (state.mode === 'HOME_BASE' || (state.mode === 'SHOP_OPEN') || (state.mode === 'PAUSED_INVENTORY' && state.prevModeBeforeModal === 'HOME_BASE')) {
      levelAreaLabel.textContent = state.activeSlotName ? `Home Base • ${state.activeSlotName}` : 'Home Base';
      btnLevels.classList.remove('hidden');
      const nextBp = Levels.LEVEL_BLUEPRINTS[state.currentUnfinishedLevel] || Levels.LEVEL_BLUEPRINTS[0];
      btnLevels.textContent = `Levels (W${nextBp.worldNum}-L${nextBp.levelNum})`;
    } else if (state.mode === 'VICTORY') {
      levelAreaLabel.textContent = 'Victory!';
      btnLevels.classList.add('hidden');
    } else if (state.levelRun) {
      levelAreaLabel.textContent = `W${state.levelRun.worldNum} ${state.levelRun.worldName} • L${state.levelRun.levelNum}-A${state.areaIndex + 1}`;
      btnLevels.classList.add('hidden');
    }
  }

  // ======================== 3 NAMED SAVE SLOTS ========================

  function autoSave() {
    if (state.activeSlotIndex !== null) {
      Saves.saveFromState(state.activeSlotIndex, state);
    }
  }

  function loadSlotIntoState(slotIndex, data) {
    state.activeSlotIndex = slotIndex;
    state.activeSlotName = data.name;
    state.lives = data.lives;
    state.health = state.maxHealth;
    state.currentUnfinishedLevel = data.currentUnfinishedLevel;
    const totalLevels = Levels.LEVEL_BLUEPRINTS.length;
    state.purse = { ...data.purse };
    state.ownedMaps = Array.from({ length: totalLevels }, (_, i) => !!data.ownedMaps[i]);
    state.ownedPencils = { yellow: false, black: false, red: false, ...(data.ownedPencils || {}) };
    state.mapDrawings = Array.from({ length: totalLevels }, (_, i) =>
      Array.isArray(data.mapDrawings && data.mapDrawings[i])
        ? data.mapDrawings[i].map(st => ({ color: st.color, points: st.points.map(pt => [pt[0], pt[1]]) }))
        : []
    );
    state.ownedArmor = {
      iron:    { helmet: false, legs: false, ...(data.ownedArmor && data.ownedArmor.iron) },
      copper:  { helmet: false, legs: false, ...(data.ownedArmor && data.ownedArmor.copper) },
      gold:    { helmet: false, legs: false, ...(data.ownedArmor && data.ownedArmor.gold) },
      diamond: { helmet: false, legs: false, ...(data.ownedArmor && data.ownedArmor.diamond) }
    };
    state.equippedArmor = {
      helmet: (data.equippedArmor && data.equippedArmor.helmet) || null,
      legs:   (data.equippedArmor && data.equippedArmor.legs) || null
    };
    state.models = {
      monsterTruck: { ...data.models.monsterTruck },
      sportsCar:    { ...data.models.sportsCar },
      f1Car:        { ...data.models.f1Car }
    };
    autoSave();
    savesScreen.classList.add('hidden');
    Audio.startParkMusic();
    enterHomeBase(`Welcome, ${data.name}! Visit the Coins shops or click "Levels" to play!`);
  }

  function openSavesScreen(fromSplash = false) {
    autoSave();
    inventoryModal.classList.add('hidden');
    mapShopModal.classList.add('hidden');
    modelShopModal.classList.add('hidden');
    pencilShopModal.classList.add('hidden');
    armorShopModal.classList.add('hidden');
    paymentModal.classList.add('hidden');
    mapPreviewModal.classList.add('hidden');
    warpModal.classList.add('hidden');
    gameoverModal.classList.add('hidden');
    victoryActions.classList.add('hidden');
    splashScreen.classList.add('hidden');
    state.prevModeBeforeModal = fromSplash ? 'SPLASH' : 'HOME_BASE';
    state.mode = 'SAVES';
    renderSaveSlots();
    savesScreen.classList.remove('hidden');
    refreshHUD();
  }

  function renderSaveSlots(editingIdx = null, confirmDeleteIdx = null) {
    const grid = document.getElementById('save-slots-grid');
    const slots = Saves.loadAllSlots();
    grid.innerHTML = '';

    slots.forEach((slot, idx) => {
      const card = document.createElement('div');
      card.className = 'save-slot-card' + (slot ? ' occupied' : '');

      const topDiv = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = 'slot-number-badge';
      badge.textContent = `Save Slot ${idx + 1}`;
      topDiv.appendChild(badge);

      if (!slot) {
        // EMPTY SLOT: Let player type their own custom name!
        const emptyLbl = document.createElement('div');
        emptyLbl.className = 'slot-empty-label';
        emptyLbl.textContent = 'Empty Slot — Name your save:';
        topDiv.appendChild(emptyLbl);

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'slot-name-input';
        input.placeholder = `Player ${idx + 1}...`;
        input.maxLength = 18;
        topDiv.appendChild(input);

        const btnRow = document.createElement('div');
        btnRow.className = 'slot-btn-row';
        const createBtn = document.createElement('button');
        createBtn.className = 'blocky-btn btn-green btn-sm';
        createBtn.textContent = 'Create & Play';
        const doCreate = () => {
          Audio.init();
          Audio.playClick();
          const newData = Saves.createSlot(idx, input.value);
          loadSlotIntoState(idx, newData);
        };
        createBtn.onclick = doCreate;
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') doCreate();
        });
        btnRow.appendChild(createBtn);

        card.appendChild(topDiv);
        card.appendChild(btnRow);
      } else {
        // OCCUPIED SLOT
        if (editingIdx === idx) {
          const renameInput = document.createElement('input');
          renameInput.type = 'text';
          renameInput.className = 'slot-name-input';
          renameInput.value = slot.name;
          renameInput.maxLength = 18;
          topDiv.appendChild(renameInput);

          const saveRenameRow = document.createElement('div');
          saveRenameRow.className = 'slot-btn-row';
          saveRenameRow.style.marginTop = '6px';
          const okBtn = document.createElement('button');
          okBtn.className = 'blocky-btn btn-blue btn-sm';
          okBtn.textContent = 'Save Name';
          const doRename = () => {
            Audio.playClick();
            const updated = Saves.renameSlot(idx, renameInput.value);
            if (state.activeSlotIndex === idx && updated) {
              state.activeSlotName = updated.name;
            }
            renderSaveSlots(null, null);
          };
          okBtn.onclick = doRename;
          renameInput.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') doRename();
          });
          const cancelBtn = document.createElement('button');
          cancelBtn.className = 'blocky-btn btn-slate btn-sm';
          cancelBtn.textContent = 'Cancel';
          cancelBtn.onclick = () => { Audio.playClick(); renderSaveSlots(null, null); };
          saveRenameRow.appendChild(okBtn);
          saveRenameRow.appendChild(cancelBtn);
          topDiv.appendChild(saveRenameRow);
          setTimeout(() => renameInput.focus(), 10);
        } else {
          const nameEl = document.createElement('div');
          nameEl.className = 'slot-name-display';
          nameEl.textContent = slot.name;
          topDiv.appendChild(nameEl);
        }

        const sum = Saves.summarizeSlot(slot);
        const stats = document.createElement('div');
        stats.className = 'slot-stats';
        stats.innerHTML = `
          <span class="slot-stat-pill">🏞️ ${sum.levelLabel}</span>
          <span class="slot-stat-pill">💰 ${sum.moneyLabel}</span>
          <span class="slot-stat-pill">❤️ ${sum.livesLabel}</span>
          <span class="slot-stat-pill">🗺️ ${sum.mapsLabel}</span>
          <span class="slot-stat-pill">✏️ ${sum.pencilsLabel}</span>
          <span class="slot-stat-pill">🛡️ ${sum.armorLabel}</span>
          <span class="slot-stat-pill">🏎️ ${sum.modelsLabel}</span>
        `;
        topDiv.appendChild(stats);

        const btnRow = document.createElement('div');
        btnRow.className = 'slot-btn-row';

        const playBtn = document.createElement('button');
        playBtn.className = 'blocky-btn btn-green btn-sm';
        playBtn.textContent = 'Play';
        playBtn.onclick = () => {
          Audio.init();
          Audio.playClick();
          loadSlotIntoState(idx, slot);
        };

        const renBtn = document.createElement('button');
        renBtn.className = 'blocky-btn btn-blue btn-sm';
        renBtn.textContent = 'Rename';
        renBtn.onclick = () => {
          Audio.playClick();
          renderSaveSlots(idx, null);
        };

        const delBtn = document.createElement('button');
        delBtn.className = 'blocky-btn btn-red btn-sm';
        delBtn.textContent = confirmDeleteIdx === idx ? 'Confirm?' : 'Delete';
        delBtn.onclick = () => {
          Audio.playClick();
          if (confirmDeleteIdx === idx) {
            Saves.deleteSlot(idx);
            if (state.activeSlotIndex === idx) {
              state.activeSlotIndex = null;
              state.activeSlotName = '';
            }
            renderSaveSlots(null, null);
          } else {
            renderSaveSlots(null, idx);
          }
        };

        btnRow.appendChild(playBtn);
        btnRow.appendChild(renBtn);
        btnRow.appendChild(delBtn);

        card.appendChild(topDiv);
        card.appendChild(btnRow);
      }

      grid.appendChild(card);
    });
  }

  // Enter Home Base
  function enterHomeBase(message = null) {
    state.mode = 'HOME_BASE';
    state.health = state.maxHealth;
    state.hasKey = false;
    state.levelRun = null;
    state.doorAnim = null;
    state.pipeAnim = null;
    state.camX = 0;
    state.particles = [];
    victoryActions.classList.add('hidden');
    gameoverModal.classList.add('hidden');

    // Place hero near bottom-center of Home Base
    const p = state.player;
    p.x = 264;
    p.y = HOME_GROUND_Y - p.h;
    p.vx = 0;
    p.vy = 0;
    p.facing = 1;
    p.invulnTimer = 0;
    p.knockbackTimer = 0;
    p.swordTimer = 0;

    Audio.startParkMusic(1);
    refreshHUD();
    if (message) showToast(message, 3.0);
  }

  // Start a level (optionally jumping directly to a specific area index 0..2!)
  function startLevel(levelIndex, startAreaIndex = 0) {
    state.levelRun = Levels.createLevelInstance(levelIndex);
    state.areaIndex = Math.max(0, Math.min(2, startAreaIndex));
    state.health = state.maxHealth;
    state.hasKey = false;
    state.doorAnim = null;
    state.pipeAnim = null;
    state.particles = [];
    state.mode = 'PLAYING';
    spawnPlayerInArea();
    refreshHUD();
    // Play World 1 (Sunny Park) or World 2 (Gaming Hard) upbeat soundtrack!
    Audio.startParkMusic(state.levelRun.worldNum);

    let msg = `World ${state.levelRun.worldNum}: ${state.levelRun.worldName} — ${state.levelRun.name} (Area ${state.areaIndex + 1})!`;
    if (state.levelRun.hasWhiteCoin) {
      msg += ' ✨ A rare $50,000 White Coin spawned in this level!';
    }
    showToast(msg, 2.8);
  }

  function spawnPlayerInArea() {
    const p = state.player;
    p.x = 64;
    p.y = GROUND_Y - p.h;
    p.vx = 0;
    p.vy = 0;
    p.facing = 1;
    p.onGround = true;
    p.invulnTimer = 0;
    p.knockbackTimer = 0;
    p.swordTimer = 0;
    state.hasKey = false;
    state.camX = 0;
  }

  function getCurrentArea() {
    return state.levelRun ? state.levelRun.areas[state.areaIndex] : null;
  }

  // Sword attack (E key)
  function triggerSwordSwing() {
    const p = state.player;
    if (p.swordCooldown > 0 || p.swordTimer > 0) return;
    p.swordTimer = p.swordDuration;
    p.swordCooldown = 0.30;
    p.hitWormsThisSwing = new Set();
    Audio.playSwordSwing();
  }

  // Interact / Open Door / Enter Pipe / Enter Shop (A key)
  function triggerInteractA() {
    if (state.mode === 'HOME_BASE') {
      if (state.nearShop) {
        openHomeShop(state.nearShop);
      }
      return;
    }

    if (state.mode !== 'PLAYING') return;
    const area = getCurrentArea();
    const p = state.player;
    const pCenter = p.x + p.w / 2;

    // Check Door in Area 1 & Area 2
    if (area.door) {
      const d = area.door;
      const dist = Math.abs(pCenter - (d.x + d.w / 2));
      if (dist < 62 && p.y + p.h > d.y - 10) {
        if (state.hasKey) {
          // Animate key unlocking door!
          state.mode = 'DOOR_ANIM';
          state.doorAnim = {
            t: 0,
            duration: 1.15,
            startX: pCenter,
            startY: p.y + 18
          };
          p.vx = 0;
          Audio.playDoorUnlock();
        } else {
          Audio.playDoorLocked();
          showToast('Door is locked! Grab the golden key first!', 1.8);
        }
        return;
      }
    }

    // Check "TO SHIP" Pipe in Area 3
    if (area.pipe) {
      const pipe = area.pipe;
      const dist = Math.abs(pCenter - (pipe.x + pipe.w / 2));
      if (dist < 62) {
        enterExitPipe(pipe);
      }
    }
  }

  function enterExitPipe(pipe) {
    if (state.mode !== 'PLAYING') return;
    state.mode = 'PIPE_ANIM';
    state.pipeAnim = {
      t: 0,
      duration: 1.45,
      pipeX: pipe.x + pipe.w / 2 - state.player.w / 2,
      startY: pipe.y - state.player.h + 4
    };
    state.player.vx = 0;
    state.player.vy = 0;
    Audio.playPipeComplete();
    showToast('🚀 Entering pipe to ship — "You completed a level!"', 2.4);
  }

  // Damage player (-1 health + knockback!)
  function hurtPlayer(sourceX) {
    const p = state.player;
    if (p.invulnTimer > 0 || state.mode !== 'PLAYING') return;

    state.health = Math.max(0, state.health - 1);
    Audio.playPlayerHurt();
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ff4d4d', 12, 180);

    // Knockback away from worm/spike + hop
    const dir = (p.x + p.w / 2) < sourceX ? -1 : 1;
    p.vx = dir * 240;
    p.vy = -270;
    p.onGround = false;
    p.knockbackTimer = 0.25;
    p.invulnTimer = 1.1;

    refreshHUD();

    if (state.health <= 0) {
      state.mode = 'GAME_OVER_POPUP';
      const msgEl = document.getElementById('gameover-msg');
      const lvlTag = `World ${state.levelRun.worldNum} - Level ${state.levelRun.levelNum}`;
      if (state.lives > 1) {
        msgEl.textContent = `You lost all your health! Continue to restart ${lvlTag} (${state.lives - 1} ${state.lives - 1 === 1 ? 'life' : 'lives'} left), or quit to Home Base?`;
      } else {
        msgEl.textContent = `You lost all your health on your last life! Continuing uses your final life (returns to Home Base, resets levels, keeps all coins, and gives 5 new lives).`;
      }
      gameoverModal.classList.remove('hidden');
    }
  }

  // Level Complete & World Complete Celebration (always shows 1-3 stars after completing a level!)
  // Completing World 1 (Sunny Park) shows fireworks + 3 BIG STARS right in the middle of the screen!
  function startVictoryCelebration(completedWorldNum = 1, levelInfo = null) {
    state.mode = 'VICTORY';
    const isLevelOnly = !!levelInfo;
    const isWorld1 = !isLevelOnly && completedWorldNum === 1;
    const starCount = isWorld1 ? 3 : (Math.floor(Math.random() * 3) + 1); // Always 1-3 stars!

    let title, subtitle, returnMsg;
    if (isLevelOnly) {
      title = `LEVEL ${levelInfo.levelNum} COMPLETE!`;
      subtitle = `W${levelInfo.worldNum} ${levelInfo.worldName} — You earned ${starCount} ${starCount === 1 ? 'Star' : 'Stars'}!`;
      returnMsg = levelInfo.returnMsg;
    } else if (isWorld1) {
      title = 'WORLD 1 COMPLETE!';
      subtitle = 'Sunny Park Cleared! World 2: Gaming Hard Unlocked!';
      returnMsg = '⭐ World 1 Complete! Click "Levels (W2-L1)" to enter World 2: Gaming Hard!';
    } else {
      title = 'WORLD 2 COMPLETE!';
      subtitle = `Gaming Hard Cleared! You earned ${starCount} ${starCount === 1 ? 'Star' : 'Stars'}!`;
      returnMsg = '🎉 Amazing job conquering World 2: Gaming Hard! Spend your coins or play again!';
    }

    state.victory = {
      completedWorldNum,
      isLevelOnly,
      withFireworks: !isLevelOnly, // Full fireworks on world completion; snappy star reveal on individual levels!
      starDelay: isLevelOnly ? 0.35 : 1.5,
      time: 0,
      starCount,
      bigStars: isWorld1,
      title,
      subtitle,
      returnMsg,
      revealedStars: 0,
      showStars: false,
      nextFirework: 0.1,
      particles: []
    };
    victoryActions.classList.add('hidden');
    refreshHUD();
  }

  function spawnFireworkBurst(vx, vy) {
    const colors = ['#ff4d4d', '#ffe45e', '#3ef068', '#3ca0ff', '#ff7ae5', '#ffffff'];
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 28; i++) {
      const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.18;
      const spd = 70 + Math.random() * 190;
      state.victory.particles.push({
        x: vx,
        y: vy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 5 + Math.random() * 4,
        color: i % 3 === 0 ? '#ffffff' : col,
        life: 0.8 + Math.random() * 0.55,
        maxLife: 1.35
      });
    }
    Audio.playFirework();
  }

  // ======================== SHOPS & INVENTORY UI ========================

  function openHomeShop(shop) {
    if (shop.closed) {
      Audio.playDoorLocked();
      showToast(`${shop.title} is closed for now — coming in a future update!`, 2.2);
      return;
    }
    Audio.playClick();
    state.prevModeBeforeModal = 'HOME_BASE';
    state.mode = 'SHOP_OPEN';
    refreshTouchControlsVisibility();
    if (shop.id === 'maps') {
      renderMapShop();
      mapShopModal.classList.remove('hidden');
    } else if (shop.id === 'models') {
      renderModelShop();
      modelShopModal.classList.remove('hidden');
    } else if (shop.id === 'pencils') {
      renderPencilShop();
      pencilShopModal.classList.remove('hidden');
    } else if (shop.id === 'armor') {
      renderArmorShop();
      armorShopModal.classList.remove('hidden');
    }
  }

  function closeAllModalsToPrevious() {
    inventoryModal.classList.add('hidden');
    mapShopModal.classList.add('hidden');
    modelShopModal.classList.add('hidden');
    pencilShopModal.classList.add('hidden');
    armorShopModal.classList.add('hidden');
    paymentModal.classList.add('hidden');
    mapPreviewModal.classList.add('hidden');
    warpModal.classList.add('hidden');
    state.pendingPurchase = null;
    state.isDrawingOnMap = false;
    if (state.mode === 'PAUSED_INVENTORY' || state.mode === 'SHOP_OPEN' || state.mode === 'WARP_OPEN') {
      state.mode = state.prevModeBeforeModal;
    }
    refreshHUD();
  }

  function openWarpSelector() {
    if (state.mode === 'SPLASH' || state.mode === 'SAVES' || state.mode === 'GAME_OVER_POPUP' || state.mode === 'VICTORY') return;
    if (state.mode === 'WARP_OPEN') {
      closeAllModalsToPrevious();
      return;
    }
    Audio.playClick();
    state.prevModeBeforeModal = state.mode;
    state.mode = 'WARP_OPEN';
    refreshTouchControlsVisibility();

    const list = document.getElementById('warp-worlds-list');
    list.innerHTML = '';

    Levels.WORLDS.forEach(w => {
      const box = document.createElement('div');
      box.className = 'warp-world-box' + (w.theme === 'mine' ? ' mine' : '');
      const heading = document.createElement('h3');
      heading.className = 'warp-world-title';
      heading.textContent = w.theme === 'mine'
        ? `💎 World ${w.worldNum}: ${w.name}`
        : `🌳 World ${w.worldNum}: ${w.name}`;
      box.appendChild(heading);

      w.levelIndices.forEach(lvlIdx => {
        const bp = Levels.LEVEL_BLUEPRINTS[lvlIdx];
        const row = document.createElement('div');
        row.className = 'warp-level-row';

        const lbl = document.createElement('span');
        lbl.className = 'warp-level-name';
        lbl.textContent = `L${bp.levelNum}: ${bp.name.replace(/^Level \d+:\s*/, '')}`;
        row.appendChild(lbl);

        const btns = document.createElement('div');
        btns.className = 'warp-area-btns';
        [0, 1, 2].forEach(areaIdx => {
          const btn = document.createElement('button');
          btn.className = 'blocky-btn ' + (w.theme === 'mine' ? 'btn-blue' : 'btn-green') + ' btn-sm';
          btn.textContent = `A${areaIdx + 1}`;
          btn.title = `Jump to World ${w.worldNum} (${w.name}) • Level ${bp.levelNum} • Area ${areaIdx + 1}`;
          btn.onclick = () => {
            Audio.playClick();
            warpModal.classList.add('hidden');
            startLevel(lvlIdx, areaIdx);
          };
          btns.appendChild(btn);
        });
        row.appendChild(btns);
        box.appendChild(row);
      });

      list.appendChild(box);
    });

    warpModal.classList.remove('hidden');
  }

  function renderPurseBar(el) {
    const total = Shops.getTotalValue(state.purse);
    const chips = Shops.DENOMS.map(d =>
      `<span><i class="leg-dot" style="background:${d.color}"></i>${d.label.replace(' Coin', '')}: <b>${state.purse[d.key]}</b></span>`
    ).join('');
    el.innerHTML = `<span class="money-pill">$${total.toLocaleString()}</span> ${chips}`;
  }

  function renderShelfCanvas(canvasId) {
    const sc = document.getElementById(canvasId);
    if (!sc) return;
    const sctx = sc.getContext('2d');
    const sw = sc.width, sh = sc.height;
    sctx.clearRect(0, 0, sw, sh);
    sctx.fillStyle = '#243347';
    sctx.fillRect(0, 0, sw, sh);

    // Wooden display shelf plank across the bottom
    const plankY = sh - 16;
    R.drawBlock25D(sctx, 18, plankY, sw - 36, 11, '#a86b38', '#cf8d52', '#7a4b24', 4);

    // Draw the 3 models sitting on the shelf!
    const slots = [
      { key: 'monsterTruck', x: sw * 0.20, label: 'Monster Truck' },
      { key: 'sportsCar',    x: sw * 0.50, label: 'Sports Car' },
      { key: 'f1Car',        x: sw * 0.80, label: 'Formula 1 Car' }
    ];
    slots.forEach(s => {
      R.drawMiniModel(sctx, s.key, s.x, plankY, state.models[s.key], 1.35);
      sctx.fillStyle = '#cbd5e1';
      sctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText(s.label, s.x, 14);
    });
  }

  function renderMapShop(changeMsg = null) {
    renderPurseBar(document.getElementById('map-shop-purse'));
    const grid = document.getElementById('map-shop-items');
    const changeBox = document.getElementById('map-shop-change-box');
    if (changeMsg) {
      changeBox.textContent = changeMsg;
      changeBox.classList.remove('hidden');
    } else {
      changeBox.classList.add('hidden');
    }

    grid.innerHTML = '';
    Levels.LEVEL_BLUEPRINTS.forEach((bp, idx) => {
      const owned = state.ownedMaps[idx];
      const card = document.createElement('div');
      card.className = 'shop-item-card';
      card.innerHTML = `
        <div>
          <div style="font-size:10px;font-weight:900;color:${bp.worldNum === 2 ? '#0284c7' : '#16a34a'};text-transform:uppercase;">World ${bp.worldNum}: ${bp.worldName}</div>
          <h4>W${bp.worldNum}-L${bp.levelNum} Map</h4>
          <p>${bp.name}</p>
        </div>
        <div><span class="price-tag">${owned ? 'OWNED' : '1 Red Coin ($100)'}</span></div>
      `;
      const btn = document.createElement('button');
      if (owned) {
        btn.className = 'blocky-btn btn-blue btn-sm';
        btn.textContent = 'Preview Map';
        btn.onclick = () => openMapPreview(idx);
      } else {
        btn.className = 'blocky-btn btn-green btn-sm';
        btn.textContent = 'Buy Map';
        btn.onclick = () => openPaymentPicker({
          title: `W${bp.worldNum}-L${bp.levelNum} Map (${bp.worldName})`,
          cost: 100,
          onPaid: (opt) => {
            state.ownedMaps[idx] = true;
            const msg = opt.changeValue > 0
              ? `Bought W${bp.worldNum}-L${bp.levelNum} Map! Paid ${opt.payLabel} → Got ${Shops.formatCoinBundle(opt.changeCoins)} back as change!`
              : `Bought W${bp.worldNum}-L${bp.levelNum} Map for ${opt.payLabel}!`;
            renderMapShop(msg);
          }
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function renderModelShop(changeMsg = null) {
    renderShelfCanvas('shop-shelf-canvas');
    renderPurseBar(document.getElementById('model-shop-purse'));
    const grid = document.getElementById('model-shop-items');
    const changeBox = document.getElementById('model-shop-change-box');
    if (changeMsg) {
      changeBox.textContent = changeMsg;
      changeBox.classList.remove('hidden');
    } else {
      changeBox.classList.add('hidden');
    }

    grid.innerHTML = '';
    Shops.MODELS_CATALOG.forEach(m => {
      const ownedParts = state.models[m.id];
      const count = ['chassis', 'shell', 'battery'].filter(k => ownedParts[k]).length;
      const card = document.createElement('div');
      card.className = 'model-card';
      card.innerHTML = `
        <h4>${m.name} <span class="model-status ${count === 3 ? 'done' : ''}">${count === 3 ? 'BUILT!' : `${count}/3`}</span></h4>
        <div style="font-size:11px;color:#64748b;margin-bottom:4px;">${m.desc}</div>
      `;
      Shops.MODEL_PARTS.forEach(part => {
        const hasPart = ownedParts[part.id];
        const row = document.createElement('div');
        row.className = 'part-row';
        row.innerHTML = `<span>${part.name}</span>`;
        const btn = document.createElement('button');
        if (hasPart) {
          btn.className = 'blocky-btn btn-slate btn-sm';
          btn.textContent = 'Owned ✓';
          btn.disabled = true;
        } else {
          btn.className = 'blocky-btn btn-green btn-sm';
          btn.textContent = 'Buy ($100)';
          btn.onclick = () => openPaymentPicker({
            title: `${m.name} — ${part.name}`,
            cost: part.cost,
            onPaid: (opt) => {
              state.models[m.id][part.id] = true;
              const msg = opt.changeValue > 0
                ? `Bought ${m.name} ${part.name}! Paid ${opt.payLabel} → Got ${Shops.formatCoinBundle(opt.changeCoins)} change!`
                : `Bought ${m.name} ${part.name} for ${opt.payLabel}!`;
              renderModelShop(msg);
            }
          });
        }
        row.appendChild(btn);
        card.appendChild(row);
      });
      grid.appendChild(card);
    });
  }

  function renderPencilShop(changeMsg = null) {
    renderPurseBar(document.getElementById('pencil-shop-purse'));
    const grid = document.getElementById('pencil-shop-items');
    const changeBox = document.getElementById('pencil-shop-change-box');
    if (changeMsg) {
      changeBox.textContent = changeMsg;
      changeBox.classList.remove('hidden');
    } else {
      changeBox.classList.add('hidden');
    }

    grid.innerHTML = '';
    Shops.PENCILS_CATALOG.forEach(pen => {
      const owned = !!state.ownedPencils[pen.id];
      const card = document.createElement('div');
      card.className = 'shop-item-card';
      card.innerHTML = `
        <div>
          <h4>${pen.name}</h4>
          <div class="pencil-visual">
            <div class="pencil-bar">
              <span class="pencil-eraser"></span>
              <span class="pencil-body" style="background:${pen.color}"></span>
              <span class="pencil-tip"></span>
            </div>
          </div>
          <p>${pen.desc}</p>
        </div>
        <div><span class="price-tag">${owned ? 'OWNED ✓' : '1 Red Coin ($100)'}</span></div>
      `;
      const btn = document.createElement('button');
      if (owned) {
        btn.className = 'blocky-btn btn-slate btn-sm';
        btn.textContent = 'Owned ✓';
        btn.disabled = true;
      } else {
        btn.className = 'blocky-btn btn-green btn-sm';
        btn.textContent = 'Buy Pencil';
        btn.onclick = () => openPaymentPicker({
          title: pen.name,
          cost: pen.cost,
          onPaid: (opt) => {
            state.ownedPencils[pen.id] = true;
            const msg = opt.changeValue > 0
              ? `Bought ${pen.name}! Paid ${opt.payLabel} → Got ${Shops.formatCoinBundle(opt.changeCoins)} back as change! Open any Level Map to draw!`
              : `Bought ${pen.name} for ${opt.payLabel}! Open any Level Map to draw!`;
            renderPencilShop(msg);
          }
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  // Armor Ability Helpers
  function getArmorCount(mat) {
    return (state.equippedArmor.helmet === mat ? 1 : 0) + (state.equippedArmor.legs === mat ? 1 : 0);
  }

  function getActiveArmorSummary() {
    const parts = [];
    const d = getArmorCount('diamond');
    const c = getArmorCount('copper');
    const i = getArmorCount('iron');
    const g = getArmorCount('gold');
    if (d > 0) parts.push(d === 2 ? '🦘 Diamond Super Jump' : '🦘 Diamond Jump (+1/2)');
    if (c > 0) parts.push(c === 2 ? '⚡ Copper Speed Boost' : '⚡ Copper Speed (+1/2)');
    if (i > 0) parts.push(i === 2 ? '🧲 Iron Coin Magnet' : '🧲 Iron Magnet (+1/2)');
    if (g === 2) parts.push('🪙 Gold +1 Red Coin/Lvl');
    else if (g === 1) parts.push('🪙 Gold (1/2 — equip both!)');
    return parts.length ? parts.join(' • ') : 'No Armor Equipped';
  }

  function getEffectiveRunSpeed() {
    const c = getArmorCount('copper');
    if (c === 2) return Math.round(RUN_SPEED * 1.35); // 338 px/s
    if (c === 1) return Math.round(RUN_SPEED * 1.16); // 290 px/s
    return RUN_SPEED;
  }

  function getEffectiveJumpVy() {
    const d = getArmorCount('diamond');
    if (d === 2) return -598; // ~115px peak (+32% jump height!)
    if (d === 1) return -556; // ~100px peak (+14% jump height!)
    return JUMP_VY;           // -520 -> ~87px (1.5x player height)
  }

  function renderArmorShop(changeMsg = null) {
    renderPurseBar(document.getElementById('armor-shop-purse'));
    const grid = document.getElementById('armor-shop-items');
    const changeBox = document.getElementById('armor-shop-change-box');
    if (changeMsg) {
      changeBox.textContent = changeMsg;
      changeBox.classList.remove('hidden');
    } else {
      changeBox.classList.add('hidden');
    }

    grid.innerHTML = '';
    Shops.ARMOR_CATALOG.forEach(set => {
      const owned = state.ownedArmor[set.id];
      const bothOwned = owned.helmet && owned.legs;
      const fullEquipped = state.equippedArmor.helmet === set.id && state.equippedArmor.legs === set.id;

      const card = document.createElement('div');
      card.className = 'armor-card';
      card.innerHTML = `
        <div class="armor-card-head">
          <span class="armor-card-title"><span class="armor-swatch" style="background:${set.color}"></span>${set.name}</span>
          <span class="armor-ability-tag">${set.abilityTitle}</span>
        </div>
        <div class="armor-desc">${set.abilityDesc}</div>
      `;

      Shops.ARMOR_PIECES.forEach(piece => {
        const hasPiece = owned[piece.id];
        const isEq = state.equippedArmor[piece.id] === set.id;
        const row = document.createElement('div');
        row.className = 'part-row';
        row.innerHTML = `<span>${set.name.replace(' Armor', '')} ${piece.name}</span>`;

        const btn = document.createElement('button');
        if (hasPiece) {
          btn.className = 'blocky-btn ' + (isEq ? 'btn-blue' : 'btn-amber') + ' btn-sm';
          btn.textContent = isEq ? 'Equipped ✓' : 'Equip';
          btn.onclick = () => {
            Audio.playClick();
            state.equippedArmor[piece.id] = isEq ? null : set.id;
            autoSave();
            renderArmorShop();
          };
        } else {
          btn.className = 'blocky-btn btn-green btn-sm';
          btn.textContent = `Buy ($${set.partCost.toLocaleString()})`;
          btn.onclick = () => openPaymentPicker({
            title: `${set.name.replace(' Armor', '')} ${piece.name}`,
            cost: set.partCost,
            onPaid: (opt) => {
              state.ownedArmor[set.id][piece.id] = true;
              state.equippedArmor[piece.id] = set.id; // Auto-equip right away!
              const msg = opt.changeValue > 0
                ? `Bought & equipped ${set.name.replace(' Armor', '')} ${piece.name}! Paid ${opt.payLabel} → Got ${Shops.formatCoinBundle(opt.changeCoins)} change!`
                : `Bought & equipped ${set.name.replace(' Armor', '')} ${piece.name} for ${opt.payLabel}!`;
              renderArmorShop(msg);
            }
          });
        }
        row.appendChild(btn);
        card.appendChild(row);
      });

      if (bothOwned) {
        const fullBtn = document.createElement('button');
        fullBtn.className = 'blocky-btn ' + (fullEquipped ? 'btn-slate' : 'btn-blue') + ' btn-sm';
        fullBtn.textContent = fullEquipped ? 'Full Set Equipped ✓' : `Equip Full ${set.name}`;
        fullBtn.disabled = fullEquipped;
        fullBtn.onclick = () => {
          Audio.playClick();
          state.equippedArmor.helmet = set.id;
          state.equippedArmor.legs = set.id;
          autoSave();
          renderArmorShop(`Equipped full ${set.name} — ${set.abilityTitle} active!`);
        };
        card.appendChild(fullBtn);
      }

      grid.appendChild(card);
    });
  }

  function openPaymentPicker(purchase) {
    const options = Shops.getPaymentOptions(state.purse, purchase.cost);
    if (!options.length) {
      Audio.playDoorLocked();
      showToast(`Not enough coins yet! You need $${purchase.cost.toLocaleString()} for ${purchase.title}.`, 2.4);
      return;
    }
    Audio.playClick();
    state.pendingPurchase = purchase;
    document.getElementById('pay-item-desc').textContent = `Buying: ${purchase.title} (Cost: $${purchase.cost.toLocaleString()})`;
    const list = document.getElementById('pay-options-list');
    list.innerHTML = '';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'pay-option-btn';
      btn.innerHTML = `
        <span class="pay-main">Pay with ${opt.payLabel}</span>
        <span class="pay-change">${opt.changeLabel}</span>
      `;
      btn.onclick = () => {
        if (Shops.applyPayment(state.purse, opt)) {
          Audio.playShopBuy();
          paymentModal.classList.add('hidden');
          purchase.onPaid(opt);
          autoSave();
          state.pendingPurchase = null;
        }
      };
      list.appendChild(btn);
    });

    paymentModal.classList.remove('hidden');
  }

  function redrawActiveMapPreview() {
    if (state.previewLevelIndex === null) return;
    const previewCanvas = document.getElementById('map-preview-canvas');
    const strokes = state.mapDrawings[state.previewLevelIndex] || [];
    Shops.renderLevelMapPreview(previewCanvas, state.previewLevelIndex, strokes);
  }

  function renderMapDrawToolbar() {
    const toolbar = document.getElementById('map-draw-toolbar');
    const previewCanvas = document.getElementById('map-preview-canvas');
    toolbar.innerHTML = '';

    const ownedList = Shops.PENCILS_CATALOG.filter(p => state.ownedPencils[p.id]);
    if (ownedList.length > 0 && (!state.activePencil || !state.ownedPencils[state.activePencil])) {
      state.activePencil = ownedList[0].id;
    } else if (ownedList.length === 0) {
      state.activePencil = null;
    }

    previewCanvas.classList.toggle('drawing-active', !!state.activePencil);

    const leftGroup = document.createElement('div');
    leftGroup.className = 'map-draw-pencils';

    if (ownedList.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'map-draw-hint';
      hint.textContent = '✏️ Visit the Pencil Shop at Home Base to buy Yellow, Black, or Red pencils and draw on your maps!';
      leftGroup.appendChild(hint);
    } else {
      Shops.PENCILS_CATALOG.forEach(pen => {
        const owned = !!state.ownedPencils[pen.id];
        const btn = document.createElement('button');
        btn.className = 'pencil-tool-btn' + (state.activePencil === pen.id ? ' active' : '');
        btn.disabled = !owned;
        btn.title = owned ? `Draw with ${pen.name}` : `Buy ${pen.name} at the Pencil Shop`;
        btn.innerHTML = `<span class="pencil-swatch" style="background:${pen.color}"></span>${pen.name.replace(' Pencil', '')}${owned ? '' : ' 🔒'}`;
        if (owned) {
          btn.onclick = () => {
            Audio.playClick();
            state.activePencil = pen.id;
            renderMapDrawToolbar();
          };
        }
        leftGroup.appendChild(btn);
      });
    }
    toolbar.appendChild(leftGroup);

    const rightGroup = document.createElement('div');
    rightGroup.className = 'map-draw-actions';
    const strokes = state.mapDrawings[state.previewLevelIndex] || [];

    const undoBtn = document.createElement('button');
    undoBtn.className = 'blocky-btn btn-slate btn-sm';
    undoBtn.textContent = 'Undo';
    undoBtn.disabled = strokes.length === 0;
    undoBtn.onclick = () => {
      Audio.playClick();
      if (strokes.length > 0) {
        strokes.pop();
        autoSave();
        redrawActiveMapPreview();
        renderMapDrawToolbar();
      }
    };

    const clearBtn = document.createElement('button');
    clearBtn.className = 'blocky-btn btn-red btn-sm';
    clearBtn.textContent = 'Clear';
    clearBtn.disabled = strokes.length === 0;
    clearBtn.onclick = () => {
      Audio.playClick();
      state.mapDrawings[state.previewLevelIndex] = [];
      autoSave();
      redrawActiveMapPreview();
      renderMapDrawToolbar();
    };

    rightGroup.appendChild(undoBtn);
    rightGroup.appendChild(clearBtn);
    toolbar.appendChild(rightGroup);
  }

  function openMapPreview(levelIndex) {
    Audio.playClick();
    state.previewLevelIndex = levelIndex;
    const bp = Levels.LEVEL_BLUEPRINTS[levelIndex];
    document.getElementById('map-preview-title').textContent = `🗺️ W${bp.worldNum} ${bp.worldName} — ${bp.name}`;
    renderMapDrawToolbar();
    redrawActiveMapPreview();
    mapPreviewModal.classList.remove('hidden');
  }

  // Interactive pencil drawing on the Level Map Preview canvas (mouse + touch!)
  (() => {
    const previewCanvas = document.getElementById('map-preview-canvas');
    function getMapCoords(e) {
      const rect = previewCanvas.getBoundingClientRect();
      return [
        Math.round(((e.clientX - rect.left) / rect.width) * previewCanvas.width * 10) / 10,
        Math.round(((e.clientY - rect.top) / rect.height) * previewCanvas.height * 10) / 10
      ];
    }

    previewCanvas.addEventListener('pointerdown', (e) => {
      if (state.previewLevelIndex === null || !state.activePencil) return;
      if (!state.ownedPencils[state.activePencil]) return;
      e.preventDefault();
      state.isDrawingOnMap = true;
      try { previewCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      const pt = getMapCoords(e);
      state.mapDrawings[state.previewLevelIndex].push({
        color: state.activePencil,
        points: [pt]
      });
      redrawActiveMapPreview();
    });

    previewCanvas.addEventListener('pointermove', (e) => {
      if (!state.isDrawingOnMap || state.previewLevelIndex === null) return;
      e.preventDefault();
      const strokes = state.mapDrawings[state.previewLevelIndex];
      const current = strokes[strokes.length - 1];
      if (!current) return;
      const pt = getMapCoords(e);
      const last = current.points[current.points.length - 1];
      const dx = pt[0] - last[0];
      const dy = pt[1] - last[1];
      if (dx * dx + dy * dy >= 4) {
        current.points.push(pt);
        redrawActiveMapPreview();
      }
    });

    const finishStroke = () => {
      if (!state.isDrawingOnMap) return;
      state.isDrawingOnMap = false;
      autoSave();
      renderMapDrawToolbar();
    };
    previewCanvas.addEventListener('pointerup', finishStroke);
    previewCanvas.addEventListener('pointercancel', finishStroke);
  })();

  function openInventory() {
    if (state.mode === 'SPLASH' || state.mode === 'SAVES' || state.mode === 'GAME_OVER_POPUP' || state.mode === 'VICTORY') return;
    if (state.mode === 'PAUSED_INVENTORY') {
      closeAllModalsToPrevious();
      return;
    }
    Audio.playClick();
    autoSave();
    const slotTag = document.getElementById('inv-slot-tag');
    if (slotTag) {
      slotTag.textContent = state.activeSlotName ? `💾 ${state.activeSlotName}` : '';
      slotTag.classList.toggle('hidden', !state.activeSlotName);
    }
    // Pause everything!
    if (state.mode !== 'SHOP_OPEN') {
      state.prevModeBeforeModal = state.mode;
    }
    state.mode = 'PAUSED_INVENTORY';
    refreshTouchControlsVisibility();
    mapShopModal.classList.add('hidden');
    modelShopModal.classList.add('hidden');
    pencilShopModal.classList.add('hidden');
    armorShopModal.classList.add('hidden');
    paymentModal.classList.add('hidden');

    // Populate coins
    document.getElementById('inv-total-money').textContent = `$${Shops.getTotalValue(state.purse).toLocaleString()}`;
    const coinGrid = document.getElementById('inv-coin-grid');
    coinGrid.innerHTML = '';
    Shops.DENOMS.forEach(d => {
      const tile = document.createElement('div');
      tile.className = 'coin-tile';
      tile.innerHTML = `
        <span class="coin-chip" style="background:${d.color}"></span>
        <span class="c-name">${d.label.replace(' Coin', '')}</span>
        <span class="c-val">$${d.value.toLocaleString()}</span>
        <span class="c-cnt">× ${state.purse[d.key]}</span>
      `;
      coinGrid.appendChild(tile);
    });

    // Populate collected maps
    const mapsList = document.getElementById('inv-maps-list');
    mapsList.innerHTML = '';
    let anyMap = false;
    state.ownedMaps.forEach((owned, idx) => {
      if (!owned) return;
      anyMap = true;
      const bp = Levels.LEVEL_BLUEPRINTS[idx];
      const btn = document.createElement('button');
      btn.className = 'blocky-btn btn-blue btn-sm';
      btn.textContent = bp ? `🗺️ W${bp.worldNum}-L${bp.levelNum} (${bp.worldName})` : `🗺️ View Level ${idx + 1} Map`;
      btn.onclick = () => openMapPreview(idx);
      mapsList.appendChild(btn);
    });
    if (!anyMap) {
      mapsList.innerHTML = '<span class="empty-note">No maps yet — visit the bottom-left Coins Shop at Home Base!</span>';
    }

    // Populate owned pencils
    const pencilsList = document.getElementById('inv-pencils-list');
    pencilsList.innerHTML = '';
    let anyPencil = false;
    Shops.PENCILS_CATALOG.forEach(pen => {
      if (!state.ownedPencils[pen.id]) return;
      anyPencil = true;
      const pill = document.createElement('span');
      pill.className = 'pencil-badge-pill';
      pill.innerHTML = `<span class="pencil-swatch" style="background:${pen.color}"></span>${pen.name}`;
      pencilsList.appendChild(pill);
    });
    if (!anyPencil) {
      pencilsList.innerHTML = '<span class="empty-note">No pencils yet — visit the bottom-middle Pencil Shop at Home Base!</span>';
    }

    // Populate Armor Locker (equip/unequip owned helmets & leg armor anytime!)
    renderInventoryArmorLocker();
    applyTouchLayout();

    // Populate models shelf + list
    renderShelfCanvas('inv-shelf-canvas');
    const modelsList = document.getElementById('inv-models-list');
    modelsList.innerHTML = '';
    Shops.MODELS_CATALOG.forEach(m => {
      const p = state.models[m.id];
      const partsText = ['chassis', 'shell', 'battery']
        .map(k => (p[k] ? `✓ ${k}` : `○ ${k}`))
        .join(' • ');
      const pill = document.createElement('div');
      pill.className = 'inv-model-pill';
      pill.innerHTML = `<b>${m.name}</b><br><span style="font-size:11px;color:#475569;">${partsText}</span>`;
      modelsList.appendChild(pill);
    });

    inventoryModal.classList.remove('hidden');
  }

  function renderInventoryArmorLocker() {
    const activePill = document.getElementById('inv-armor-active');
    const armorList = document.getElementById('inv-armor-list');
    if (!activePill || !armorList) return;
    activePill.textContent = getActiveArmorSummary();
    armorList.innerHTML = '';

    let anyOwned = false;
    Shops.ARMOR_CATALOG.forEach(set => {
      const owned = state.ownedArmor[set.id];
      if (!owned.helmet && !owned.legs) return;
      anyOwned = true;
      const card = document.createElement('div');
      card.className = 'inv-armor-card';
      card.innerHTML = `
        <div><span class="armor-swatch" style="background:${set.color};width:11px;height:11px;vertical-align:middle;margin-right:5px;"></span><b>${set.name}</b> <span style="font-size:11px;color:#1d4ed8;">(${set.abilityTitle})</span></div>
      `;
      const btnRow = document.createElement('div');
      btnRow.className = 'inv-armor-btns';

      Shops.ARMOR_PIECES.forEach(piece => {
        if (!owned[piece.id]) return;
        const isEq = state.equippedArmor[piece.id] === set.id;
        const btn = document.createElement('button');
        btn.className = 'blocky-btn ' + (isEq ? 'btn-blue' : 'btn-amber') + ' btn-sm';
        btn.textContent = isEq ? `${piece.name} ✓` : `Wear ${piece.name}`;
        btn.onclick = () => {
          Audio.playClick();
          state.equippedArmor[piece.id] = isEq ? null : set.id;
          autoSave();
          renderInventoryArmorLocker();
        };
        btnRow.appendChild(btn);
      });
      card.appendChild(btnRow);
      armorList.appendChild(card);
    });

    if (!anyOwned) {
      armorList.innerHTML = '<span class="empty-note" style="grid-column:1/-1;">No armor yet — climb the stairs to the top-middle Armor Shop at Home Base!</span>';
    }
  }

  // ======================== PHYSICS & UPDATE ========================

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function updateParticles(list, dt, gravity = 460) {
    for (let i = list.length - 1; i >= 0; i--) {
      const pt = list[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += gravity * dt;
      pt.life -= dt;
      if (pt.life <= 0) list.splice(i, 1);
    }
  }

  function updateHomeBase(dt) {
    const p = state.player;
    const move = getMoveInput();
    const speed = getEffectiveRunSpeed();

    if (p.dropTimer > 0) p.dropTimer = Math.max(0, p.dropTimer - dt);

    if (move.left && !move.right) {
      p.vx = -speed;
      p.facing = -1;
    } else if (move.right && !move.left) {
      p.vx = speed;
      p.facing = 1;
    } else {
      p.vx = 0;
    }

    if (p.swordTimer > 0) p.swordTimer = Math.max(0, p.swordTimer - dt);
    if (p.swordCooldown > 0) p.swordCooldown = Math.max(0, p.swordCooldown - dt);

    const wasOnGround = p.onGround;
    const prevBottom = p.y + p.h;

    // Press Down Arrow / Joystick Down on stairs or 2nd floor to drop cleanly back to the ground floor!
    if (move.down && prevBottom < HOME_GROUND_Y - 4) {
      p.dropTimer = 0.28;
      p.y += 4;
      p.onGround = false;
    }

    p.x += p.vx * dt;
    p.x = Math.max(12, Math.min(W - p.w - 12, p.x));

    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    p.onGround = false;

    // Ground floor collision (always solid)
    if (p.y + p.h >= HOME_GROUND_Y) {
      p.y = HOME_GROUND_Y - p.h;
      p.vy = 0;
      p.onGround = true;
    }

    if (p.dropTimer <= 0 && p.vy >= 0) {
      // Upper floor walkway (one-way landing from above or stepping off top stair)
      if (p.x + p.w > 0 && p.x < HOME_UPPER_W) {
        if (prevBottom <= HOME_UPPER_Y + 14 && p.y + p.h >= HOME_UPPER_Y) {
          p.y = HOME_UPPER_Y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }

      // Staircase:
      // - Walking left/right along the ground floor passes straight past the stairs so you can
      //   ALWAYS return freely to the ground-floor shops!
      // - Climb onto the stairs anytime by jumping onto them OR holding Up (↑ / joystick up).
      // - Once above the ground floor on any step, moving left auto-climbs up and moving right steps cleanly back down!
      const standingOnBottomFloor = wasOnGround && prevBottom >= HOME_GROUND_Y - 4;
      const canEngageStairs = !standingOnBottomFloor || move.up;

      if (canEngageStairs) {
        let bestStepY = Infinity;
        for (const st of homeStairs) {
          if (p.x + p.w - 4 > st.x && p.x + 4 < st.x + st.w) {
            if (prevBottom <= st.y + stepRise + 10 && p.y + p.h >= st.y) {
              if (st.y < bestStepY) bestStepY = st.y;
            }
          }
        }
        if (bestStepY < Infinity) {
          p.y = bestStepY - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }
    }

    // Detect nearby shop
    state.nearShop = null;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h;
    for (const sh of Object.values(homeShops)) {
      const shFloorY = sh.floor === 'top' ? HOME_UPPER_Y : HOME_GROUND_Y;
      if (Math.abs(pcy - shFloorY) < 42 && pcx >= sh.x - 10 && pcx <= sh.x + sh.w + 10) {
        state.nearShop = sh;
        break;
      }
    }
  }

  function updatePlaying(dt) {
    const area = getCurrentArea();
    if (!area) return;
    const p = state.player;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.knockbackTimer > 0) p.knockbackTimer = Math.max(0, p.knockbackTimer - dt);
    if (p.swordTimer > 0) p.swordTimer = Math.max(0, p.swordTimer - dt);
    if (p.swordCooldown > 0) p.swordCooldown = Math.max(0, p.swordCooldown - dt);

    // Horizontal movement (unless briefly in knockback impulse)
    const move = getMoveInput();
    const moveSpeed = getEffectiveRunSpeed();
    if (p.knockbackTimer <= 0) {
      if (move.left && !move.right) {
        p.vx = -moveSpeed;
        p.facing = -1;
      } else if (move.right && !move.left) {
        p.vx = moveSpeed;
        p.facing = 1;
      } else {
        p.vx = 0;
      }
    }

    // Update dynamic platforms (moving gliders, crumbling planks, spring bounce animation)
    for (const plat of area.platforms) {
      const oldX = plat.x;
      const oldY = plat.y;
      if (plat.move) {
        const offset = Math.sin(state.time * plat.move.speed + (plat.move.phase || 0)) * plat.move.range;
        if (plat.move.axis === 'x') plat.x = plat.baseX + offset;
        else plat.y = plat.baseY + offset;
      }
      plat.dx = plat.x - oldX;
      plat.dy = plat.y - oldY;

      if (plat.bounceAnim > 0) {
        plat.bounceAnim = Math.max(0, plat.bounceAnim - dt * 4);
      }

      if (plat.style === 'crumble') {
        if (plat.crumbleState === 'shaking') {
          plat.crumbleTimer -= dt;
          if (plat.crumbleTimer <= 0) {
            plat.crumbleState = 'gone';
            plat.crumbleTimer = 2.6; // respawns after 2.6s
            Audio.playCrumble();
            spawnParticles(plat.x + plat.w / 2, plat.y + 10, '#a86b38', 12, 140);
          }
        } else if (plat.crumbleState === 'gone') {
          plat.crumbleTimer -= dt;
          if (plat.crumbleTimer <= 0) {
            plat.crumbleState = 'solid';
          }
        }
      }
    }

    // Carry player smoothly if standing on a moving platform!
    if (p.ridingPlatform && p.onGround && p.ridingPlatform.crumbleState !== 'gone') {
      p.x += p.ridingPlatform.dx;
      p.y += p.ridingPlatform.dy;
    }

    const prevBottom = p.y + p.h;
    p.x += p.vx * dt;
    p.x = Math.max(8, Math.min(area.width - p.w - 8, p.x));

    // Gravity
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    p.onGround = false;
    p.ridingPlatform = null;

    // Platform collisions (one-way jump-through from underneath so vertical climbs feel great!)
    if (p.vy >= 0) {
      for (const plat of area.platforms) {
        if (plat.crumbleState === 'gone') continue;
        if (p.x + p.w - 4 > plat.x && p.x + 4 < plat.x + plat.w) {
          const tol = 12 + Math.abs(plat.dy);
          if (prevBottom <= plat.y + tol && p.y + p.h >= plat.y) {
            p.y = plat.y - p.h;
            if (plat.style === 'bounce') {
              // Bouncy spring pad! Launches high into vertical park canopy!
              p.vy = -700;
              p.onGround = false;
              plat.bounceAnim = 1;
              Audio.playBounce();
              spawnParticles(plat.x + plat.w / 2, plat.y, '#ffe45e', 10, 150);
            } else {
              p.vy = 0;
              p.onGround = true;
              p.ridingPlatform = plat;
              if (plat.style === 'crumble' && plat.crumbleState === 'solid') {
                plat.crumbleState = 'shaking';
                plat.crumbleTimer = 0.72;
              }
            }
          }
        }
      }
    }

    // Check Trapdoors & Ground Floor!
    let insideOpenTrap = null;
    for (const trap of area.trapdoors) {
      if (trap.open && trap.openAnim < 1) {
        trap.openAnim = Math.min(1, trap.openAnim + dt * 6);
      }

      const overlapX = (p.x + p.w - 8) > trap.x && (p.x + 8) < (trap.x + trap.w);
      // Step onto closed trapdoor -> opens with a THUD!
      if (!trap.open && overlapX && p.vy >= 0 && prevBottom <= GROUND_Y + 6 && p.y + p.h >= GROUND_Y - 2) {
        trap.open = true;
        Audio.playTrapdoorOpen();
        spawnParticles(trap.x + trap.w / 2, GROUND_Y, '#a86b38', 10, 120);
      }

      if (trap.open && overlapX) {
        insideOpenTrap = trap;
      }
    }

    if (insideOpenTrap) {
      // Pit floor + pit side walls when down in the hole (player can easily jump right out!)
      const pitFloor = GROUND_Y + insideOpenTrap.pitDepth;
      if (p.y + p.h > GROUND_Y + 6) {
        if (p.x < insideOpenTrap.x + 2) p.x = insideOpenTrap.x + 2;
        if (p.x + p.w > insideOpenTrap.x + insideOpenTrap.w - 2) {
          p.x = insideOpenTrap.x + insideOpenTrap.w - p.w - 2;
        }
      }
      if (p.y + p.h >= pitFloor) {
        p.y = pitFloor - p.h;
        p.vy = 0;
        p.onGround = true;
      }
      // Spikes inside open trapdoor hole!
      const pitSpikes = {
        x: insideOpenTrap.x + 6,
        y: pitFloor - 18,
        w: insideOpenTrap.w - 12,
        h: 18
      };
      if (rectsOverlap(p, pitSpikes)) {
        hurtPlayer(pitSpikes.x + pitSpikes.w / 2);
      }
    } else {
      // Normal solid park ground
      if (p.y + p.h >= GROUND_Y) {
        p.y = GROUND_Y - p.h;
        p.vy = 0;
        p.onGround = true;
      }
    }

    // Ground Spikes collision
    for (const sp of area.spikes) {
      const hitBox = { x: sp.x + 5, y: sp.y + 5, w: sp.w - 10, h: sp.h - 5 };
      if (rectsOverlap(p, hitBox)) {
        hurtPlayer(sp.x + sp.w / 2);
      }
    }

    // Sword Hitbox check against Worms AND Ants!
    const allEnemies = [
      ...area.worms.map((e, i) => ({ e, key: 'w_' + i })),
      ...(area.ants || []).map((e, i) => ({ e, key: 'a_' + i }))
    ];

    if (p.swordTimer > 0) {
      const swordBox = {
        x: p.facing === 1 ? (p.x + p.w - 4) : (p.x - 42),
        y: p.y + 6,
        w: 44,
        h: 44
      };
      allEnemies.forEach(({ e, key }) => {
        if (e.removed || e.dying || p.hitWormsThisSwing.has(key)) return;
        if (rectsOverlap(swordBox, e)) {
          p.hitWormsThisSwing.add(key);
          e.hp -= 1;
          e.hitFlashTimer = 0.18;
          e.knockbackVx = p.facing * 155; // small knock-back!
          Audio.playWormHit();
          spawnParticles(e.x + e.w / 2, e.y + 8, e.kind === 'ant' ? '#fca5a5' : '#ffe0b5', 8, 130);

          if (e.hp <= 0) {
            e.dying = true;
            e.deathTimer = 0.45; // flashes rapidly then disappears!
            Audio.playWormDefeat();
          }
        }
      });
    }

    // Update Worms & Ants (both walk back and forth, take knockback, flash/vanish & drop black coin!)
    for (const { e } of allEnemies) {
      if (e.removed) continue;
      if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);

      if (e.dying) {
        e.deathTimer -= dt;
        e.x += e.knockbackVx * dt;
        e.knockbackVx *= 0.85;
        if (e.deathTimer <= 0) {
          e.removed = true;
          spawnParticles(e.x + e.w / 2, e.y + 8, '#94a3b8', 14, 160);
          // Leave behind a Black Coin ($1)!
          area.coins.push({
            x: e.x + e.w / 2,
            y: GROUND_Y - 18,
            type: 'black',
            collected: false
          });
        }
        continue;
      }

      if (Math.abs(e.knockbackVx) > 8) {
        e.x += e.knockbackVx * dt;
        e.knockbackVx *= Math.pow(0.02, dt);
      } else {
        e.knockbackVx = 0;
        e.x += e.vx * dt;
        if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.speed); }
        if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.speed); }
      }
      e.x = Math.max(e.minX - 24, Math.min(e.maxX - e.w + 24, e.x));

      // Touching a live worm or ant deals -1 health + knockback
      if (rectsOverlap(p, e)) {
        hurtPlayer(e.x + e.w / 2);
      }
    }

    // Collect Coins! (Iron Armor magnet pulls nearby coins right toward the hero!)
    const ironCount = getArmorCount('iron');
    const magnetRadius = ironCount === 2 ? 190 : (ironCount === 1 ? 100 : 0);
    const heroCx = p.x + p.w / 2;
    const heroCy = p.y + p.h / 2;

    for (const c of area.coins) {
      if (c.collected) continue;
      if (magnetRadius > 0) {
        const dx = heroCx - c.x;
        const dy = heroCy - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist <= magnetRadius) {
          const pull = Math.min(dist, 440 * dt);
          c.x += (dx / dist) * pull;
          c.y += (dy / dist) * pull;
        }
      }
      const cBox = { x: c.x - 13, y: c.y - 15, w: 26, h: 30 };
      if (rectsOverlap(p, cBox)) {
        c.collected = true;
        state.purse[c.type] = (state.purse[c.type] || 0) + 1;
        autoSave();
        Audio.playCoin(c.type);
        const colMap = { black: '#64748b', red: '#ff4d4d', green: '#3ef068', gold: '#ffe45e', white: '#ffffff' };
        spawnParticles(c.x, c.y, colMap[c.type] || '#ffe45e', c.type === 'white' ? 24 : 9, 150);
        if (c.type === 'white') {
          showToast('🎉 JACKPOT! You found the 1% WHITE COIN ($50,000)!!', 3.6);
        }
      }
    }

    // Collect Area Key!
    if (area.key && !area.key.collected) {
      const kBox = { x: area.key.x - 18, y: area.key.y - 14, w: 36, h: 28 };
      if (rectsOverlap(p, kBox)) {
        area.key.collected = true;
        state.hasKey = true;
        Audio.playKeyPickup();
        spawnParticles(area.key.x, area.key.y, '#ffe45e', 16, 170);
        refreshHUD();
        showToast('🔑 Got the Key! Walk to the door and press A!', 2.2);
      }
    }

    // Update camera smoothly
    const targetCamX = p.x - W * 0.38;
    state.camX = Math.max(0, Math.min(area.width - W, targetCamX));

    updateParticles(state.particles, dt);
  }

  function updateDoorAnim(dt) {
    state.doorAnim.t += dt / state.doorAnim.duration;
    updateParticles(state.particles, dt);
    if (state.doorAnim.t >= 1) {
      state.doorAnim = null;
      state.areaIndex += 1;
      state.mode = 'PLAYING';
      spawnPlayerInArea();
      refreshHUD();
      showToast(`Entered Level ${state.levelRun.levelNum} — Area ${state.areaIndex + 1}!`, 2.0);
    }
  }

  function updatePipeAnim(dt) {
    const pa = state.pipeAnim;
    pa.t += dt / pa.duration;
    const p = state.player;
    p.x += (pa.pipeX - p.x) * Math.min(1, dt * 10);
    p.y = pa.startY + Math.min(1, pa.t * 1.4) * 52;
    updateParticles(state.particles, dt);

    if (pa.t >= 1) {
      state.pipeAnim = null;
      const gIdx = state.levelRun.globalIndex;
      const wNum = state.levelRun.worldNum;
      const lNum = state.levelRun.levelNum;
      const totalLevels = Levels.LEVEL_BLUEPRINTS.length;

      // Gold Armor Ability: +1 Red Coin ($100) whenever you complete a level!
      let goldBonusNote = '';
      if (getArmorCount('gold') === 2) {
        state.purse.red = (state.purse.red || 0) + 1;
        Audio.playCoin('red');
        goldBonusNote = ' ✨ Gold Armor Bonus: +1 Red Coin ($100)!';
      }

      if (gIdx === 2) {
        // Completed World 1 (Sunny Park)! Show Fireworks + 3 BIG STARS in the middle of the screen, unlock World 2!
        state.currentUnfinishedLevel = 3; // World 2: Gaming Hard — Level 1!
        autoSave();
        startVictoryCelebration(1);
        if (goldBonusNote) showToast(goldBonusNote.trim(), 3.2);
      } else if (gIdx >= totalLevels - 1) {
        // Completed World 2 (Gaming Hard)! Fireworks + random 1-3 stars, then Home Base!
        state.currentUnfinishedLevel = 0;
        autoSave();
        startVictoryCelebration(2);
        if (goldBonusNote) showToast(goldBonusNote.trim(), 3.2);
      } else {
        // Completed Level 1 or Level 2 of a world -> show 1-3 stars before returning to Home Base!
        state.currentUnfinishedLevel = gIdx + 1;
        autoSave();
        const nextBp = Levels.LEVEL_BLUEPRINTS[gIdx + 1];
        startVictoryCelebration(wNum, {
          worldNum: wNum,
          worldName: state.levelRun.worldName,
          levelNum: lNum,
          returnMsg: `🏆 W${wNum}-L${lNum} Complete!${goldBonusNote} Click "Levels" for W${nextBp.worldNum}-L${nextBp.levelNum} (${nextBp.worldName})!`
        });
        if (goldBonusNote) showToast(goldBonusNote.trim(), 3.2);
      }
    }
  }

  function updateVictory(dt) {
    const v = state.victory;
    v.time += dt;
    if (v.withFireworks) {
      v.nextFirework -= dt;
      if (v.nextFirework <= 0) {
        spawnFireworkBurst(140 + Math.random() * (W - 280), 90 + Math.random() * 190);
        v.nextFirework = 0.42 + Math.random() * 0.45;
      }
    }
    updateParticles(v.particles, dt, 140);

    // Reveal 1-3 stars one by one with chimes!
    const delay = v.starDelay !== undefined ? v.starDelay : 1.5;
    if (v.time >= delay) {
      v.showStars = true;
      const shouldReveal = Math.min(v.starCount, Math.floor((v.time - delay) / 0.48) + 1);
      if (shouldReveal > v.revealedStars) {
        v.revealedStars = shouldReveal;
        Audio.playStarReveal(shouldReveal - 1);
      }
      if (v.time >= delay + v.starCount * 0.48 + 0.45) {
        victoryActions.classList.remove('hidden');
      }
    }
  }

  // ======================== RENDERING ========================

  function renderPlayingScene() {
    const area = getCurrentArea();
    if (!area) return;
    const camX = state.camX;
    const p = state.player;

    const isMine = state.levelRun.theme === 'mine';

    // 1. Background (Sunny Park vs Underground Diamond Mine!)
    if (isMine) {
      R.drawMineBackground(ctx, W, H, camX, state.time, state.levelRun.levelNum);
    } else {
      R.drawParkBackground(ctx, W, H, camX, state.time, state.levelRun.levelNum);
    }

    ctx.save();
    ctx.translate(-Math.floor(camX), 0);

    // 2. Scenery props (Park trees/benches/picnic tables OR Mine diamond clusters & funny "GOLD ↓" sign!)
    if (isMine) {
      (area.diamondClusters || []).forEach(dx => R.drawDiamondCluster(ctx, dx, GROUND_Y, state.time));
      (area.goldSigns || []).forEach(gx => R.drawGoldSign(ctx, gx, GROUND_Y));
    } else {
      area.trees.forEach(tx => R.drawParkTree(ctx, tx, GROUND_Y, 1));
      area.lamps.forEach(lx => R.drawLamppost(ctx, lx, GROUND_Y));
      area.benches.forEach(bx => R.drawParkBench(ctx, bx, GROUND_Y));
      area.picnicTables.forEach(px => R.drawPicnicTable(ctx, px, GROUND_Y));
    }

    // 3. Solid Ground (Park Grass OR Underground Stone Mine Floor — split around OPEN trapdoors!)
    const openTraps = area.trapdoors.filter(t => t.open).sort((a, b) => a.x - b.x);
    let cursorX = 0;
    for (const tr of openTraps) {
      if (tr.x > cursorX) {
        if (isMine) R.drawMineFloor(ctx, cursorX, GROUND_Y, tr.x - cursorX, H - GROUND_Y + 6, 7);
        else R.drawGrassBlock(ctx, cursorX, GROUND_Y, tr.x - cursorX, H - GROUND_Y + 6, false, 7);
      }
      cursorX = tr.x + tr.w;
    }
    if (cursorX < area.width) {
      if (isMine) R.drawMineFloor(ctx, cursorX, GROUND_Y, area.width - cursorX, H - GROUND_Y + 6, 7);
      else R.drawGrassBlock(ctx, cursorX, GROUND_Y, area.width - cursorX, H - GROUND_Y + 6, false, 7);
    }

    // 4. Trapdoors (closed wooden hatch covers OR open spike pits!)
    area.trapdoors.forEach(tr => R.drawTrapdoor(ctx, tr, GROUND_Y));

    // 5. Floating Platforms (grass, wood bridges, moving gliders, crumble planks, bounce pads!)
    area.platforms.forEach(plat => {
      R.drawPlatform(ctx, plat, state.time);
    });

    // 6. Ground Spikes
    area.spikes.forEach(sp => R.drawSpikes(ctx, sp.x, sp.y, sp.w, sp.h));

    // 7. Area Door or "TO SHIP" Pipe
    if (area.door) {
      const near = Math.abs((p.x + p.w / 2) - (area.door.x + area.door.w / 2)) < 62;
      R.drawDoor(ctx, area.door, state.hasKey, near, state.time, state.doorAnim);
    }
    if (area.pipe) {
      const near = Math.abs((p.x + p.w / 2) - (area.pipe.x + area.pipe.w / 2)) < 62;
      // During pipe descent, clip hero cleanly inside the pipe rim!
      if (state.mode === 'PIPE_ANIM') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(area.pipe.x - 40, 0, area.pipe.w + 80, area.pipe.y + 8);
        ctx.clip();
        R.drawHero(ctx, p, state.time, state.equippedArmor);
        ctx.restore();
      }
      R.drawPipeAndSign(ctx, area.pipe, near && state.mode === 'PLAYING', state.time);
    }

    // 8. Coins & Key
    area.coins.forEach(c => {
      if (!c.collected) R.drawCoin(ctx, c, state.time);
    });
    if (area.key && !area.key.collected) {
      R.drawKey(ctx, area.key.x, area.key.y, state.time);
    }

    // 9. Crawling Worms (3 HP) & Ants (4 HP, bigger than worms!)
    area.worms.forEach(w => {
      if (!w.removed) R.drawWorm(ctx, w, state.time);
    });
    (area.ants || []).forEach(a => {
      if (!a.removed) R.drawAnt(ctx, a, state.time);
    });

    // 10. Hero (wearing equipped Helmet & Leg Armor!)
    if (state.mode !== 'PIPE_ANIM') {
      R.drawHero(ctx, p, state.time, state.equippedArmor);
    }

    // 11. Particles
    R.drawParticles(ctx, state.particles);

    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);

    if (state.mode === 'SPLASH' || state.mode === 'SAVES') {
      R.drawParkBackground(ctx, W, H, state.time * 24, state.time, 1);
      R.drawGrassBlock(ctx, 0, GROUND_Y, W, H - GROUND_Y + 6, false, 7);
      return;
    }

    if (state.mode === 'HOME_BASE' || state.mode === 'SHOP_OPEN' ||
        ((state.mode === 'PAUSED_INVENTORY' || state.mode === 'WARP_OPEN') && state.prevModeBeforeModal === 'HOME_BASE')) {
      R.drawHomeBase(ctx, W, H, state, state.time);
      return;
    }

    if (state.mode === 'VICTORY') {
      R.drawVictory(ctx, W, H, state.victory, state.time);
      return;
    }

    // PLAYING / DOOR_ANIM / PIPE_ANIM / GAME_OVER_POPUP / PAUSED_INVENTORY (in level)
    renderPlayingScene();
  }

  // ======================== BLUETOOTH GAMEPAD CONTROLLER SUPPORT ========================
  // Works with Xbox, PlayStation, Nintendo Switch & MFi Bluetooth controllers on iPad Safari & desktop!
  const prevPadButtons = { jump: false, sword: false, open: false, inv: false, warp: false };

  function pollGamepad() {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let activePad = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        activePad = pads[i];
        break;
      }
    }
    if (!activePad) {
      padInput.left = padInput.right = padInput.up = padInput.down = false;
      return;
    }

    const btns = activePad.buttons || [];
    const axes = activePad.axes || [];
    const pressed = (idx) => !!(btns[idx] && (btns[idx].pressed || btns[idx].value > 0.5));

    const axX = axes[0] || 0;
    const axY = axes[1] || 0;
    const deadzone = 0.28;

    padInput.left  = axX < -deadzone || pressed(14);
    padInput.right = axX >  deadzone || pressed(15);
    padInput.up    = axY < -deadzone || pressed(12);
    padInput.down  = axY >  deadzone || pressed(13);

    const nowJump  = pressed(0); // A (Xbox) / Cross (PS) / B (Switch)
    const nowSword = pressed(2) || pressed(5) || pressed(7); // X / Square / R1 / R2
    const nowOpen  = pressed(1) || pressed(3); // B / Circle / Y / Triangle
    const nowInv   = pressed(9); // Start / Options / +
    const nowWarp  = pressed(8); // Select / Share / -

    if (nowJump && !prevPadButtons.jump) {
      Audio.init();
      if (state.mode === 'VICTORY' && !victoryActions.classList.contains('hidden')) {
        document.getElementById('btn-victory-home').click();
      } else {
        triggerJump();
      }
    }
    if (nowSword && !prevPadButtons.sword) {
      if (state.mode === 'PLAYING' || state.mode === 'HOME_BASE') triggerSwordSwing();
    }
    if (nowOpen && !prevPadButtons.open) {
      if (state.mode === 'PLAYING' || state.mode === 'HOME_BASE') triggerInteractA();
    }
    if (nowInv && !prevPadButtons.inv) {
      if (state.mode === 'PAUSED_INVENTORY' || state.mode === 'PLAYING' || state.mode === 'HOME_BASE') {
        openInventory();
      }
    }
    if (nowWarp && !prevPadButtons.warp) {
      if (state.mode === 'WARP_OPEN' || state.mode === 'PLAYING' || state.mode === 'HOME_BASE') {
        openWarpSelector();
      }
    }

    prevPadButtons.jump  = nowJump;
    prevPadButtons.sword = nowSword;
    prevPadButtons.open  = nowOpen;
    prevPadButtons.inv   = nowInv;
    prevPadButtons.warp  = nowWarp;
  }

  window.addEventListener('gamepadconnected', (e) => {
    const name = (e.gamepad && e.gamepad.id) ? e.gamepad.id.split('(')[0].trim() : 'Controller';
    showToast(`🎮 Bluetooth Controller Connected (${name})!`, 2.6);
  });

  window.addEventListener('gamepaddisconnected', () => {
    padInput.left = padInput.right = padInput.up = padInput.down = false;
    showToast('🎮 Controller Disconnected', 2.0);
  });

  // ======================== MAIN LOOP ========================
  let lastTs = performance.now();
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    pollGamepad();

    // Toast timer ticks unless paused
    if (state.toastTimer > 0 && state.mode !== 'PAUSED_INVENTORY') {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastBanner.classList.add('hidden');
    }

    // Freeze everything while Inventory, Shop, Game Over, or Warp Selector is open!
    if (state.mode !== 'PAUSED_INVENTORY' && state.mode !== 'GAME_OVER_POPUP' && state.mode !== 'SHOP_OPEN' && state.mode !== 'WARP_OPEN') {
      state.time += dt;
      if (state.mode === 'HOME_BASE') updateHomeBase(dt);
      else if (state.mode === 'PLAYING') updatePlaying(dt);
      else if (state.mode === 'DOOR_ANIM') updateDoorAnim(dt);
      else if (state.mode === 'PIPE_ANIM') updatePipeAnim(dt);
      else if (state.mode === 'VICTORY') updateVictory(dt);
    }

    updateTouchOpenHighlight();
    render();
  }

  // ======================== INPUT & EVENTS ========================

  window.addEventListener('keydown', (e) => {
    // Allow normal typing when focused inside a save-slot name input!
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const code = e.code;
    if (['ArrowLeft', 'ArrowRight', 'Space', 'ArrowUp', 'ArrowDown'].includes(code)) {
      e.preventDefault();
    }

    if (code === 'Escape') {
      if (!paymentModal.classList.contains('hidden')) {
        paymentModal.classList.add('hidden');
        return;
      }
      if (!mapPreviewModal.classList.contains('hidden')) {
        mapPreviewModal.classList.add('hidden');
        return;
      }
      if (state.mode === 'PAUSED_INVENTORY' || state.mode === 'SHOP_OPEN' || state.mode === 'WARP_OPEN') {
        closeAllModalsToPrevious();
        return;
      }
      if (state.mode === 'HOME_BASE' || state.mode === 'PLAYING') {
        openWarpSelector();
      }
      return;
    }

    if (code === 'ArrowLeft')  keys.left = true;
    if (code === 'ArrowRight') keys.right = true;
    if (code === 'ArrowUp')    keys.up = true;
    if (code === 'ArrowDown')  keys.down = true;

    if (state.mode === 'PLAYING' || state.mode === 'HOME_BASE') {
      if (code === 'Space' && !e.repeat) {
        triggerJump();
      }
      if (code === 'KeyE' && !e.repeat) {
        triggerSwordSwing();
      }
      if (code === 'KeyA' && !e.repeat) {
        triggerInteractA();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft')  keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'ArrowUp')    keys.up = false;
    if (e.code === 'ArrowDown')  keys.down = false;
  });

  // Release all held keys & touch inputs cleanly when switching apps/tabs
  window.addEventListener('blur', () => {
    keys.left = keys.right = keys.up = keys.down = false;
    touchInput.left = touchInput.right = touchInput.up = touchInput.down = false;
    padInput.left = padInput.right = padInput.up = padInput.down = false;
    const knob = document.getElementById('joystick-knob');
    if (knob) knob.style.transform = 'translate3d(0, 0, 0)';
  });

  // Auto-enable touch controls if any touch event occurs on hybrid touch devices
  window.addEventListener('touchstart', () => {
    if (!isTouchDevice) {
      isTouchDevice = true;
      refreshTouchControlsVisibility();
    }
  }, { passive: true });

  // ======================== VIRTUAL JOYSTICK & MULTI-TOUCH BUTTONS ========================
  // Uses native iPadOS Touch Events (with touch.identifier multi-touch tracking) + mouse fallback!
  (() => {
    const joyZone  = document.getElementById('joystick-zone');
    const joyBase  = document.getElementById('joystick-base');
    const joyKnob  = document.getElementById('joystick-knob');
    const btnJump  = document.getElementById('touch-btn-jump');
    const btnSword = document.getElementById('touch-btn-sword');
    const btnOpen  = document.getElementById('touch-btn-open');

    if (joyZone && joyBase && joyKnob) {
      let activeJoyTouchId = null;
      let mouseJoyActive = false;

      function updateJoyFromCoords(clientX, clientY) {
        const rect = joyBase.getBoundingClientRect();
        const maxTravel = Math.max(20, rect.width * 0.32);
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxTravel) {
          dx = (dx / dist) * maxTravel;
          dy = (dy / dist) * maxTravel;
        }
        joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;

        // Responsive deadzones scaled to current joystick size (phone vs iPad!)
        const deadX = Math.max(7, maxTravel * 0.27);
        const deadY = Math.max(12, maxTravel * 0.48);
        touchInput.left  = dx < -deadX;
        touchInput.right = dx >  deadX;
        touchInput.up    = dy < -deadY;
        touchInput.down  = dy >  deadY;
      }

      function resetJoy() {
        activeJoyTouchId = null;
        mouseJoyActive = false;
        joyKnob.style.transform = 'translate3d(0, 0, 0)';
        touchInput.left = touchInput.right = touchInput.up = touchInput.down = false;
      }

      // Native Touch Events on iPad Safari (tracks finger even if dragged outside circle!)
      joyZone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        Audio.init();
        if (activeJoyTouchId !== null) return;
        const t = e.changedTouches[0];
        if (!t) return;
        activeJoyTouchId = t.identifier;
        updateJoyFromCoords(t.clientX, t.clientY);
      }, { passive: false });

      window.addEventListener('touchmove', (e) => {
        if (activeJoyTouchId === null) return;
        for (let i = 0; i < e.touches.length; i++) {
          const t = e.touches[i];
          if (t.identifier === activeJoyTouchId) {
            e.preventDefault();
            updateJoyFromCoords(t.clientX, t.clientY);
            return;
          }
        }
      }, { passive: false });

      const endTouchJoy = (e) => {
        if (activeJoyTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === activeJoyTouchId) {
            resetJoy();
            return;
          }
        }
      };
      window.addEventListener('touchend', endTouchJoy, { passive: true });
      window.addEventListener('touchcancel', endTouchJoy, { passive: true });

      // Mouse fallback (for testing with cursor)
      joyZone.addEventListener('mousedown', (e) => {
        e.preventDefault();
        Audio.init();
        mouseJoyActive = true;
        updateJoyFromCoords(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', (e) => {
        if (!mouseJoyActive) return;
        updateJoyFromCoords(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', () => {
        if (mouseJoyActive) resetJoy();
      });
    }

    function bindTouchAction(btn, actionFn) {
      if (!btn) return;
      let lastTouchTime = 0;

      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        lastTouchTime = Date.now();
        Audio.init();
        btn.classList.add('pressed');
        actionFn();
      }, { passive: false });

      const endTouch = (e) => {
        e.preventDefault();
        btn.classList.remove('pressed');
      };
      btn.addEventListener('touchend', endTouch, { passive: false });
      btn.addEventListener('touchcancel', endTouch, { passive: false });

      // Mouse fallback (ignores synthetic mousedown right after touchstart)
      btn.addEventListener('mousedown', (e) => {
        if (Date.now() - lastTouchTime < 500) return;
        e.preventDefault();
        Audio.init();
        btn.classList.add('pressed');
        actionFn();
      });
      btn.addEventListener('mouseup', () => btn.classList.remove('pressed'));
      btn.addEventListener('mouseleave', () => btn.classList.remove('pressed'));
    }

    bindTouchAction(btnJump, triggerJump);
    bindTouchAction(btnSword, () => {
      if (state.mode === 'PLAYING' || state.mode === 'HOME_BASE') triggerSwordSwing();
    });
    bindTouchAction(btnOpen, () => {
      if (state.mode === 'PLAYING' || state.mode === 'HOME_BASE') triggerInteractA();
    });
  })();

  // Top-bar tappable World / Level / Area Selector button (replaces Esc on iPad!)
  if (btnWarp) {
    btnWarp.addEventListener('click', () => {
      openWarpSelector();
    });
  }

  // Swap Left/Right Touch Controls Layout button (inside Inventory)
  const btnSwapTouch = document.getElementById('btn-swap-touch');
  if (btnSwapTouch) {
    btnSwapTouch.addEventListener('click', () => {
      Audio.playClick();
      touchSwapped = !touchSwapped;
      try { window.localStorage.setItem(TOUCH_SWAP_KEY, touchSwapped ? '1' : '0'); } catch (_) {}
      applyTouchLayout();
      showToast(touchSwapped ? '🕹️ Swapped: Joystick Right • Buttons Left' : '🕹️ Swapped: Joystick Left • Buttons Right', 2.0);
    });
  }

  // Splash "Play" button -> opens the 3 Save Slots selector!
  document.getElementById('btn-play').addEventListener('click', () => {
    Audio.init();
    Audio.playClick();
    openSavesScreen(true);
  });

  // Back button on Save Slots screen
  document.getElementById('btn-saves-back').addEventListener('click', () => {
    Audio.playClick();
    savesScreen.classList.add('hidden');
    if (state.activeSlotIndex !== null && state.prevModeBeforeModal !== 'SPLASH') {
      enterHomeBase();
    } else {
      state.mode = 'SPLASH';
      splashScreen.classList.remove('hidden');
      refreshHUD();
    }
  });

  // Inventory "Switch Save" button
  document.getElementById('btn-switch-slot').addEventListener('click', () => {
    Audio.playClick();
    openSavesScreen(false);
  });

  // Home Base "Levels" button (starts currently unfinished level!)
  btnLevels.addEventListener('click', () => {
    Audio.playClick();
    startLevel(state.currentUnfinishedLevel);
  });

  // HUD "Inventory" button (pauses everything!)
  btnInventory.addEventListener('click', () => {
    openInventory();
  });

  document.getElementById('btn-close-inventory').addEventListener('click', () => {
    Audio.playClick();
    closeAllModalsToPrevious();
  });

  // Sound toggle
  btnMute.addEventListener('click', () => {
    const muted = Audio.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  });

  // Shop exit buttons
  document.querySelectorAll('.btn-close-shop').forEach(btn => {
    btn.addEventListener('click', () => {
      Audio.playClick();
      closeAllModalsToPrevious();
    });
  });

  document.getElementById('btn-cancel-pay').addEventListener('click', () => {
    Audio.playClick();
    paymentModal.classList.add('hidden');
    state.pendingPurchase = null;
  });

  document.getElementById('btn-close-preview').addEventListener('click', () => {
    Audio.playClick();
    mapPreviewModal.classList.add('hidden');
  });

  document.getElementById('btn-close-warp').addEventListener('click', () => {
    Audio.playClick();
    closeAllModalsToPrevious();
  });

  document.getElementById('btn-warp-home').addEventListener('click', () => {
    Audio.playClick();
    warpModal.classList.add('hidden');
    enterHomeBase();
  });

  // 0 Health Popup: Continue (-1 life, restart level; if 0 lives -> reset levels, keep coins, 5 new lives!)
  document.getElementById('btn-continue').addEventListener('click', () => {
    Audio.playClick();
    gameoverModal.classList.add('hidden');
    state.lives -= 1;
    if (state.lives <= 0) {
      // Out of all 5 lives: return to Home Base, reset levels, keep all coins, get 5 more lives!
      state.lives = 5;
      state.currentUnfinishedLevel = 0;
      autoSave();
      enterHomeBase('Out of lives! Levels reset, you kept all your coins, and got 5 fresh lives!');
    } else {
      autoSave();
      startLevel(state.levelRun.globalIndex);
    }
  });

  // 0 Health Popup: Quit to Home Base
  document.getElementById('btn-quit-home').addEventListener('click', () => {
    Audio.playClick();
    gameoverModal.classList.add('hidden');
    enterHomeBase('Back at Home Base! Heal up and try again whenever you are ready.');
  });

  // Victory Return Button
  document.getElementById('btn-victory-home').addEventListener('click', () => {
    Audio.playClick();
    const msg = (state.victory && state.victory.returnMsg)
      ? state.victory.returnMsg
      : 'Back at Home Base!';
    enterHomeBase(msg);
  });

  // Expose tiny debug hook for automated playtesting verification
  window.__REDPLAY__ = state;

  // Kick off render loop
  refreshHUD();
  requestAnimationFrame(loop);
})();
