// d:\Game\js\audio-synth.js
// Procedural Web Audio API Synthesizer (0 KB, Pink Noise + ±8% micro-pitch jitter)

class PostalAudioSynth {
  constructor() {
    this.ctx = null;
    this.whiteBuffer = null;
    this.pinkBuffer = null;
    this.steamNode = null;
    this.ambienceNodes = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this._buildNoiseBuffers();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _buildNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 2;
    this.whiteBuffer = this.ctx.createBuffer(1, len, sr);
    this.pinkBuffer = this.ctx.createBuffer(1, len, sr);
    const wData = this.whiteBuffer.getChannelData(0);
    const pData = this.pinkBuffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      wData[i] = white;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }

  _jitter(base) {
    return base * (0.92 + Math.random() * 0.16);
  }

  playPaper(era = "present") {
    this.init();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    src.playbackRate.value = this._jitter(1.0);

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (era === "past") {
      filter.type = "bandpass";
      filter.frequency.value = this._jitter(2900);
      filter.Q.value = 2.4;
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    } else if (era === "future") {
      filter.type = "bandpass";
      filter.frequency.value = this._jitter(1850);
      filter.Q.value = 7.5;
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    } else {
      filter.type = "lowpass";
      filter.frequency.value = this._jitter(1100);
      filter.Q.value = 0.9;
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    }

    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.16);
  }

  updateSteamHiss(progress) {
    this.init();
    if (this.muted || !this.ctx || progress <= 0) {
      this.stopSteamHiss();
      return;
    }
    if (!this.steamNode) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteBuffer;
      src.loop = true;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 3600;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.01;
      src.connect(hp).connect(gain).connect(this.ctx.destination);
      src.start();
      this.steamNode = { src, gain };
    }
    this.steamNode.gain.gain.setTargetAtTime(0.03 + progress * 0.22, this.ctx.currentTime, 0.04);
  }

  stopSteamHiss() {
    if (this.steamNode) {
      try {
        this.steamNode.src.stop();
        this.steamNode.src.disconnect();
      } catch {}
      this.steamNode = null;
    }
  }

  playEnvelopeOpen() {
    this.init();
    this.stopSteamHiss();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
    this.playPaper("past");
  }

  playStampThud() {
    this.init();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.11);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playDrawerSlide() {
    this.init();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(240, now);
    bp.frequency.linearRampToValueAtTime(380, now + 0.25);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    src.connect(bp).connect(gain).connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.26);
  }

  _playPassingCar() {
    if (this.muted || !this.ctx || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(140, now);
    lp.frequency.linearRampToValueAtTime(360, now + 1.3);
    lp.frequency.linearRampToValueAtTime(120, now + 2.8);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 1.25);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 2.8);

    src.connect(lp).connect(g).connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 2.85);
  }

  _playDistantHorn() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 850;
    lp.connect(this.ctx.destination);

    [0, 0.24].forEach((offset, idx) => {
      const dur = idx === 0 ? 0.14 : 0.26;
      const t = now + offset;
      [330, 415].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.022, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
        osc.connect(g).connect(lp);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      });
    });
  }

  _playNightBird() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const isOwl = Math.random() < 0.5;
    if (isOwl) {
      [0, 0.42].forEach((offset, idx) => {
        const t = now + offset;
        const dur = idx === 0 ? 0.25 : 0.38;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(idx === 0 ? 590 : 540, t);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 550 : 480, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.03, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      });
    } else {
      [0, 0.16].forEach((offset) => {
        const t = now + offset;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1250 + Math.random() * 200, t);
        osc.frequency.exponentialRampToValueAtTime(980, t + 0.11);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.024, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0004, t + 0.12);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    }
  }

  toggleAmbience(enable) {
    this.init();
    if (!this.ctx) return false;
    if (!enable || this.muted) {
      if (this.ambienceNodes) {
        clearInterval(this.ambienceNodes.clockTimer);
        clearInterval(this.ambienceNodes.musicTimer);
        clearTimeout(this.ambienceNodes.envTimer);
        try {
          this.ambienceNodes.rainSrc.stop();
        } catch {}
        this.ambienceNodes = null;
      }
      return false;
    }
    if (this.ambienceNodes) return true;

    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = this.pinkBuffer;
    rainSrc.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.055;
    rainSrc.connect(lp).connect(rainGain).connect(this.ctx.destination);
    rainSrc.start();

    // Master bus cho nhạc nền noir 1998 (lo-fi Rhodes + echo nhẹ)
    const musicFilter = this.ctx.createBiquadFilter();
    musicFilter.type = "lowpass";
    musicFilter.frequency.value = 1150;
    const musicGain = this.ctx.createGain();
    musicGain.gain.value = 0.16;

    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const delayFb = this.ctx.createGain();
    delayFb.gain.value = 0.28;
    const delayWet = this.ctx.createGain();
    delayWet.gain.value = 0.22;

    musicFilter.connect(musicGain);
    musicFilter.connect(delay);
    delay.connect(delayFb);
    delayFb.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(musicGain);
    musicGain.connect(this.ctx.destination);

    const playNote = (freq, startTime, dur, vol = 0.22, wave = "triangle") => {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc1.type = wave;
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 1.003, startTime);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vol, startTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(musicFilter);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + dur + 0.05);
      osc2.stop(startTime + dur + 0.05);
    };

    // Vòng hợp âm buồn ca đêm: Dm9 -> Bbmaj7 -> Gm7 -> A7
    const progression = [
      { bass: 73.42, chord: [220.0, 261.63, 329.63, 349.23], melody: [523.25, 440.0] },
      { bass: 58.27, chord: [220.0, 261.63, 293.66, 349.23], melody: [440.0, 392.0] },
      { bass: 98.00, chord: [174.61, 233.08, 293.66, 349.23], melody: [349.23, 392.0] },
      { bass: 55.00, chord: [196.00, 261.63, 277.18, 329.63], melody: [440.0, 329.63] }
    ];

    let step = 0;
    const triggerBar = () => {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const bar = progression[step % progression.length];
      step += 1;

      playNote(bar.bass, now, 3.6, 0.28, "sine");
      bar.chord.forEach((f, idx) => {
        playNote(f, now + idx * 0.06, 3.4, 0.11, "triangle");
      });
      playNote(bar.melody[0], now + 0.9, 1.5, 0.12, "sine");
      playNote(bar.melody[1], now + 2.3, 1.5, 0.1, "sine");
    };

    triggerBar();
    const musicTimer = setInterval(triggerBar, 3800);

    let tick = true;
    const clockTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.value = tick ? 950 : 720;
      tick = !tick;
      g.gain.setValueAtTime(0.015, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    }, 1000);

    const scheduleEnvEvent = () => {
      if (!this.ambienceNodes) return;
      const delayMs = 7500 + Math.random() * 8500;
      this.ambienceNodes.envTimer = setTimeout(() => {
        if (!this.muted && this.ctx && this.ambienceNodes) {
          const r = Math.random();
          if (r < 0.42) this._playPassingCar();
          else if (r < 0.72) this._playNightBird();
          else this._playDistantHorn();
        }
        scheduleEnvEvent();
      }, delayMs);
    };

    this.ambienceNodes = { rainSrc, clockTimer, musicTimer, envTimer: null };
    scheduleEnvEvent();
    return true;
  }
}

window.PostalAudioSynth = PostalAudioSynth;
