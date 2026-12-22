// Red Play — Style 3B (2.5D Blocky Craft / Minecraft-Meets-Vector) Renderer
// Draws crisp 2.5D beveled blocks, park scenery, blocky hero, worms, coins, Home Base & fireworks

window.RedPlayRenderer = (() => {
  const OUTLINE = '#222b38';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Crisp Style 3B 2.5D cube/block with top bevel & right shade
  function drawBlock25D(ctx, x, y, w, h, frontColor, topColor, sideColor, depth = 6) {
    ctx.save();
    // Top 2.5D face
    if (depth > 0 && topColor) {
      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + depth, y - depth);
      ctx.lineTo(x + w + depth, y - depth);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Right 2.5D side face
      ctx.fillStyle = sideColor || frontColor;
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + depth, y - depth);
      ctx.lineTo(x + w + depth, y + h - depth);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Front face
    ctx.fillStyle = frontColor;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  // Grass-topped dirt/stone block matching Style 3B reference
  function drawGrassBlock(ctx, x, y, w, h, stoneStyle = false, depth = 7) {
    ctx.save();
    const grassH = Math.min(14, Math.max(10, Math.floor(h * 0.32)));

    // 2.5D top grass plane
    ctx.fillStyle = '#7fe047';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + depth, y - depth);
    ctx.lineTo(x + w + depth, y - depth);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2.5D right side
    ctx.fillStyle = stoneStyle ? '#606d7a' : '#6c4932';
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w + depth, y - depth);
    ctx.lineTo(x + w + depth, y + h - depth);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front dirt or stone body
    ctx.fillStyle = stoneStyle ? '#8896a4' : '#8d5f3e';
    ctx.fillRect(x, y, w, h);

    // Subtle darker bottom band for blocky texture
    ctx.fillStyle = stoneStyle ? '#6f7e8d' : '#744c30';
    ctx.fillRect(x + 2, y + h - Math.floor(h * 0.3), w - 4, Math.floor(h * 0.3) - 2);

    // Subtle stone/dirt accent bricks
    ctx.fillStyle = stoneStyle ? '#a3b1be' : '#a4724e';
    const tileW = 48;
    for (let tx = x + 6; tx < x + w - 12; tx += tileW) {
      ctx.fillRect(tx, y + grassH + 6, 12, 6);
      if (h > 36) {
        ctx.fillRect(tx + 18, y + grassH + 16, 10, 6);
      }
    }

    // Bright green overhanging grass cap with blocky notches
    ctx.fillStyle = '#5cc734';
    ctx.fillRect(x, y, w, grassH);
    for (let gx = x + 6; gx < x + w - 8; gx += 16) {
      ctx.fillRect(gx, y + grassH, 8, 5);
    }
    // Top highlight strip
    ctx.fillStyle = '#8ef056';
    ctx.fillRect(x + 2, y + 2, w - 4, 4);

    // Block divider vertical seams every 48px
    ctx.strokeStyle = 'rgba(34, 43, 56, 0.35)';
    ctx.lineWidth = 2;
    for (let sx = x + 48; sx < x + w - 4; sx += 48) {
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx, y + h);
      ctx.stroke();
    }

    // Crisp outer border
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  // Varied Style 3B Platform Renderer (grass, wood, moving, crumble, bounce)
  function drawPlatform(ctx, plat, time) {
    if (plat.crumbleState === 'gone') return;
    ctx.save();

    // Subtle shake while crumbling!
    let ox = 0, oy = 0;
    if (plat.crumbleState === 'shaking') {
      ox = (Math.random() - 0.5) * 4;
      oy = (Math.random() - 0.5) * 2;
    }

    // Draw faint dotted guide rail behind moving platforms so players see where they travel
    if (plat.move) {
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 43, 56, 0.32)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      if (plat.move.axis === 'x') {
        const cy = plat.baseY + plat.h / 2;
        ctx.moveTo(plat.baseX - plat.move.range + plat.w / 2, cy);
        ctx.lineTo(plat.baseX + plat.move.range + plat.w / 2, cy);
      } else {
        const cx = plat.baseX + plat.w / 2;
        ctx.moveTo(cx, plat.baseY - plat.move.range + plat.h / 2);
        ctx.lineTo(cx, plat.baseY + plat.move.range + plat.h / 2);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    const x = plat.x + ox;
    const y = plat.y + oy;
    const { w, h } = plat;
    const kind = plat.style || 'grass';

    if (kind === 'wood') {
      // Warm blocky park timber bridge / pergola deck
      drawBlock25D(ctx, x, y, w, h, '#b57642', '#d99a62', '#875329', 6);
      // Plank dividers & iron nail bolts
      ctx.strokeStyle = '#6e4220';
      ctx.lineWidth = 2;
      for (let px = x + 32; px < x + w - 8; px += 32) {
        ctx.beginPath();
        ctx.moveTo(px, y);
        ctx.lineTo(px, y + h);
        ctx.stroke();
      }
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 5, y + 6, 4, 4);
      ctx.fillRect(x + w - 9, y + 6, 4, 4);
    } else if (kind === 'stone') {
      // Sturdy underground diamond-mine stone platform!
      drawBlock25D(ctx, x, y, w, h, '#6e7b8b', '#93a2b5', '#4e5966', 6);
      // Stone brick seams & tiny sparkling diamond fleck
      ctx.strokeStyle = 'rgba(34, 43, 56, 0.45)';
      ctx.lineWidth = 2;
      for (let sx = x + 36; sx < x + w - 6; sx += 36) {
        ctx.beginPath();
        ctx.moveTo(sx, y);
        ctx.lineTo(sx, y + h);
        ctx.stroke();
      }
      ctx.fillStyle = '#9aa8b8';
      ctx.fillRect(x + 8, y + 6, 10, 5);
      if (w >= 76) {
        ctx.fillStyle = '#5eead4';
        ctx.fillRect(x + w - 22, y + 9, 5, 5);
      }
    } else if (kind === 'moving') {
      // Moving platform: stone or wood in World 2 mine, or cyan-steel glider in Sunny Park!
      if (plat.material === 'wood') {
        drawBlock25D(ctx, x, y, w, h, '#b57642', '#d99a62', '#875329', 6);
        ctx.fillStyle = '#ffe45e';
      } else if (plat.material === 'stone') {
        drawBlock25D(ctx, x, y, w, h, '#5b6a7d', '#8496ab', '#404c5c', 6);
        ctx.fillStyle = '#67e8f9';
      } else {
        drawBlock25D(ctx, x, y, w, h, '#3997d9', '#70c5ff', '#256ea6', 6);
        ctx.fillStyle = '#d9f2ff';
        ctx.fillRect(x + 6, y + 4, w - 12, 4);
        ctx.fillStyle = '#ffffff';
      }
      // Little directional arrows on face
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      const arrow = plat.move && plat.move.axis === 'y' ? '▲ ▼' : '◄ ►';
      ctx.fillText(arrow, x + w / 2, y + h - 6);
    } else if (kind === 'crumble') {
      // Cracked rustic planks (turns reddish-orange while shaking!)
      const front = plat.crumbleState === 'shaking' ? '#d96b43' : '#9c6e4b';
      const top   = plat.crumbleState === 'shaking' ? '#f5986e' : '#bf8f67';
      drawBlock25D(ctx, x, y, w, h, front, top, '#6e4a30', 5);
      // Jagged crack lines so players recognize crumbling planks right away
      ctx.strokeStyle = '#3b2414';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.32, y);
      ctx.lineTo(x + w * 0.38, y + h * 0.55);
      ctx.lineTo(x + w * 0.30, y + h);
      ctx.moveTo(x + w * 0.68, y);
      ctx.lineTo(x + w * 0.63, y + h * 0.5);
      ctx.lineTo(x + w * 0.72, y + h);
      ctx.stroke();
    } else if (kind === 'bounce') {
      // Sturdy stone base + bright bouncy red-and-silver spring pad on top!
      drawBlock25D(ctx, x, y + 6, w, h - 6, '#7a8896', '#9aa8b5', '#5a6673', 6);
      const springBounce = plat.bounceAnim > 0 ? Math.sin(plat.bounceAnim * Math.PI) * 7 : 0;
      // Silver coil legs
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.fillRect(x + 12, y - springBounce, 8, 8 + springBounce);
      ctx.strokeRect(x + 12, y - springBounce, 8, 8 + springBounce);
      ctx.fillRect(x + w - 20, y - springBounce, 8, 8 + springBounce);
      ctx.strokeRect(x + w - 20, y - springBounce, 8, 8 + springBounce);
      // Red bouncy top pad with yellow upward chevron
      drawBlock25D(ctx, x + 4, y - 6 - springBounce, w - 8, 9, '#ef3b3b', '#ff6e6e', '#b82222', 4);
      ctx.fillStyle = '#ffe45e';
      ctx.fillRect(x + w / 2 - 8, y - 4 - springBounce, 16, 4);
    } else {
      // Classic Style 3B grassy stone platform
      drawGrassBlock(ctx, x, y, w, h, true, 7);
    }

    ctx.restore();
  }

  // World 2 ("Gaming Hard"): Solid 2.5D Underground Stone Floor with occasional sparkling diamond flecks!
  function drawMineFloor(ctx, x, y, w, h, depth = 7) {
    ctx.save();
    // 2.5D top stone rim
    ctx.fillStyle = '#7c8b9e';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + depth, y - depth);
    ctx.lineTo(x + w + depth, y - depth);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Front deep mine slate body
    ctx.fillStyle = '#4c5766';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3b4452';
    ctx.fillRect(x, y + 18, w, h - 18);

    // Blocky stone courses & subtle diamond ore specks
    ctx.strokeStyle = 'rgba(20, 26, 36, 0.55)';
    ctx.lineWidth = 2;
    for (let sx = x + 48; sx < x + w; sx += 48) {
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx, y + h);
      ctx.stroke();
    }
    for (let dx = x + 14; dx < x + w - 16; dx += 96) {
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(dx, y + 24, 7, 7);
      ctx.fillStyle = '#cffafe';
      ctx.fillRect(dx + 1, y + 25, 3, 3);
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  // World 2 ("Gaming Hard"): Underground Diamond Mine Cavern Background!
  function drawMineBackground(ctx, W, H, camX, time, levelNum = 1) {
    // Deep cavern gradient (slightly richer purple/indigo depth as you go deeper from L1 -> L3!)
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (levelNum === 1) {
      grad.addColorStop(0, '#182235');
      grad.addColorStop(0.55, '#25344f');
      grad.addColorStop(1, '#1c2638');
    } else if (levelNum === 2) {
      grad.addColorStop(0, '#151d33');
      grad.addColorStop(0.55, '#242e52');
      grad.addColorStop(1, '#1a2038');
    } else {
      grad.addColorStop(0, '#12182b');
      grad.addColorStop(0.55, '#1e2c4a');
      grad.addColorStop(1, '#142033');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Far cave rock silhouettes + glowing blocky diamond ore veins (slow parallax!)
    const wallOff = (camX * 0.22) % 320;
    for (let i = -1; i <= 4; i++) {
      const bx = i * 320 - wallOff;
      // Blocky cave wall ribs
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(bx + 10, 0, 110, H);
      ctx.fillRect(bx + 170, 0, 90, H);

      // Blocky cavern ceiling stalactites
      ctx.fillStyle = '#2d3b52';
      ctx.fillRect(bx + 20, 0, 56, 36);
      ctx.fillRect(bx + 32, 36, 32, 22);
      ctx.fillRect(bx + 190, 0, 68, 44);
      ctx.fillRect(bx + 206, 44, 34, 24);

      // Sparkling blocky Diamond Ore embedded in the cave wall!
      const ores = [
        { ox: 48, oy: 120 }, { ox: 204, oy: 175 },
        { ox: 128, oy: 280 }, { ox: 268, oy: 335 }
      ];
      ores.forEach((o, oi) => {
        const x = bx + o.ox;
        const y = o.oy;
        const pulse = 0.72 + Math.sin(time * 3.5 + i + oi) * 0.28;
        ctx.fillStyle = `rgba(56, 224, 245, ${0.18 * pulse})`;
        ctx.fillRect(x - 6, y - 6, 38, 38);
        ctx.fillStyle = '#3b4a61';
        ctx.fillRect(x, y, 26, 26);
        ctx.strokeStyle = '#182233';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 26, 26);
        // Glowing cyan diamond chunks inside stone block
        ctx.fillStyle = '#38e8ff';
        ctx.fillRect(x + 4, y + 5, 7, 7);
        ctx.fillRect(x + 14, y + 13, 8, 7);
        ctx.fillRect(x + 6, y + 16, 5, 5);
        ctx.fillStyle = '#e0faff';
        ctx.fillRect(x + 5, y + 6, 3, 3);
        ctx.fillRect(x + 16, y + 14, 3, 3);
      });
    }

    // Mid-parallax wooden mine-shaft support arches & glowing lanterns
    const shaftOff = (camX * 0.45) % 420;
    for (let i = -1; i <= 3; i++) {
      const sx = i * 420 - shaftOff;
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(sx + 60, 44, 18, H - 100);
      ctx.fillRect(sx + 250, 44, 18, H - 100);
      ctx.fillRect(sx + 50, 44, 228, 18);
      // Warm hanging lantern in center of arch
      const lx = sx + 164;
      const ly = 62;
      ctx.fillStyle = 'rgba(255, 220, 120, 0.20)';
      ctx.beginPath();
      ctx.arc(lx, ly + 22, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 2, ly, 4, 12);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(lx - 7, ly + 12, 14, 16);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.strokeRect(lx - 7, ly + 12, 14, 16);
    }
  }

  // World 2 Scenery: Sparkling Blocky Diamond Cluster on the mine floor
  function drawDiamondCluster(ctx, x, groundY, time) {
    ctx.save();
    ctx.translate(x, groundY);
    const glow = 0.26 + Math.sin(time * 4 + x * 0.05) * 0.12;
    ctx.fillStyle = `rgba(56, 232, 255, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, -18, 28, 0, Math.PI * 2);
    ctx.fill();

    drawBlock25D(ctx, -18, -22, 14, 22, '#22d3ee', '#a5f3fc', '#0891b2', 4);
    drawBlock25D(ctx, -4, -34, 16, 34, '#38e8ff', '#cffafe', '#0ea5e9', 5);
    drawBlock25D(ctx, 10, -18, 12, 18, '#22d3ee', '#a5f3fc', '#0891b2', 4);
    ctx.restore();
  }

  // World 2 Gag Sign: Wooden sign saying "GOLD ↓" pointing downward at NOTHING! 😂
  function drawGoldSign(ctx, x, groundY) {
    ctx.save();
    ctx.translate(x, groundY);
    // Wooden post
    ctx.fillStyle = '#7c4d2b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(-4, -54, 8, 54);
    ctx.strokeRect(-4, -54, 8, 54);
    // Wooden sign board
    drawBlock25D(ctx, -38, -94, 76, 44, '#c4864b', '#e3a668', '#945f2f', 5);
    // Crisp "GOLD" text + bold downward arrow
    ctx.fillStyle = '#fff59d';
    ctx.strokeStyle = '#222b38';
    ctx.lineWidth = 3;
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('GOLD', 0, -73);
    ctx.fillText('GOLD', 0, -73);
    // Big downward arrow pointing straight at solid rock floor!
    ctx.fillStyle = '#ffd538';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.strokeText('↓', 0, -56);
    ctx.fillText('↓', 0, -56);
    ctx.restore();
  }

  // Sunny modern park sky, drifting blocky clouds, city skyline & park hill
  function drawParkBackground(ctx, W, H, camX, time, levelNum = 1) {
    // Sky gradient (subtle mood shift across levels while staying sunny!)
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (levelNum === 1) {
      grad.addColorStop(0, '#3daeff');
      grad.addColorStop(0.65, '#9be0ff');
      grad.addColorStop(1, '#dcf5ff');
    } else if (levelNum === 2) {
      grad.addColorStop(0, '#2e9ef7');
      grad.addColorStop(0.65, '#92d9ff');
      grad.addColorStop(1, '#e6f6ff');
    } else {
      grad.addColorStop(0, '#3489e6');
      grad.addColorStop(0.55, '#8acdff');
      grad.addColorStop(1, '#ffecc9');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Blocky sun in top-right sky
    const sunX = W - 125;
    const sunY = 74;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 240, 140, 0.32)';
    ctx.fillRect(sunX - 10, sunY - 10, 56, 56);
    drawBlock25D(ctx, sunX, sunY, 36, 36, '#ffe45e', '#fff6a8', '#f5c23b', 5);
    ctx.restore();

    // Blocky 2.5D clouds (slow parallax)
    const cloudOffset = ((camX * 0.12) + time * 10) % (W + 320);
    const clouds = [
      { x: 110, y: 76, s: 1.0 },
      { x: 430, y: 58, s: 1.2 },
      { x: 760, y: 92, s: 0.9 },
      { x: 1060, y: 66, s: 1.05 }
    ];
    clouds.forEach(c => {
      let cx = c.x - cloudOffset;
      while (cx < -160) cx += W + 320;
      drawBlockyCloud(ctx, cx, c.y, c.s);
    });

    // Distant modern city skyline silhouette (gentle parallax)
    const skylineOffset = (camX * 0.22) % 640;
    const buildings = [
      { x: 10, w: 58, h: 165 }, { x: 76, w: 44, h: 120 }, { x: 130, w: 68, h: 205 },
      { x: 208, w: 50, h: 140 }, { x: 268, w: 74, h: 185 }, { x: 352, w: 46, h: 115 },
      { x: 408, w: 64, h: 220 }, { x: 482, w: 52, h: 150 }, { x: 544, w: 80, h: 175 }
    ];
    for (let repeat = -1; repeat <= 2; repeat++) {
      buildings.forEach(b => {
        const bx = b.x + repeat * 640 - skylineOffset;
        if (bx + b.w < -20 || bx > W + 20) return;
        const by = H - 108 - b.h;
        ctx.fillStyle = 'rgba(120, 182, 232, 0.55)';
        ctx.fillRect(bx, by, b.w, b.h + 40);
        // Subtle 2.5D city edge
        ctx.fillStyle = 'rgba(94, 158, 214, 0.45)';
        ctx.fillRect(bx + b.w - 8, by, 8, b.h + 40);
        // Tiny blocky windows
        ctx.fillStyle = 'rgba(220, 244, 255, 0.45)';
        for (let wy = by + 14; wy < H - 125; wy += 20) {
          for (let wx = bx + 10; wx < bx + b.w - 16; wx += 16) {
            ctx.fillRect(wx, wy, 8, 10);
          }
        }
      });
    }

    // Background blocky park grass meadow
    ctx.fillStyle = '#6ad43e';
    ctx.fillRect(0, H - 134, W, 65);
    ctx.fillStyle = '#82e655';
    ctx.fillRect(0, H - 134, W, 8);

    // Distant blocky park bushes (mid-parallax)
    const bushOff = (camX * 0.45) % 420;
    for (let i = -1; i <= 4; i++) {
      const bx = i * 420 - bushOff;
      ctx.fillStyle = '#4cb52d';
      ctx.fillRect(bx + 30, H - 154, 48, 26);
      ctx.fillRect(bx + 62, H - 166, 36, 38);
      ctx.fillRect(bx + 230, H - 150, 56, 22);
    }
  }

  function drawBlockyCloud(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Soft underside shadow
    ctx.fillStyle = '#d3eefc';
    ctx.fillRect(0, 18, 96, 10);
    // Crisp blocky white cloud blocks
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 8, 96, 14);
    ctx.fillRect(18, -8, 54, 18);
    ctx.fillRect(34, -18, 26, 12);
    ctx.restore();
  }

  // Blocky stacked-cube park tree (Style 3B!)
  function drawParkTree(ctx, x, groundY, scale = 1) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);
    // Trunk
    drawBlock25D(ctx, -14, -78, 28, 78, '#8a5b3c', '#a36f4c', '#6c442a', 5);
    // Stacked blocky foliage cubes
    drawBlock25D(ctx, -46, -130, 92, 54, '#54bd2f', '#7ee64c', '#3d9620', 7);
    drawBlock25D(ctx, -32, -166, 64, 40, '#62cc39', '#8bf25a', '#48a627', 7);
    // Little bright leaf dots
    ctx.fillStyle = '#9cf76d';
    ctx.fillRect(-34, -118, 10, 10);
    ctx.fillRect(14, -104, 10, 10);
    ctx.fillRect(-10, -152, 10, 10);
    ctx.restore();
  }

  // Park lamppost
  function drawLamppost(ctx, x, groundY) {
    ctx.save();
    ctx.translate(x, groundY);
    // Base
    drawBlock25D(ctx, -10, -14, 20, 14, '#6e7c8a', '#8c9ba8', '#525f6b', 4);
    // Pole
    ctx.fillStyle = '#7d8c9b';
    ctx.fillRect(-4, -126, 8, 112);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(-4, -126, 8, 112);
    // Lantern glow
    ctx.fillStyle = 'rgba(255, 245, 165, 0.35)';
    ctx.beginPath();
    ctx.arc(0, -138, 22, 0, Math.PI * 2);
    ctx.fill();
    // Lantern body
    drawBlock25D(ctx, -11, -150, 22, 24, '#fff2a6', '#ffffff', '#e6cf6e', 4);
    // Lantern roof
    drawBlock25D(ctx, -15, -156, 30, 7, '#5a6875', '#768696', '#44505c', 4);
    ctx.restore();
  }

  // Level 2 & Level 3 scenery: Blocky Park Bench
  function drawParkBench(ctx, x, groundY) {
    ctx.save();
    ctx.translate(x, groundY);
    // Metal legs
    ctx.fillStyle = '#5c6a78';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(-38, -22, 7, 22); ctx.strokeRect(-38, -22, 7, 22);
    ctx.fillRect(31, -22, 7, 22); ctx.strokeRect(31, -22, 7, 22);
    // Backrest posts
    ctx.fillRect(-38, -46, 6, 24); ctx.strokeRect(-38, -46, 6, 24);
    ctx.fillRect(32, -46, 6, 24); ctx.strokeRect(32, -46, 6, 24);
    // Wooden backrest planks
    drawBlock25D(ctx, -44, -46, 88, 9, '#b87a46', '#d69760', '#8f5b30', 4);
    drawBlock25D(ctx, -44, -34, 88, 9, '#a96d3c', '#c78852', '#825129', 4);
    // Seat plank
    drawBlock25D(ctx, -46, -22, 92, 9, '#c4844e', '#e0a26c', '#996234', 5);
    ctx.restore();
  }

  // Level 2 & Level 3 scenery: Blocky Picnic Table
  function drawPicnicTable(ctx, x, groundY) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    // Angled blocky A-frame legs
    ctx.fillStyle = '#8d5b34';
    ctx.beginPath();
    ctx.moveTo(-42, 0); ctx.lineTo(-22, -42); ctx.lineTo(-13, -42); ctx.lineTo(-33, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(42, 0); ctx.lineTo(22, -42); ctx.lineTo(13, -42); ctx.lineTo(33, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Left & right benches
    drawBlock25D(ctx, -64, -22, 24, 8, '#b87a46', '#d69760', '#8f5b30', 4);
    drawBlock25D(ctx, 40, -22, 24, 8, '#b87a46', '#d69760', '#8f5b30', 4);
    // Table top
    drawBlock25D(ctx, -50, -44, 100, 11, '#c98850', '#e8a972', '#9c6436', 6);
    ctx.restore();
  }

  // Ground Spikes (Style 3B silver metallic pyramids)
  function drawSpikes(ctx, x, y, width, height = 22) {
    ctx.save();
    const spikeW = 16;
    const count = Math.max(1, Math.floor(width / spikeW));
    const actualW = width / count;
    for (let i = 0; i < count; i++) {
      const sx = x + i * actualW;
      // Left bright metallic face
      ctx.fillStyle = '#dde6ef';
      ctx.beginPath();
      ctx.moveTo(sx, y + height);
      ctx.lineTo(sx + actualW * 0.5, y);
      ctx.lineTo(sx + actualW * 0.5, y + height);
      ctx.closePath();
      ctx.fill();

      // Right shaded metallic face
      ctx.fillStyle = '#8b99a8';
      ctx.beginPath();
      ctx.moveTo(sx + actualW * 0.5, y);
      ctx.lineTo(sx + actualW, y + height);
      ctx.lineTo(sx + actualW * 0.5, y + height);
      ctx.closePath();
      ctx.fill();

      // Crisp outline
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, y + height);
      ctx.lineTo(sx + actualW * 0.5, y);
      ctx.lineTo(sx + actualW, y + height);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Trapdoor: hidden pit + spikes until stepped on! Distinct wooden/iron cover material.
  function drawTrapdoor(ctx, trap, groundY) {
    ctx.save();
    const { x, w, pitDepth, open, openAnim } = trap;

    if (!open && openAnim <= 0.01) {
      // CLOSED: Pit & spikes are completely invisible!
      // Draw solid grass/dirt block underneath seamlessly, with a distinct wooden hatch cover flush on top!
      drawBlock25D(ctx, x, groundY - 2, w, 12, '#a86b38', '#cf8d52', '#7a4b24', 6);
      // Plank seams & iron rivets so observant players can recognize the different material
      ctx.strokeStyle = '#5c3618';
      ctx.lineWidth = 2;
      for (let px = x + 16; px < x + w - 8; px += 16) {
        ctx.beginPath();
        ctx.moveTo(px, groundY - 2);
        ctx.lineTo(px, groundY + 10);
        ctx.stroke();
      }
      // Iron corner brackets
      ctx.fillStyle = '#52606e';
      ctx.fillRect(x + 2, groundY, 7, 7);
      ctx.fillRect(x + w - 9, groundY, 7, 7);
    } else {
      // OPEN: Reveal the sunken stone hole & spikes beneath!
      // Dark pit interior
      ctx.fillStyle = '#29323d';
      ctx.fillRect(x, groundY, w, pitDepth);

      // Stone wall brick lines inside pit
      ctx.fillStyle = '#394452';
      for (let py = groundY + 4; py < groundY + pitDepth - 12; py += 16) {
        ctx.fillRect(x + 3, py, w - 6, 12);
      }
      // Pit border walls
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, groundY, w, pitDepth);

      // Spikes sitting on the pit floor
      drawSpikes(ctx, x + 4, groundY + pitDepth - 18, w - 8, 18);

      // Hinged wooden cover flipped down along the left wall
      const angle = Math.min(1, openAnim) * (Math.PI * 0.48);
      ctx.save();
      ctx.translate(x + 2, groundY + 2);
      ctx.rotate(angle);
      ctx.fillStyle = '#a86b38';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.fillRect(0, 0, Math.min(w * 0.45, 36), 9);
      ctx.strokeRect(0, 0, Math.min(w * 0.45, 36), 9);
      ctx.restore();
    }
    ctx.restore();
  }

  // Coins (Black $1, Red $100, Green $500, Gold $1000, White $50000)
  function drawCoin(ctx, coin, time) {
    const bob = Math.sin(time * 4.5 + coin.x * 0.04) * 4;
    const cx = coin.x;
    const cy = coin.y + bob;
    const palette = {
      black: { fill: '#2c3440', inner: '#4c596b', glow: 'rgba(120, 140, 165, 0.45)', rim: '#90a0b5' },
      red:   { fill: '#e83333', inner: '#ff6b6b', glow: 'rgba(255, 65, 65, 0.50)', rim: '#ff9e9e' },
      green: { fill: '#22c549', inner: '#5df27f', glow: 'rgba(46, 230, 90, 0.50)', rim: '#9dffb4' },
      gold:  { fill: '#f5b81d', inner: '#ffe066', glow: 'rgba(255, 210, 48, 0.60)', rim: '#fff2a8' },
      white: { fill: '#f4f8ff', inner: '#ffffff', glow: 'rgba(255, 255, 255, 0.90)', rim: '#b8ecff' }
    }[coin.type] || { fill: '#f5b81d', inner: '#ffe066', glow: 'rgba(255,210,48,0.5)', rim: '#fff' };

    ctx.save();
    // Outer glow aura
    ctx.fillStyle = palette.glow;
    ctx.beginPath();
    ctx.arc(cx, cy, coin.type === 'white' ? 21 : 16, 0, Math.PI * 2);
    ctx.fill();

    // Blocky rounded-square Style 3B gem/coin
    const w = 22, h = 26;
    roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 5);
    ctx.fillStyle = palette.fill;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    // Inner shiny facet
    roundRect(ctx, cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, 3);
    ctx.fillStyle = palette.inner;
    ctx.fill();

    // Highlight corner
    ctx.fillStyle = palette.rim;
    ctx.fillRect(cx - 5, cy - 8, 4, 5);

    // Extra dazzling rotating starburst for the 1%-chance $50,000 White Coin!
    if (coin.type === 'white') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 2.4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-16, -2, 32, 4);
      ctx.fillRect(-2, -16, 4, 32);
      ctx.restore();
    }
    ctx.restore();
  }

  // Golden Key
  function drawKey(ctx, x, y, time, scale = 1, rotation = 0) {
    const bob = rotation === 0 ? Math.sin(time * 4) * 4 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);

    // Golden glow
    ctx.fillStyle = 'rgba(255, 224, 70, 0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    // Blocky key shaft & teeth
    ctx.fillStyle = '#ffd538';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;

    // Key ring (blocky square with hole)
    ctx.fillRect(-16, -9, 16, 18);
    ctx.strokeRect(-16, -9, 16, 18);
    ctx.fillStyle = '#8ad8ff';
    ctx.fillRect(-11, -4, 6, 8);
    ctx.strokeRect(-11, -4, 6, 8);

    // Shaft
    ctx.fillStyle = '#ffd538';
    ctx.fillRect(0, -3, 18, 7);
    ctx.strokeRect(0, -3, 18, 7);

    // Teeth
    ctx.fillRect(7, 4, 4, 6); ctx.strokeRect(7, 4, 4, 6);
    ctx.fillRect(13, 4, 4, 8); ctx.strokeRect(13, 4, 4, 8);

    // Shine
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(-13, -7, 10, 3);
    ctx.restore();
  }

  // Area Door (with unlock animation!)
  function drawDoor(ctx, door, hasKey, playerNear, time, doorAnim = null) {
    ctx.save();
    const { x, y, w, h } = door;

    // Outer stone archway frame
    drawBlock25D(ctx, x - 8, y - 10, w + 16, h + 10, '#788694', '#98a7b5', '#5a6673', 7);

    // Inside doorway portal (sky/bright glow when opening!)
    ctx.fillStyle = doorAnim ? '#fff6bd' : '#253140';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 2);

    // Wooden door panel (shrinks horizontally as it swings open during doorAnim)
    let openProgress = 0;
    if (doorAnim && doorAnim.t > 0.55) {
      openProgress = Math.min(1, (doorAnim.t - 0.55) / 0.45);
    }
    const doorW = Math.max(4, (w - 4) * (1 - openProgress * 0.85));
    ctx.fillStyle = '#9e6233';
    ctx.fillRect(x + 2, y + 2, doorW, h - 2);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x + 2, y + 2, doorW, h - 2);

    // Wood panels & keyhole
    if (doorW > 18) {
      ctx.fillStyle = '#824d24';
      ctx.fillRect(x + 8, y + 10, doorW - 14, 22);
      ctx.fillRect(x + 8, y + 40, doorW - 14, 24);
      // Golden keyhole plate
      ctx.fillStyle = '#ffd538';
      ctx.fillRect(x + doorW - 14, y + 36, 10, 14);
      ctx.strokeRect(x + doorW - 14, y + 36, 10, 14);
      ctx.fillStyle = '#222b38';
      ctx.fillRect(x + doorW - 10, y + 40, 3, 6);
    }

    // Animated key turning inside the keyhole!
    if (doorAnim) {
      const lockX = x + w - 12;
      const lockY = y + 42;
      if (doorAnim.t < 0.35) {
        const p = doorAnim.t / 0.35;
        const kx = doorAnim.startX + (lockX - doorAnim.startX) * p;
        const ky = doorAnim.startY + (lockY - doorAnim.startY) * p;
        drawKey(ctx, kx, ky, time, 0.95, 0);
      } else if (doorAnim.t < 0.7) {
        const spin = ((doorAnim.t - 0.35) / 0.35) * (Math.PI * 0.65);
        drawKey(ctx, lockX, lockY, time, 0.95, spin);
        // Golden unlock sparkles
        for (let i = 0; i < 6; i++) {
          const ang = i * (Math.PI / 3) + doorAnim.t * 8;
          const dist = 12 + (doorAnim.t - 0.35) * 45;
          ctx.fillStyle = '#fff394';
          ctx.fillRect(lockX + Math.cos(ang) * dist - 3, lockY + Math.sin(ang) * dist - 3, 6, 6);
        }
      }
    }

    // Prompt bubble when player stands near
    if (playerNear && !doorAnim) {
      const msg = hasKey ? 'Press A to Unlock!' : 'Need Key!';
      drawPromptBubble(ctx, x + w / 2, y - 28, msg, hasKey ? '#22c549' : '#e85d33');
    }
    ctx.restore();
  }

  // "To Ship" Sign + Pipe (Area 3 level finish!)
  function drawPipeAndSign(ctx, pipe, playerNear, time) {
    ctx.save();
    // Wooden signpost to the left of the pipe
    const sx = pipe.x - 76;
    const sy = pipe.y + pipe.h;
    // Sign post
    ctx.fillStyle = '#80502d';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(sx + 22, sy - 46, 8, 46);
    ctx.strokeRect(sx + 22, sy - 46, 8, 46);
    // Sign board
    drawBlock25D(ctx, sx - 12, sy - 74, 76, 30, '#d1985c', '#ebb77c', '#a36e3b', 4);
    ctx.fillStyle = '#222b38';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TO SHIP →', sx + 26, sy - 54);

    // Chunky blocky green exit pipe
    drawBlock25D(ctx, pipe.x + 6, pipe.y + 18, pipe.w - 12, pipe.h - 18, '#2cb843', '#52de67', '#1e8a30', 6);
    // Pipe shine stripe
    ctx.fillStyle = '#6cf07e';
    ctx.fillRect(pipe.x + 14, pipe.y + 20, 8, pipe.h - 22);
    // Pipe rim
    drawBlock25D(ctx, pipe.x, pipe.y, pipe.w, 20, '#37cf50', '#69f07f', '#229636', 6);
    // Dark pipe opening
    ctx.fillStyle = '#14331b';
    ctx.fillRect(pipe.x + 8, pipe.y + 3, pipe.w - 16, 6);

    if (playerNear) {
      drawPromptBubble(ctx, pipe.x + pipe.w / 2, pipe.y - 24, 'Press A to Enter Pipe!', '#22c549');
    }
    ctx.restore();
  }

  function drawPromptBubble(ctx, cx, cy, text, accentColor = '#22c549') {
    ctx.save();
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    const padX = 10;
    const tw = ctx.measureText(text).width + padX * 2;
    const th = 26;
    roundRect(ctx, cx - tw / 2, cy - th / 2, tw, th, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    // Accent strip on left
    ctx.fillStyle = accentColor;
    ctx.fillRect(cx - tw / 2 + 3, cy - th / 2 + 4, 5, th - 8);

    ctx.fillStyle = '#1b2430';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx + 2, cy + 1);
    ctx.restore();
  }

  const ARMOR_PALETTES = {
    iron:    { main: '#cbd5e1', hi: '#f8fafc', dark: '#64748b' },
    copper:  { main: '#d97736', hi: '#f7b277', dark: '#92400e' },
    gold:    { main: '#facc15', hi: '#fef08a', dark: '#a16207' },
    diamond: { main: '#22d3ee', hi: '#cffafe', dark: '#0e7490' }
  };

  // Blocky Hero: normal person, red shirt under silver chest plate armor, blocky sword + optional equipped Helmet & Leg Armor!
  function drawHero(ctx, p, time, equippedArmor = null) {
    ctx.save();
    // Invulnerability blink after knockback
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cx = p.x + p.w / 2;
    const bottomY = p.y + p.h;
    ctx.translate(cx, bottomY);
    ctx.scale(p.facing, 1);

    const moving = Math.abs(p.vx) > 8 && p.onGround;
    const legSwing = moving ? Math.sin(time * 15) * 7 : (!p.onGround ? 5 : 0);

    const legPal = equippedArmor && equippedArmor.legs ? ARMOR_PALETTES[equippedArmor.legs] : null;
    const helmPal = equippedArmor && equippedArmor.helmet ? ARMOR_PALETTES[equippedArmor.helmet] : null;

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Back leg (blue jeans OR equipped leg armor greave + dark boot)
    ctx.save();
    ctx.translate(-3, -18);
    ctx.rotate(-legSwing * 0.055);
    ctx.fillStyle = legPal ? legPal.dark : '#2c5da8';
    ctx.fillRect(-5, 0, 10, 14);
    if (legPal) {
      ctx.fillStyle = legPal.main;
      ctx.fillRect(-4, 1, 6, 11);
    }
    ctx.strokeRect(-5, 0, 10, 14);
    ctx.fillStyle = legPal ? legPal.dark : '#474f5c';
    ctx.fillRect(-5, 12, 11, 6); ctx.strokeRect(-5, 12, 11, 6);
    ctx.restore();

    // Front leg (blue jeans OR equipped leg armor greave + boot)
    ctx.save();
    ctx.translate(3, -18);
    ctx.rotate(legSwing * 0.055);
    ctx.fillStyle = legPal ? legPal.main : '#3874cf';
    ctx.fillRect(-5, 0, 10, 14);
    if (legPal) {
      ctx.fillStyle = legPal.hi;
      ctx.fillRect(-4, 1, 4, 10);
    }
    ctx.strokeRect(-5, 0, 10, 14);
    ctx.fillStyle = legPal ? legPal.dark : '#5c6675';
    ctx.fillRect(-5, 12, 11, 6); ctx.strokeRect(-5, 12, 11, 6);
    ctx.restore();

    // Red Shirt waist peeking out beneath the chest plate!
    ctx.fillStyle = '#e02828';
    ctx.fillRect(-11, -24, 22, 7);
    ctx.strokeRect(-11, -24, 22, 7);

    // Silver 2.5D Chest Plate Armor over the red shirt
    ctx.fillStyle = '#cfd8e3';
    ctx.fillRect(-12, -39, 24, 17);
    // Metallic bevel highlight & shade
    ctx.fillStyle = '#eef4fa';
    ctx.fillRect(-10, -37, 8, 13);
    ctx.fillStyle = '#9aa8b8';
    ctx.fillRect(4, -37, 7, 13);
    // Center armor seam
    ctx.fillStyle = '#7e8d9e';
    ctx.fillRect(-1, -37, 2, 13);
    ctx.strokeRect(-12, -39, 24, 17);

    // Back arm (red sleeve!)
    ctx.fillStyle = '#c42121';
    ctx.fillRect(-16, -37, 6, 12);
    ctx.strokeRect(-16, -37, 6, 12);
    ctx.fillStyle = '#f5c095';
    ctx.fillRect(-16, -25, 6, 5);
    ctx.strokeRect(-16, -25, 6, 5);

    // Square Minecraft-meets-vector Head
    ctx.fillStyle = '#f7c59c';
    ctx.fillRect(-10, -56, 20, 18);
    ctx.strokeRect(-10, -56, 20, 18);
    // Blocky brown hair (shown under or replaced cleanly by helmet)
    ctx.fillStyle = '#5e3c23';
    ctx.fillRect(-11, -58, 22, 7);
    ctx.fillRect(-11, -54, 6, 10);
    ctx.strokeRect(-11, -58, 22, 7);
    // Friendly blocky eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -49, 4, 4);
    ctx.fillRect(5, -49, 4, 4);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(1, -49, 2, 4);
    ctx.fillRect(7, -49, 2, 4);
    // Determined little smile
    ctx.fillStyle = '#9e6243';
    ctx.fillRect(2, -42, 5, 2);

    // Equipped Blocky Minecraft-style Helmet!
    if (helmPal) {
      ctx.fillStyle = helmPal.main;
      // Top helmet crown + front brow brim
      ctx.fillRect(-12, -60, 24, 9);
      ctx.strokeRect(-12, -60, 24, 9);
      // Back/side cheek guard
      ctx.fillRect(-12, -52, 8, 12);
      ctx.strokeRect(-12, -52, 8, 12);
      // Nose/brow crest
      ctx.fillStyle = helmPal.hi;
      ctx.fillRect(-10, -58, 10, 4);
      ctx.fillStyle = helmPal.dark;
      ctx.fillRect(7, -53, 4, 3);
    }

    // Front Arm + Sword!
    const swinging = p.swordTimer > 0;
    const swingProg = swinging ? 1 - (p.swordTimer / p.swordDuration) : 0;
    const armAngle = swinging ? (-1.2 + swingProg * 2.35) : (moving ? Math.sin(time * 15) * 0.18 : 0);

    ctx.save();
    ctx.translate(8, -34);
    ctx.rotate(armAngle);

    // Silver shoulder pauldron + red shirt sleeve!
    ctx.fillStyle = '#dce4ed';
    ctx.fillRect(-4, -4, 9, 6); ctx.strokeRect(-4, -4, 9, 6);
    ctx.fillStyle = '#e02828';
    ctx.fillRect(-3, 2, 7, 9); ctx.strokeRect(-3, 2, 7, 9);
    ctx.fillStyle = '#f7c59c';
    ctx.fillRect(-3, 10, 7, 5); ctx.strokeRect(-3, 10, 7, 5);

    // Blocky Silver Sword!
    ctx.save();
    ctx.translate(2, 12);
    ctx.rotate(-0.65);
    // Handle
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(-2, -3, 5, 9); ctx.strokeRect(-2, -3, 5, 9);
    // Crossguard
    ctx.fillStyle = '#5a6675';
    ctx.fillRect(-7, -6, 15, 4); ctx.strokeRect(-7, -6, 15, 4);
    // Blade
    ctx.fillStyle = '#e3ecf5';
    ctx.fillRect(-3, -32, 7, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -31, 2, 24);
    ctx.strokeRect(-3, -32, 7, 26);
    // Pointed blocky tip
    ctx.beginPath();
    ctx.moveTo(-3, -32);
    ctx.lineTo(0.5, -38);
    ctx.lineTo(4, -32);
    ctx.closePath();
    ctx.fillStyle = '#e3ecf5';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Sword slash arc visual when pressing E!
    if (swinging) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(12, -28, 34, -0.95, 0.75);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130, 220, 255, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(12, -28, 28, -0.8, 0.65);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Blocky Crawling Worm with visible 3-segment Health Bar overhead!
  function drawWorm(ctx, w, time) {
    ctx.save();
    // Flash rapidly when dying before disappearing!
    if (w.dying) {
      if (Math.floor(w.deathTimer * 24) % 2 === 0) {
        ctx.globalAlpha = 0.25;
      }
    }

    const dir = w.vx >= 0 ? 1 : -1;
    const hitWhite = w.hitFlashTimer > 0;
    const baseCol = hitWhite ? '#ffffff' : '#d6825c';
    const topCol  = hitWhite ? '#ffffff' : '#eba07d';
    const darkCol = hitWhite ? '#e2e8f0' : '#b3613e';

    const segCount = 5;
    const segW = 10;
    const startX = dir === 1 ? w.x + w.w - segW : w.x;

    // Draw tail-to-head blocky segments with inchworm wave
    for (let i = segCount - 1; i >= 0; i--) {
      const sx = dir === 1 ? (startX - i * 8) : (startX + i * 8);
      const hump = (i === 1 || i === 2) ? Math.abs(Math.sin(time * 7 + w.x * 0.05)) * 5 : 0;
      const sh = i === 0 ? 15 : (i === segCount - 1 ? 10 : 12);
      const sy = w.y + w.h - sh - hump;

      ctx.fillStyle = baseCol;
      ctx.fillRect(sx, sy, segW + 1, sh);
      ctx.fillStyle = topCol;
      ctx.fillRect(sx + 1, sy + 1, segW - 1, 3);
      ctx.fillStyle = darkCol;
      ctx.fillRect(sx + 1, sy + sh - 3, segW - 1, 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, segW + 1, sh);

      // Cute blocky worm face on head segment (i === 0)
      if (i === 0 && !hitWhite) {
        const eyeX = dir === 1 ? sx + 6 : sx + 2;
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(eyeX, sy + 4, 3, 3);
        ctx.fillRect(eyeX - (dir === 1 ? 3 : -3), sy + 9, 4, 2);
      }
    }

    // Visible Health Bar of 3 directly over worm's head!
    if (!w.dying) {
      const barW = 36;
      const barH = 8;
      const bx = w.x + w.w / 2 - barW / 2;
      const by = w.y - 16;

      ctx.fillStyle = '#1f2937';
      ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
      for (let s = 0; s < 3; s++) {
        const segX = bx + s * 12 + 1;
        ctx.fillStyle = s < w.hp
          ? (w.hp === 3 ? '#3cd649' : w.hp === 2 ? '#f5c827' : '#ef4444')
          : '#3b4654';
        ctx.fillRect(segX, by + 1, 10, barH - 2);
      }
    }
    ctx.restore();
  }

  // World 2 Enemy: Blocky Ant — slightly bigger than worms, walks back & forth, visible 4-segment HP bar!
  function drawAnt(ctx, a, time) {
    ctx.save();
    if (a.dying) {
      if (Math.floor(a.deathTimer * 24) % 2 === 0) {
        ctx.globalAlpha = 0.25;
      }
    }

    const dir = a.vx >= 0 ? 1 : -1;
    const hitWhite = a.hitFlashTimer > 0;
    const bodyCol = hitWhite ? '#ffffff' : '#7f1d1d';
    const topCol  = hitWhite ? '#ffffff' : '#b91c1c';
    const legCol  = hitWhite ? '#e2e8f0' : '#271414';

    const cx = a.x + a.w / 2;
    const bottomY = a.y + a.h;
    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(dir, 1);

    // 6 animated scuttling blocky legs
    ctx.strokeStyle = legCol;
    ctx.lineWidth = 3;
    const scuttle = Math.sin(time * 16 + a.x * 0.08) * 3;
    [-14, 0, 12].forEach((lx, li) => {
      const lift = li % 2 === 0 ? scuttle : -scuttle;
      ctx.beginPath();
      ctx.moveTo(lx, -10);
      ctx.lineTo(lx - 4, -2 + Math.min(0, lift));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx + 4, -10);
      ctx.lineTo(lx + 7, -2 + Math.min(0, -lift));
      ctx.stroke();
    });

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // 1. Rear blocky abdomen (chunky!)
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-26, -22, 18, 15);
    ctx.fillStyle = topCol;
    ctx.fillRect(-25, -21, 16, 4);
    ctx.strokeRect(-26, -22, 18, 15);

    // 2. Middle blocky thorax
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-8, -19, 14, 12);
    ctx.fillStyle = topCol;
    ctx.fillRect(-7, -18, 12, 3);
    ctx.strokeRect(-8, -19, 14, 12);

    // 3. Front blocky head + mandibles + antennae
    ctx.fillStyle = bodyCol;
    ctx.fillRect(6, -24, 18, 16);
    ctx.fillStyle = topCol;
    ctx.fillRect(7, -23, 16, 4);
    ctx.strokeRect(6, -24, 18, 16);

    // Blocky antennae
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(18, -24); ctx.lineTo(22, -31); ctx.lineTo(27, -29);
    ctx.moveTo(13, -24); ctx.lineTo(15, -31); ctx.lineTo(20, -30);
    ctx.stroke();

    // Fierce little blocky eye & mandibles
    if (!hitWhite) {
      ctx.fillStyle = '#ffe45e';
      ctx.fillRect(17, -20, 4, 4);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(19, -19, 2, 2);
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(24, -13, 4, 4);
    }

    ctx.restore();

    // Visible Health Bar of 4 directly over ant's head!
    if (!a.dying) {
      const barW = 48;
      const barH = 8;
      const bx = a.x + a.w / 2 - barW / 2;
      const by = a.y - 18;

      ctx.fillStyle = '#1f2937';
      ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
      for (let s = 0; s < 4; s++) {
        const segX = bx + s * 12 + 1;
        ctx.fillStyle = s < a.hp
          ? (a.hp >= 3 ? '#3cd649' : a.hp === 2 ? '#f5c827' : '#ef4444')
          : '#3b4654';
        ctx.fillRect(segX, by + 1, 10, barH - 2);
      }
    }
    ctx.restore();
  }

  // Mini blocky vehicle model for the Model Shop shelf & modals!
  function drawMiniModel(ctx, type, x, y, parts, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const hasChassis = parts.chassis;
    const hasShell = parts.shell;
    const hasBattery = parts.battery;

    if (!hasChassis && !hasShell && !hasBattery) {
      // Subtle silhouette outline when no parts bought yet
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2;
      ctx.strokeRect(-26, -24, 52, 22);
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    if (type === 'monsterTruck') {
      if (hasChassis) {
        // Big chunky wheels + axle frame
        ctx.fillStyle = '#6c7a89';
        ctx.fillRect(-20, -14, 40, 5); ctx.strokeRect(-20, -14, 40, 5);
        ctx.fillStyle = '#232b36';
        ctx.fillRect(-24, -13, 14, 13); ctx.strokeRect(-24, -13, 14, 13);
        ctx.fillRect(10, -13, 14, 13); ctx.strokeRect(10, -13, 14, 13);
        ctx.fillStyle = '#b4c2d1';
        ctx.fillRect(-20, -9, 6, 5); ctx.fillRect(14, -9, 6, 5);
      }
      if (hasShell) {
        // Tall blocky monster truck body
        ctx.fillStyle = '#e83838';
        ctx.fillRect(-24, -24, 48, 11); ctx.strokeRect(-24, -24, 48, 11);
        ctx.fillRect(-10, -33, 24, 10); ctx.strokeRect(-10, -33, 24, 10);
        ctx.fillStyle = '#9be4ff';
        ctx.fillRect(-6, -31, 16, 6);
      }
      if (hasBattery) {
        // Glowing green power pack + glowing headlights!
        ctx.fillStyle = '#3ef068';
        ctx.fillRect(-21, -29, 8, 6); ctx.strokeRect(-21, -29, 8, 6);
        ctx.fillStyle = '#fff37a';
        ctx.fillRect(21, -21, 5, 5);
      }
    } else if (type === 'sportsCar') {
      if (hasChassis) {
        ctx.fillStyle = '#6c7a89';
        ctx.fillRect(-24, -9, 48, 4); ctx.strokeRect(-24, -9, 48, 4);
        ctx.fillStyle = '#232b36';
        ctx.fillRect(-22, -9, 10, 9); ctx.strokeRect(-22, -9, 10, 9);
        ctx.fillRect(12, -9, 10, 9); ctx.strokeRect(12, -9, 10, 9);
        ctx.fillStyle = '#dce6f2';
        ctx.fillRect(-19, -6, 4, 3); ctx.fillRect(15, -6, 4, 3);
      }
      if (hasShell) {
        ctx.fillStyle = '#2b8cff';
        ctx.fillRect(-26, -17, 52, 9); ctx.strokeRect(-26, -17, 52, 9);
        ctx.fillRect(-12, -24, 24, 8); ctx.strokeRect(-12, -24, 24, 8);
        ctx.fillStyle = '#aee8ff';
        ctx.fillRect(-8, -22, 16, 5);
        // Racing stripe
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-24, -14, 48, 2);
      }
      if (hasBattery) {
        ctx.fillStyle = '#3ef068';
        ctx.fillRect(-22, -21, 7, 5); ctx.strokeRect(-22, -21, 7, 5);
        ctx.fillStyle = '#fff37a';
        ctx.fillRect(23, -15, 5, 4);
      }
    } else if (type === 'f1Car') {
      if (hasChassis) {
        ctx.fillStyle = '#525f6e';
        ctx.fillRect(-26, -8, 52, 4); ctx.strokeRect(-26, -8, 52, 4);
        ctx.fillStyle = '#1d242e';
        ctx.fillRect(-23, -10, 10, 10); ctx.strokeRect(-23, -10, 10, 10);
        ctx.fillRect(13, -10, 10, 10); ctx.strokeRect(13, -10, 10, 10);
      }
      if (hasShell) {
        // Sleek yellow/red F1 nose + rear wing
        ctx.fillStyle = '#ffbe1a';
        ctx.fillRect(-24, -15, 44, 7); ctx.strokeRect(-24, -15, 44, 7);
        ctx.fillRect(18, -12, 12, 4); ctx.strokeRect(18, -12, 12, 4);
        // Rear spoiler wing
        ctx.fillStyle = '#e83838';
        ctx.fillRect(-27, -23, 8, 9); ctx.strokeRect(-27, -23, 8, 9);
        // Cockpit
        ctx.fillStyle = '#222b38';
        ctx.fillRect(-6, -19, 12, 5);
      }
      if (hasBattery) {
        ctx.fillStyle = '#3ef068';
        ctx.fillRect(-15, -20, 7, 5); ctx.strokeRect(-15, -20, 7, 5);
        ctx.fillStyle = '#fff37a';
        ctx.fillRect(26, -12, 4, 3);
      }
    }
    ctx.restore();
  }

  // HOME BASE SCREEN — faithfully built from the user's hand-drawn sketch!
  // 2 stories, stairs on the right, 2 Coins shops (Maps & Models with shelf atop), 2 closed XP (points) shops!
  function drawHomeBase(ctx, W, H, state, time) {
    // Sunny sky & park trees behind Home Base
    drawParkBackground(ctx, W, H, 0, time, 1);
    drawParkTree(ctx, 42, H - 48, 0.72);
    drawParkTree(ctx, W - 44, H - 48, 0.78);

    const groundY = H - 48;
    const upperY = 264;

    // Ground floor full-width blocky base
    drawGrassBlock(ctx, 0, groundY, W, 52, true, 6);

    // Upper floor walkway (left ~72% of screen, matching sketch!)
    const upperW = 684;
    drawBlock25D(ctx, 0, upperY, upperW, 24, '#8d9ba8', '#b6c4d1', '#677482', 8);
    // Support columns underneath upper walkway
    drawBlock25D(ctx, 18, upperY + 24, 18, groundY - (upperY + 24), '#748290', '#96a5b3', '#596573', 4);
    drawBlock25D(ctx, upperW - 22, upperY + 24, 18, groundY - (upperY + 24), '#748290', '#96a5b3', '#596573', 4);

    // Blocky staircase on the right leading from bottom floor up to upper floor! (exact sketch layout!)
    const stairSteps = state.homeStairs || [];
    stairSteps.forEach(step => {
      drawBlock25D(ctx, step.x, step.y, step.w, step.h, '#99a7b5', '#c7d4e0', '#6d7a87', 6);
    });

    // Helpful little wooden signpost near the bottom of the stairs
    const signX = W - 82;
    ctx.fillStyle = '#80502d';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(signX + 18, groundY - 34, 6, 34);
    ctx.strokeRect(signX + 18, groundY - 34, 6, 34);
    drawBlock25D(ctx, signX - 20, groundY - 62, 82, 30, '#d1985c', '#ebb77c', '#a36e3b', 4);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↑ or SPACE', signX + 21, groundY - 48);
    ctx.fillText('to Climb Stairs', signX + 21, groundY - 36);

    // --- UPPER FLOOR SHOPS ---
    // Shop 2 (Top-Left): COINS — Model Shop + SHELF ATOP displaying purchased models!
    const s2 = state.homeShops.models;
    drawBlock25D(ctx, s2.x, s2.y, s2.w, s2.h, '#d6b68c', '#ebd0aa', '#b09168', 7);
    // Wide Model Shop signboard across top
    drawBlock25D(ctx, s2.x - 16, s2.y - 44, s2.w + 32, 44, '#e64935', '#ff6e59', '#b83221', 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Model Shop', s2.x + s2.w / 2, s2.y - 21);
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('COINS', s2.x + s2.w / 2, s2.y - 6);

    // Wooden Display Shelf ATOP the Model Shop showing purchased/built models!
    const shelfX = s2.x - 24;
    const shelfY = s2.y - 54;
    const shelfW = s2.w + 48;
    drawBlock25D(ctx, shelfX, shelfY, shelfW, 10, '#a66b38', '#cf8d52', '#7a4b24', 5);
    const models = state.models;
    drawMiniModel(ctx, 'monsterTruck', shelfX + 42, shelfY, models.monsterTruck, 0.92);
    drawMiniModel(ctx, 'sportsCar', shelfX + shelfW / 2, shelfY, models.sportsCar, 0.92);
    drawMiniModel(ctx, 'f1Car', shelfX + shelfW - 42, shelfY, models.f1Car, 0.92);

    // Shop 2 Doorway
    ctx.fillStyle = '#3c4a5c';
    ctx.fillRect(s2.x + 42, s2.y + 28, 76, s2.h - 28);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(s2.x + 42, s2.y + 28, 76, s2.h - 28);
    // Warm shop light inside door
    ctx.fillStyle = '#ffeaa3';
    ctx.fillRect(s2.x + 50, s2.y + 36, 60, 32);
    ctx.strokeRect(s2.x + 50, s2.y + 36, 60, 32);

    // Shop 4 (Top-Middle): Armor Shop (OPEN! Sells Iron, Copper, Gold & Diamond Helmets & Leg Armor!)
    const s4 = state.homeShops.armor;
    drawBlock25D(ctx, s4.x, s4.y, s4.w, s4.h, '#cbd5e1', '#e2e8f0', '#94a3b8', 7);
    drawBlock25D(ctx, s4.x - 14, s4.y - 44, s4.w + 28, 44, '#2563eb', '#60a5fa', '#1d4ed8', 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Armor Shop', s4.x + s4.w / 2, s4.y - 21);
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#dbeafe';
    ctx.fillText('COINS', s4.x + s4.w / 2, s4.y - 6);

    // Open Armor Shop doorway with 4 gleaming mini helmets on display (Iron, Copper, Gold, Diamond!)
    ctx.fillStyle = '#334155';
    ctx.fillRect(s4.x + 34, s4.y + 26, 96, s4.h - 26);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(s4.x + 34, s4.y + 26, 96, s4.h - 26);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(s4.x + 40, s4.y + 34, 84, 34);
    ctx.strokeRect(s4.x + 40, s4.y + 34, 84, 34);
    const helmCols = ['#cbd5e1', '#d97736', '#facc15', '#22d3ee'];
    helmCols.forEach((col, hi) => {
      const hx = s4.x + 45 + hi * 20;
      const hy = s4.y + 44;
      ctx.fillStyle = col;
      ctx.fillRect(hx, hy, 14, 12);
      ctx.strokeRect(hx, hy, 14, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(hx + 4, hy + 6, 6, 5);
    });

    // --- BOTTOM FLOOR SHOPS ---
    // Shop 1 (Bottom-Left): COINS — Map Shop with pitched triangular roof & shelves (matching sketch!)
    const s1 = state.homeShops.maps;
    drawBlock25D(ctx, s1.x, s1.y, s1.w, s1.h, '#e0c094', '#f2d6b0', '#b8966b', 7);
    // Pointed triangular roof (exact match to bottom-left of sketch!)
    ctx.fillStyle = '#d94838';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(s1.x - 20, s1.y + 4);
    ctx.lineTo(s1.x + s1.w / 2, s1.y - 48);
    ctx.lineTo(s1.x + s1.w + 20, s1.y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // "Coins" label under roof peak (like sketch!)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Coins', s1.x + s1.w / 2, s1.y - 10);

    // Map Shop doorway + little visible map shelf & rolled map (matching sketch!)
    ctx.fillStyle = '#52657a';
    ctx.fillRect(s1.x + 28, s1.y + 22, s1.w - 56, s1.h - 22);
    ctx.strokeRect(s1.x + 28, s1.y + 22, s1.w - 56, s1.h - 22);
    // Warm map counter shelves inside
    ctx.fillStyle = '#f5e1b8';
    ctx.fillRect(s1.x + 34, s1.y + 28, s1.w - 68, 22);
    ctx.fillStyle = '#c4864b';
    ctx.fillRect(s1.x + 34, s1.y + 52, s1.w - 68, 7);
    ctx.fillRect(s1.x + 34, s1.y + 78, s1.w - 68, 7);
    // Tiny rolled map scroll icon on upper shelf
    ctx.fillStyle = '#38a856';
    ctx.fillRect(s1.x + 44, s1.y + 32, 16, 14);
    ctx.strokeRect(s1.x + 44, s1.y + 32, 16, 14);
    ctx.fillStyle = '#ffe58f';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText('MAP SHOP', s1.x + s1.w / 2, s1.y + 15);

    // Shop 3 (Bottom-Middle): Pencil Shop (OPEN! Sells Yellow, Black, and Red pencils!)
    const s3 = state.homeShops.pencils;
    drawBlock25D(ctx, s3.x, s3.y, s3.w, s3.h, '#e0c094', '#f2d6b0', '#b8966b', 7);
    drawBlock25D(ctx, s3.x - 16, s3.y - 42, s3.w + 32, 42, '#f59e0b', '#fcd34d', '#b45309', 6);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Pencil Shop', s3.x + s3.w / 2, s3.y - 20);
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#78350f';
    ctx.fillText('COINS', s3.x + s3.w / 2, s3.y - 6);

    // Open Pencil Shop doorway with warm light + 3 cute blocky pencils on display!
    ctx.fillStyle = '#3c4a5c';
    ctx.fillRect(s3.x + 36, s3.y + 24, 90, s3.h - 24);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(s3.x + 36, s3.y + 24, 90, s3.h - 24);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(s3.x + 44, s3.y + 32, 74, 34);
    ctx.strokeRect(s3.x + 44, s3.y + 32, 74, 34);
    // Mini Yellow, Black, and Red blocky pencils in shop window
    const pCols = ['#facc15', '#1e293b', '#ef4444'];
    pCols.forEach((col, pi) => {
      const px = s3.x + 56 + pi * 20;
      const py = s3.y + 40;
      ctx.fillStyle = col;
      ctx.fillRect(px, py, 8, 18);
      ctx.strokeRect(px, py, 8, 18);
      // Wood tip
      ctx.fillStyle = '#f5d0a9';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 4, py - 6);
      ctx.lineTo(px + 8, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Pink eraser
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(px, py + 18, 8, 4);
      ctx.strokeRect(px, py + 18, 8, 4);
    });

    // Show interactive prompt if hero stands in front of a shop
    if (state.nearShop) {
      const sh = state.nearShop;
      const label = sh.closed
        ? 'Closed (Coming Soon!)'
        : `Press A — Enter ${sh.title}`;
      drawPromptBubble(ctx, sh.x + sh.w / 2, sh.y - 54, label, sh.closed ? '#7c8a99' : '#22c549');
    }

    // Draw Hero walking around Home Base (wearing any equipped Helmet & Leg Armor!)
    drawHero(ctx, state.player, time, state.equippedArmor);
  }

  function drawClosedDoor(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#333e4d';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x, y, w, h);

    // Crossed wooden boards
    ctx.fillStyle = '#b57b45';
    ctx.fillRect(x - 4, y + 18, w + 8, 12);
    ctx.strokeRect(x - 4, y + 18, w + 8, 12);
    ctx.fillRect(x - 4, y + 48, w + 8, 12);
    ctx.strokeRect(x - 4, y + 48, w + 8, 12);

    // Red CLOSED badge
    ctx.fillStyle = '#d93838';
    ctx.fillRect(x + 8, y + 32, w - 16, 16);
    ctx.strokeRect(x + 8, y + 32, w - 16, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLOSED', x + w / 2, y + 44);
    ctx.restore();
  }

  // Particles (coin sparkles, worm pop, dust)
  function drawParticles(ctx, particles) {
    particles.forEach(pt => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      ctx.restore();
    });
  }

  // Victory Celebration: Night Sky Fireworks + Randomly Revealed 1-3 Stars!
  function drawVictory(ctx, W, H, victoryState, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0f1c3f');
    grad.addColorStop(0.6, '#1f366e');
    grad.addColorStop(1, '#31548f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Twinkling blocky stars
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 36; i++) {
      const sx = (i * 197 + 43) % W;
      const sy = (i * 113 + 29) % (H - 140);
      const sz = (Math.sin(time * 3 + i) > 0.3) ? 4 : 2;
      ctx.fillRect(sx, sy, sz, sz);
    }

    // Fireworks particles
    drawParticles(ctx, victoryState.particles);

    // Banner
    ctx.save();
    ctx.textAlign = 'center';
    const title = victoryState.title || 'WORLD COMPLETE!';
    const subtitle = victoryState.subtitle || `You earned ${victoryState.starCount} ${victoryState.starCount === 1 ? 'Star' : 'Stars'}!`;
    ctx.font = '900 44px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#151e33';
    ctx.strokeText(title, W / 2, 104);
    ctx.fillStyle = '#ffe45e';
    ctx.fillText(title, W / 2, 104);

    // Big Golden Stars right in the middle of the screen!
    if (victoryState.showStars) {
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(subtitle, W / 2, 152);

      const bigRadius = victoryState.bigStars ? 66 : 52;
      const spacing = victoryState.bigStars ? 168 : 132;
      for (let i = 0; i < 3; i++) {
        const sx = W / 2 + (i - 1) * spacing;
        const sy = H / 2 + 12; // Right in the middle of the screen!
        const earned = i < victoryState.revealedStars;
        const popScale = earned ? (1 + Math.max(0, 0.3 - (victoryState.time - (1.4 + i * 0.45))) * 0.8) : 0.92;
        drawBlockyStar(ctx, sx, sy, bigRadius * popScale, earned);
      }
    }
    ctx.restore();
  }

  function drawBlockyStar(ctx, cx, cy, r, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.46;
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (lit) {
      ctx.shadowColor = '#ffd538';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#ffd93b';
    } else {
      ctx.fillStyle = '#2d3f63';
    }
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = lit ? '#fff5b0' : '#4a618f';
    ctx.stroke();
    ctx.restore();
  }

  return {
    drawBlock25D,
    drawGrassBlock,
    drawMineFloor,
    drawPlatform,
    drawParkBackground,
    drawMineBackground,
    drawParkTree,
    drawLamppost,
    drawParkBench,
    drawPicnicTable,
    drawDiamondCluster,
    drawGoldSign,
    drawSpikes,
    drawTrapdoor,
    drawCoin,
    drawKey,
    drawDoor,
    drawPipeAndSign,
    drawPromptBubble,
    drawHero,
    drawWorm,
    drawAnt,
    drawMiniModel,
    drawHomeBase,
    drawParticles,
    drawVictory
  };
})();
