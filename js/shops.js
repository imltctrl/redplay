// Red Play — Coin Purse, Making Change Economy, Map Shop (Shop 1) & Model Shop (Shop 2)

window.RedPlayShops = (() => {
  const DENOMS = [
    { key: 'white', label: 'White Coin', value: 50000, color: '#f8fafc', border: '#60a5fa', textDark: true },
    { key: 'gold',  label: 'Gold Coin',  value: 1000,  color: '#f5b81d', border: '#b45309', textDark: true },
    { key: 'green', label: 'Green Coin', value: 500,   color: '#22c549', border: '#15803d', textDark: false },
    { key: 'red',   label: 'Red Coin',   value: 100,   color: '#e83333', border: '#991b1b', textDark: false },
    { key: 'black', label: 'Black Coin', value: 1,     color: '#2c3440', border: '#64748b', textDark: false }
  ];

  const MODELS_CATALOG = [
    { id: 'monsterTruck', name: 'Monster Truck', desc: 'Giant chunky tires & rugged red cab!' },
    { id: 'sportsCar',    name: 'Sports Car',    desc: 'Fast blue racer with a crisp stripe!' },
    { id: 'f1Car',        name: 'Formula 1 Car', desc: 'Sleek golden open-wheel speedster!' }
  ];

  const MODEL_PARTS = [
    { id: 'chassis', name: 'Chassis', cost: 100 },
    { id: 'shell',   name: 'Shell',   cost: 100 },
    { id: 'battery', name: 'Battery', cost: 100 }
  ];

  const PENCILS_CATALOG = [
    { id: 'yellow', name: 'Yellow Pencil', color: '#facc15', stroke: '#eab308', desc: 'Bright yellow — great for highlighting paths & coins!', cost: 100 },
    { id: 'black',  name: 'Black Pencil',  color: '#1e293b', stroke: '#0f172a', desc: 'Bold black — sharp for notes, arrows & X marks!',       cost: 100 },
    { id: 'red',    name: 'Red Pencil',    color: '#ef4444', stroke: '#dc2626', desc: 'Bright red — mark trapdoors, spikes & danger zones!',    cost: 100 }
  ];

  const ARMOR_CATALOG = [
    {
      id: 'iron',
      name: 'Iron Armor',
      color: '#cbd5e1',
      highlight: '#f1f5f9',
      shade: '#64748b',
      abilityTitle: 'Coin Magnet',
      abilityDesc: 'Automatically collects coins around you!',
      partCost: 100 // 1 Red Coin per piece
    },
    {
      id: 'copper',
      name: 'Copper Armor',
      color: '#d97736',
      highlight: '#f5a96b',
      shade: '#92400e',
      abilityTitle: 'Speed Boost',
      abilityDesc: 'Makes you run much faster!',
      partCost: 200 // 2 Red Coins per piece
    },
    {
      id: 'gold',
      name: 'Gold Armor',
      color: '#facc15',
      highlight: '#fef08a',
      shade: '#a16207',
      abilityTitle: 'Level Bonus',
      abilityDesc: 'Grants +1 Red Coin ($100) when you complete a level!',
      partCost: 500 // 1 Green Coin / 5 Red Coins per piece
    },
    {
      id: 'diamond',
      name: 'Diamond Armor',
      color: '#22d3ee',
      highlight: '#a5f3fc',
      shade: '#0e7490',
      abilityTitle: 'Super Jump',
      abilityDesc: 'Lets you jump much higher to reach sky coins!',
      partCost: 1000 // 1 Gold Coin / 2 Green / 10 Red per piece
    }
  ];

  const ARMOR_PIECES = [
    { id: 'helmet', name: 'Helmet' },
    { id: 'legs',   name: 'Leg Armor' }
  ];

  function createEmptyPurse() {
    return { black: 0, red: 0, green: 0, gold: 0, white: 0 };
  }

  function getTotalValue(purse) {
    return DENOMS.reduce((sum, d) => sum + (purse[d.key] || 0) * d.value, 0);
  }

  // Convert a dollar amount of change back into exact coins (largest coins first)
  function makeChangeCoins(changeAmount) {
    const change = createEmptyPurse();
    let rem = changeAmount;
    for (const d of DENOMS) {
      if (rem >= d.value) {
        const count = Math.floor(rem / d.value);
        change[d.key] = count;
        rem -= count * d.value;
      }
    }
    return change;
  }

  function formatCoinBundle(bundle) {
    const parts = [];
    for (const d of DENOMS) {
      if (bundle[d.key] > 0) {
        parts.push(`${bundle[d.key]} ${d.label}${bundle[d.key] > 1 ? 's' : ''}`);
      }
    }
    return parts.length ? parts.join(' + ') : '$0 (exact change)';
  }

  // Build list of valid ways the player can pay for any cost and receive exact coins back as change!
  function getPaymentOptions(purse, cost = 100) {
    const options = [];
    const seen = new Set();

    function addOption(id, payBundle) {
      if (seen.has(id)) return;
      let paidVal = 0;
      for (const [k, qty] of Object.entries(payBundle)) {
        if ((purse[k] || 0) < qty) return;
        const info = DENOMS.find(x => x.key === k);
        paidVal += info.value * qty;
      }
      if (paidVal < cost) return;
      seen.add(id);
      const changeVal = paidVal - cost;
      const changeCoins = makeChangeCoins(changeVal);
      options.push({
        id,
        payLabel: `${formatCoinBundle(payBundle)} ($${paidVal.toLocaleString()})`,
        payBundle,
        changeValue: changeVal,
        changeCoins,
        changeLabel: changeVal > 0
          ? `Get $${changeVal.toLocaleString()} change: ${formatCoinBundle(changeCoins)}`
          : 'Exact change ($0 back)'
      });
    }

    // 1. Single coin payments >= cost (Red, Green, Gold, White)
    for (const d of ['red', 'green', 'gold', 'white']) {
      const info = DENOMS.find(x => x.key === d);
      if ((purse[d] || 0) >= 1 && info.value >= cost) {
        addOption(`pay_single_${d}`, { [d]: 1 });
      }
    }

    // 2. Multi-coin exact payments using one denomination (e.g., 2 Red Coins for $200, 2 Green Coins for $1000)
    for (const d of ['gold', 'green', 'red', 'black']) {
      const info = DENOMS.find(x => x.key === d);
      if (cost > info.value && cost % info.value === 0) {
        const needed = cost / info.value;
        if ((purse[d] || 0) >= needed) {
          addOption(`pay_exact_${d}_${needed}`, { [d]: needed });
        }
      }
    }

    // 3. Exact 100 Black Coins for $100
    if (cost === 100 && (purse.black || 0) >= 100) {
      addOption('pay_black_100', { black: 100 });
    }

    // 4. Smart mixed-coin fallback if total purse >= cost but no single-denomination option matched
    if (options.length === 0 && getTotalValue(purse) >= cost) {
      const bundle = {};
      let rem = cost;
      // Pick coins from largest <= rem down to smallest, then smallest coin > rem if needed
      for (const d of DENOMS) {
        if (rem <= 0) break;
        const avail = purse[d.key] || 0;
        if (avail > 0 && d.value <= rem) {
          const take = Math.min(avail, Math.floor(rem / d.value));
          if (take > 0) {
            bundle[d.key] = take;
            rem -= take * d.value;
          }
        }
      }
      if (rem > 0) {
        // Use smallest available remaining coin to cover the remainder and receive change!
        const ascending = [...DENOMS].reverse();
        for (const d of ascending) {
          const used = bundle[d.key] || 0;
          if ((purse[d.key] || 0) > used) {
            bundle[d.key] = used + 1;
            rem -= d.value;
            if (rem <= 0) break;
          }
        }
      }
      addOption('pay_mixed', bundle);
    }

    return options;
  }

  function applyPayment(purse, option) {
    // Verify affordability
    for (const [k, qty] of Object.entries(option.payBundle)) {
      if ((purse[k] || 0) < qty) return false;
    }
    // Subtract paid coins
    for (const [k, qty] of Object.entries(option.payBundle)) {
      purse[k] -= qty;
    }
    // Add exact change coins back!
    for (const [k, qty] of Object.entries(option.changeCoins)) {
      purse[k] = (purse[k] || 0) + qty;
    }
    return true;
  }

  // Render a crisp Style 3B level map preview onto a <canvas> showing all 3 areas + any user pencil drawings!
  function renderLevelMapPreview(canvas, levelIndex, strokes = []) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const bp = window.RedPlayLevels.LEVEL_BLUEPRINTS[levelIndex];
    if (!bp) return;

    const isMine = bp.theme === 'mine';
    ctx.fillStyle = isMine ? '#172033' : '#e8f7ff';
    ctx.fillRect(0, 0, W, H);

    const rowH = Math.floor((H - 20) / 3);
    bp.areas.forEach((area, i) => {
      const topY = 10 + i * rowH;
      const boxH = rowH - 10;
      const padX = 14;
      const boxW = W - padX * 2;
      const scaleX = boxW / area.width;
      const scaleY = (boxH - 22) / 540;

      // Area sky / cavern card
      ctx.fillStyle = isMine ? '#26354d' : '#c5ecff';
      ctx.fillRect(padX, topY, boxW, boxH);
      ctx.strokeStyle = isMine ? '#67e8f9' : '#222b38';
      ctx.lineWidth = 2;
      ctx.strokeRect(padX, topY, boxW, boxH);

      // Area label
      ctx.fillStyle = isMine ? '#e2e8f0' : '#1e293b';
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText(`Area ${area.areaNum}`, padX + 6, topY + 13);

      const gY = topY + 18 + 472 * scaleY;

      // Ground
      ctx.fillStyle = isMine ? '#526075' : '#5cc734';
      ctx.fillRect(padX + 1, gY, boxW - 2, Math.max(4, topY + boxH - gY - 1));

      // Platforms (color-coded by platform type!)
      const platCols = {
        grass: '#5cc734',
        stone: '#94a3b8',
        wood: '#b57642',
        moving: '#3997d9',
        crumble: '#d96b43',
        bounce: '#ef3b3b'
      };
      area.platforms.forEach(p => {
        ctx.fillStyle = platCols[p.style] || '#744c30';
        ctx.fillRect(padX + p.x * scaleX, topY + 18 + p.y * scaleY, Math.max(6, p.w * scaleX), 4);
      });

      // Trapdoors (brown dashes on floor)
      ctx.fillStyle = '#a86b38';
      area.trapdoors.forEach(t => {
        ctx.fillRect(padX + t.x * scaleX, gY - 1, Math.max(6, t.w * scaleX), 4);
      });

      // Spikes (grey triangles)
      ctx.fillStyle = '#475569';
      area.spikes.forEach(s => {
        ctx.fillRect(padX + s.x * scaleX, gY - 4, Math.max(5, s.w * scaleX), 4);
      });

      // Worms (peach dots) & Ants (dark red larger dots)
      ctx.fillStyle = '#d97757';
      (area.worms || []).forEach(w => {
        ctx.fillRect(padX + w.x * scaleX, gY - 6, 8, 5);
      });
      ctx.fillStyle = '#b91c1c';
      (area.ants || []).forEach(a => {
        ctx.fillRect(padX + a.x * scaleX, gY - 8, 10, 7);
      });

      // Coins (colored dots)
      const cCols = { black: '#1e293b', red: '#ef4444', green: '#22c55e', gold: '#eab308', white: '#ffffff' };
      area.coins.forEach(c => {
        ctx.fillStyle = cCols[c.type] || '#eab308';
        ctx.beginPath();
        ctx.arc(padX + c.x * scaleX, topY + 18 + c.y * scaleY, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Key (bright yellow square)
      if (area.key) {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(padX + area.key.x * scaleX - 4, topY + 18 + area.key.y * scaleY - 4, 8, 8);
        ctx.strokeRect(padX + area.key.x * scaleX - 4, topY + 18 + area.key.y * scaleY - 4, 8, 8);
      }

      // Door or Pipe
      if (area.door) {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(padX + area.door.x * scaleX, gY - 14, 9, 14);
      }
      if (area.pipe) {
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(padX + area.pipe.x * scaleX, gY - 13, 12, 13);
      }
    });

    // Draw player's saved pencil strokes cleanly on top of the level map!
    if (Array.isArray(strokes) && strokes.length) {
      const colorLookup = {};
      PENCILS_CATALOG.forEach(p => { colorLookup[p.id] = p.stroke; });
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.5;
      strokes.forEach(st => {
        if (!st || !Array.isArray(st.points) || !st.points.length) return;
        ctx.strokeStyle = colorLookup[st.color] || '#1e293b';
        ctx.fillStyle = ctx.strokeStyle;
        if (st.points.length === 1) {
          ctx.beginPath();
          ctx.arc(st.points[0][0], st.points[0][1], 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(st.points[0][0], st.points[0][1]);
          for (let k = 1; k < st.points.length; k++) {
            ctx.lineTo(st.points[k][0], st.points[k][1]);
          }
          ctx.stroke();
        }
      });
      ctx.restore();
    }
  }

  return {
    DENOMS,
    MODELS_CATALOG,
    MODEL_PARTS,
    PENCILS_CATALOG,
    ARMOR_CATALOG,
    ARMOR_PIECES,
    createEmptyPurse,
    getTotalValue,
    makeChangeCoins,
    formatCoinBundle,
    getPaymentOptions,
    applyPayment,
    renderLevelMapPreview
  };
})();
