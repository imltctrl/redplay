// Red Play — 3 Named Save Slots (localStorage persistence with graceful fallback)

window.RedPlaySaves = (() => {
  const STORAGE_KEY = 'redplay_save_slots_v1';
  const SLOT_COUNT = 3;

  // In-memory fallback in case a browser blocks localStorage on file://
  let memorySlots = [null, null, null];

  function getLevelCount() {
    return (window.RedPlayLevels && window.RedPlayLevels.LEVEL_BLUEPRINTS)
      ? window.RedPlayLevels.LEVEL_BLUEPRINTS.length
      : 6;
  }

  function createFreshSaveData(name) {
    const cleanName = (name || '').trim().slice(0, 18) || 'Player';
    const count = getLevelCount();
    return {
      name: cleanName,
      lives: 5,
      currentUnfinishedLevel: 0,
      purse: window.RedPlayShops.createEmptyPurse(),
      ownedMaps: Array.from({ length: count }, () => false),
      ownedPencils: { yellow: false, black: false, red: false },
      mapDrawings: Array.from({ length: count }, () => []),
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
      updatedAt: Date.now()
    };
  }

  function normalizeSlot(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const count = getLevelCount();
    const fresh = createFreshSaveData(raw.name);
    fresh.lives = typeof raw.lives === 'number' ? Math.max(1, Math.min(5, raw.lives)) : 5;
    fresh.currentUnfinishedLevel = typeof raw.currentUnfinishedLevel === 'number'
      ? Math.max(0, Math.min(count - 1, raw.currentUnfinishedLevel))
      : 0;
    if (raw.purse && typeof raw.purse === 'object') {
      ['black', 'red', 'green', 'gold', 'white'].forEach(k => {
        fresh.purse[k] = Math.max(0, Number(raw.purse[k]) || 0);
      });
    }
    if (Array.isArray(raw.ownedMaps)) {
      fresh.ownedMaps = Array.from({ length: count }, (_, i) => !!raw.ownedMaps[i]);
    }
    if (raw.ownedPencils && typeof raw.ownedPencils === 'object') {
      fresh.ownedPencils = {
        yellow: !!raw.ownedPencils.yellow,
        black:  !!raw.ownedPencils.black,
        red:    !!raw.ownedPencils.red
      };
    }
    if (Array.isArray(raw.mapDrawings)) {
      fresh.mapDrawings = Array.from({ length: count }, (_, i) => {
        const list = raw.mapDrawings[i];
        if (!Array.isArray(list)) return [];
        return list.filter(st => st && Array.isArray(st.points)).map(st => ({
          color: st.color,
          points: st.points.map(pt => [Number(pt[0]) || 0, Number(pt[1]) || 0])
        }));
      });
    }
    if (raw.ownedArmor && typeof raw.ownedArmor === 'object') {
      ['iron', 'copper', 'gold', 'diamond'].forEach(mat => {
        if (raw.ownedArmor[mat]) {
          fresh.ownedArmor[mat] = {
            helmet: !!raw.ownedArmor[mat].helmet,
            legs:   !!raw.ownedArmor[mat].legs
          };
        }
      });
    }
    if (raw.equippedArmor && typeof raw.equippedArmor === 'object') {
      const valid = ['iron', 'copper', 'gold', 'diamond'];
      fresh.equippedArmor = {
        helmet: valid.includes(raw.equippedArmor.helmet) ? raw.equippedArmor.helmet : null,
        legs:   valid.includes(raw.equippedArmor.legs)   ? raw.equippedArmor.legs   : null
      };
    }
    if (raw.models && typeof raw.models === 'object') {
      ['monsterTruck', 'sportsCar', 'f1Car'].forEach(m => {
        if (raw.models[m]) {
          fresh.models[m] = {
            chassis: !!raw.models[m].chassis,
            shell:   !!raw.models[m].shell,
            battery: !!raw.models[m].battery
          };
        }
      });
    }
    fresh.updatedAt = raw.updatedAt || Date.now();
    return fresh;
  }

  function loadAllSlots() {
    try {
      const text = window.localStorage.getItem(STORAGE_KEY);
      if (!text) return memorySlots.map(normalizeSlot);
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) return [null, null, null];
      const out = [];
      for (let i = 0; i < SLOT_COUNT; i++) {
        out.push(normalizeSlot(parsed[i]));
      }
      memorySlots = out;
      return out;
    } catch (_) {
      return memorySlots.map(normalizeSlot);
    }
  }

  function persistAllSlots(slots) {
    memorySlots = slots.map(normalizeSlot);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memorySlots));
      return true;
    } catch (_) {
      return false;
    }
  }

  function createSlot(slotIndex, customName) {
    const slots = loadAllSlots();
    const defaultName = `Slot ${slotIndex + 1}`;
    const data = createFreshSaveData((customName || '').trim() || defaultName);
    slots[slotIndex] = data;
    persistAllSlots(slots);
    return data;
  }

  function saveFromState(slotIndex, state) {
    if (slotIndex === null || slotIndex === undefined || slotIndex < 0 || slotIndex >= SLOT_COUNT) return false;
    const slots = loadAllSlots();
    const existing = slots[slotIndex] || createFreshSaveData(`Slot ${slotIndex + 1}`);
    const data = {
      name: state.activeSlotName || existing.name,
      lives: state.lives,
      currentUnfinishedLevel: state.currentUnfinishedLevel,
      purse: { ...state.purse },
      ownedMaps: [...state.ownedMaps],
      ownedPencils: { ...state.ownedPencils },
      mapDrawings: state.mapDrawings.map(list => list.map(st => ({
        color: st.color,
        points: st.points.map(pt => [pt[0], pt[1]])
      }))),
      ownedArmor: {
        iron:    { ...state.ownedArmor.iron },
        copper:  { ...state.ownedArmor.copper },
        gold:    { ...state.ownedArmor.gold },
        diamond: { ...state.ownedArmor.diamond }
      },
      equippedArmor: { ...state.equippedArmor },
      models: {
        monsterTruck: { ...state.models.monsterTruck },
        sportsCar:    { ...state.models.sportsCar },
        f1Car:        { ...state.models.f1Car }
      },
      updatedAt: Date.now()
    };
    slots[slotIndex] = data;
    return persistAllSlots(slots);
  }

  function renameSlot(slotIndex, newName) {
    const slots = loadAllSlots();
    if (!slots[slotIndex]) return null;
    const trimmed = (newName || '').trim().slice(0, 18);
    if (!trimmed) return slots[slotIndex];
    slots[slotIndex].name = trimmed;
    slots[slotIndex].updatedAt = Date.now();
    persistAllSlots(slots);
    return slots[slotIndex];
  }

  function deleteSlot(slotIndex) {
    const slots = loadAllSlots();
    slots[slotIndex] = null;
    persistAllSlots(slots);
  }

  function countBuiltModels(models) {
    if (!models) return 0;
    return ['monsterTruck', 'sportsCar', 'f1Car'].filter(k => {
      const m = models[k];
      return m && m.chassis && m.shell && m.battery;
    }).length;
  }

  function summarizeSlot(slot) {
    if (!slot) return null;
    const totalMoney = window.RedPlayShops.getTotalValue(slot.purse);
    const totalLevels = getLevelCount();
    const mapCount = slot.ownedMaps.filter(Boolean).length;
    const pencilCount = ['yellow', 'black', 'red'].filter(k => slot.ownedPencils && slot.ownedPencils[k]).length;
    const armorSets = ['iron', 'copper', 'gold', 'diamond'].filter(k =>
      slot.ownedArmor && slot.ownedArmor[k] && slot.ownedArmor[k].helmet && slot.ownedArmor[k].legs
    ).length;
    const builtModels = countBuiltModels(slot.models);
    const bp = window.RedPlayLevels && window.RedPlayLevels.LEVEL_BLUEPRINTS[slot.currentUnfinishedLevel];
    const levelLabel = bp ? `W${bp.worldNum}-L${bp.levelNum}` : `Level ${slot.currentUnfinishedLevel + 1}`;
    return {
      levelLabel,
      moneyLabel: `$${totalMoney.toLocaleString()}`,
      livesLabel: `${slot.lives} Lives`,
      mapsLabel: `${mapCount}/${totalLevels} Maps`,
      pencilsLabel: `${pencilCount}/3 Pencils`,
      armorLabel: `${armorSets}/4 Armor`,
      modelsLabel: `${builtModels}/3 Models`
    };
  }

  return {
    SLOT_COUNT,
    loadAllSlots,
    createSlot,
    saveFromState,
    renameSlot,
    deleteSlot,
    summarizeSlot
  };
})();
