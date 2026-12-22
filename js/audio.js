// Red Play — Procedural Web Audio Engine + Kid-Like Speech Synthesis
// Zero external asset dependencies; upbeat park music + crisp Style 3B SFX

class AudioManager {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = false;
    this.backgroundPaused = false;
    this.musicPlaying = false;
    this.currentMusicWorld = 1;
    this.musicTimer = null;
    this.musicStep = 0;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this._bindLifecycleEvents();
  }

  _bindLifecycleEvents() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const pauseBg = () => {
      this.backgroundPaused = true;
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    };
    const resumeBg = () => {
      if (document.hidden) return;
      this.backgroundPaused = false;
      if (this.ctx && this.ctx.state !== 'running' && !this.muted) {
        this.ctx.resume().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseBg();
      else resumeBg();
    });
    window.addEventListener('pagehide', pauseBg);
    window.addEventListener('pageshow', resumeBg);
    window.addEventListener('blur', pauseBg);
    window.addEventListener('focus', resumeBg);

    // Unlock iPadOS / iOS Safari Web Audio on the very first touch or click!
    const unlockGesture = () => {
      this.init();
    };
    window.addEventListener('touchstart', unlockGesture, { passive: true });
    window.addEventListener('touchend', unlockGesture, { passive: true });
    window.addEventListener('click', unlockGesture, { passive: true });
  }

  init() {
    // Allow game audio to play on iPadOS 17+ even when Control Center Silent Mode is on
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try { navigator.audioSession.type = 'playback'; } catch (_) {}
    }

    if (typeof document !== 'undefined' && !document.hidden) {
      this.backgroundPaused = false;
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);
    }

    // Resume on both 'suspended' AND iPadOS 'interrupted' states!
    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }

    // iOS/iPadOS hardware unlock: play a 1-sample silent buffer once inside a user gesture
    if (this.ctx && !this.unlocked) {
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch (_) {}
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
    if (this.muted && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    return this.muted;
  }

  // Play a clean synthesized note
  _tone(freq, startTime, duration, type = 'square', vol = 0.2, dest = null, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest || this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // Short filtered noise burst (for swooshes, thuds, fireworks)
  _noise(startTime, duration, vol = 0.2, filterFreq = 800, filterType = 'lowpass') {
    if (!this.ctx || this.muted) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  // Upbeat world-specific chiptune/adventure music loops!
  // worldNum = 1 -> Sunny Park (bright C-major bouncy tune)
  // worldNum = 2 -> Gaming Hard (upbeat crystal diamond-mine adventure tune!)
  startParkMusic(worldNum = 1) {
    this.init();
    if (!this.ctx) return;
    if (this.musicPlaying && this.currentMusicWorld === worldNum) return;
    if (this.musicPlaying) this.stopMusic();

    this.musicPlaying = true;
    this.currentMusicWorld = worldNum;
    this.musicStep = 0;

    // World 1: Bright C-major / G-major bouncy park melody
    const parkMelody = [
      523.25, 0, 659.25, 783.99,  880.00, 0, 783.99, 659.25,
      698.46, 0, 880.00, 783.99,  659.25, 587.33, 523.25, 0,
      587.33, 0, 698.46, 880.00,  783.99, 0, 659.25, 523.25,
      587.33, 659.25, 698.46, 783.99,  1046.5, 0, 783.99, 0
    ];
    const parkBass = [
      130.81, 0, 196.00, 0,  164.81, 0, 196.00, 0,
      174.61, 0, 220.00, 0,  130.81, 0, 196.00, 0,
      146.83, 0, 220.00, 0,  196.00, 0, 246.94, 0,
      174.61, 0, 196.00, 0,  130.81, 0, 196.00, 0
    ];

    // World 2 ("Gaming Hard"): Upbeat, energetic crystal-cavern adventure tune (D-Dorian / F-major bounce!)
    const mineMelody = [
      587.33, 698.46, 880.00, 0,  1046.50, 880.00, 783.99, 698.46,
      659.25, 783.99, 987.77, 0,  880.00, 783.99, 659.25, 0,
      587.33, 0, 880.00, 1046.50, 1174.66, 0, 1046.50, 880.00,
      987.77, 880.00, 783.99, 659.25, 587.33, 698.46, 880.00, 0
    ];
    const mineBass = [
      146.83, 0, 220.00, 146.83,  174.61, 0, 220.00, 0,
      164.81, 0, 246.94, 164.81,  196.00, 0, 246.94, 0,
      146.83, 0, 220.00, 146.83,  196.00, 0, 293.66, 0,
      164.81, 0, 196.00, 0,       146.83, 0, 220.00, 0
    ];

    const isMine = worldNum === 2;
    const melody = isMine ? mineMelody : parkMelody;
    const bass = isMine ? mineBass : parkBass;
    const stepMs = isMine ? 142 : 155; // Mine track has slightly brisker, upbeat energy!

    this.musicTimer = setInterval(() => {
      if (!this.musicPlaying || !this.ctx || this.muted || this.backgroundPaused) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + 0.01;
      const idx = this.musicStep % melody.length;

      const m = melody[idx];
      const b = bass[idx];
      if (m > 0) {
        if (isMine) {
          // Sparkling crystal-bell lead + punchy synth for underground diamond mine!
          this._tone(m, now, 0.12, 'square', 0.16, this.musicGain);
          this._tone(m * 2, now, 0.09, 'sine', 0.14, this.musicGain);
        } else {
          this._tone(m, now, 0.13, 'triangle', 0.34, this.musicGain);
          this._tone(m * 2, now, 0.06, 'sine', 0.08, this.musicGain);
        }
      }
      if (b > 0) {
        this._tone(b, now, 0.16, isMine ? 'triangle' : 'square', isMine ? 0.24 : 0.12, this.musicGain);
      }
      // Subtle upbeat off-beat hi-hat tick
      if (idx % 2 === 1) {
        this._noise(now, 0.025, 0.04, isMine ? 6200 : 5000, 'highpass');
      }
      this.musicStep++;
    }, stepMs);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // Super Mario-like coin pickup sound!
  playCoin(coinType = 'red') {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Signature B5 -> E6 crisp jump
    this._tone(987.77, t, 0.08, 'square', 0.24);
    this._tone(1318.51, t + 0.075, 0.28, 'square', 0.22);
    this._tone(1318.51, t + 0.075, 0.28, 'triangle', 0.18);

    // Extra sparkle notes for rare/high-value coins
    if (coinType === 'green' || coinType === 'gold') {
      this._tone(1567.98, t + 0.16, 0.22, 'triangle', 0.2);
    }
    if (coinType === 'white') {
      // Jackpot $50,000 sparkle!
      [1567.98, 1975.53, 2637.02].forEach((f, i) => {
        this._tone(f, t + 0.14 + i * 0.07, 0.32, 'triangle', 0.26);
      });
    }
  }

  playJump() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(240, t, 0.16, 'triangle', 0.24, null, 560);
    this._tone(260, t, 0.10, 'square', 0.08, null, 520);
  }

  playBounce() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(210, t, 0.24, 'triangle', 0.30, null, 860);
    this._tone(320, t + 0.05, 0.18, 'sine', 0.22, null, 1080);
  }

  playCrumble() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(165, t, 0.12, 'sawtooth', 0.18, null, 65);
    this._noise(t, 0.14, 0.26, 520, 'lowpass');
  }

  playSwordSwing() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.11, 0.22, 1800, 'bandpass');
    this._tone(420, t, 0.09, 'sawtooth', 0.09, null, 150);
  }

  playWormHit() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Crisp blocky thwack + tiny worm squeak
    this._tone(190, t, 0.09, 'square', 0.28, null, 85);
    this._tone(620, t + 0.03, 0.10, 'triangle', 0.20, null, 420);
    this._noise(t, 0.06, 0.18, 900, 'lowpass');
  }

  playWormDefeat() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [520, 410, 310, 680].forEach((f, i) => {
      this._tone(f, t + i * 0.055, 0.09, 'square', 0.18);
    });
  }

  playPlayerHurt() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(220, t, 0.18, 'sawtooth', 0.26, null, 90);
    this._tone(160, t + 0.06, 0.16, 'square', 0.20, null, 70);
  }

  // Trapdoor opening: deep thud-like effect
  playTrapdoorOpen() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(150, t, 0.20, 'sine', 0.55, null, 38);
    this._tone(100, t, 0.15, 'triangle', 0.40, null, 32);
    this._noise(t, 0.14, 0.35, 320, 'lowpass');
  }

  playKeyPickup() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this._tone(f, t + i * 0.065, 0.16, 'triangle', 0.26);
    });
  }

  // Locked door rattle ("clunk-clunk")
  playDoorLocked() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(140, t, 0.07, 'square', 0.22, null, 90);
    this._tone(125, t + 0.11, 0.08, 'square', 0.22, null, 80);
  }

  // Approved Door-Opening SFX: crisp key turn "ka-clink" + blocky wooden creak-whoosh + happy chime
  playDoorUnlock() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 1. Metallic key turn ("ka-clink!")
    this._tone(1100, t, 0.05, 'square', 0.18, null, 1480);
    this._tone(1680, t + 0.12, 0.08, 'triangle', 0.24, null, 1320);
    // 2. Chunky wooden door creak-whoosh
    this._tone(180, t + 0.28, 0.22, 'sawtooth', 0.14, null, 280);
    this._noise(t + 0.30, 0.18, 0.16, 650, 'bandpass');
    // 3. Cheerful open chime
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone(f, t + 0.48 + i * 0.065, 0.20, 'triangle', 0.22);
    });
  }

  playShopBuy() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Register ka-ching + change clinks
    this._tone(1046.5, t, 0.08, 'triangle', 0.24);
    this._tone(1567.98, t + 0.08, 0.22, 'triangle', 0.26);
    this._tone(2093.0, t + 0.16, 0.18, 'sine', 0.18);
  }

  playClick() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(640, t, 0.045, 'triangle', 0.16, null, 820);
  }

  // Going through the "to ship" pipe: warp sound + kid-like voice saying "you completed a level"
  playPipeComplete() {
    this.init();
    if (this.ctx) {
      const t = this.ctx.currentTime;
      // Classic pipe descent
      this._tone(440, t, 0.11, 'square', 0.20, null, 220);
      this._tone(360, t + 0.12, 0.11, 'square', 0.20, null, 180);
      this._tone(280, t + 0.24, 0.13, 'square', 0.20, null, 130);
      // Celebratory mini-fanfare
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, t + 0.42 + i * 0.09, 0.25, 'triangle', 0.24);
      });
    }

    // Kid-like voice saying "You completed a level!"
    if (!this.muted && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance('You completed a level!');
        utter.pitch = 1.65; // Bright, cheerful kid-like pitch
        utter.rate = 1.05;
        utter.volume = 1.0;
        const voices = window.speechSynthesis.getVoices();
        if (voices && voices.length) {
          // Prefer a cheerful clear English voice
          const preferred = voices.find(v =>
            /en/i.test(v.lang) && /(samantha|junior|princess|victoria|karen|google us english)/i.test(v.name)
          ) || voices.find(v => /en/i.test(v.lang));
          if (preferred) utter.voice = preferred;
        }
        setTimeout(() => {
          if (!this.muted) window.speechSynthesis.speak(utter);
        }, 380);
      } catch (_) {}
    }
  }

  playFirework() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Whistle up + bright crackle pop
    this._tone(420, t, 0.18, 'sine', 0.10, null, 1180);
    this._noise(t + 0.18, 0.28, 0.28, 1200, 'bandpass');
    this._tone(110, t + 0.18, 0.22, 'sine', 0.30, null, 36);
  }

  playStarReveal(index = 0) {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const base = [659.25, 783.99, 1046.5][index % 3];
    this._tone(base, t, 0.22, 'triangle', 0.28);
    this._tone(base * 1.5, t + 0.06, 0.30, 'sine', 0.22);
  }
}

window.RedPlayAudio = new AudioManager();
