// Web Audio API Synthesizer for The Chrono Post (Phase 4)
// 0 external audio files required — procedural paper, steam, stamp, drawer, rain & clock.

const ChronoAudio = (function () {
  let ctx = null;
  let noiseBuffer = null;
  let steamSource = null;
  let steamGain = null;

  let ambienceOn = false;
  let rainSource = null;
  let rainGain = null;
  let clockTimer = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const length = ctx.sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function playNoiseBurst({ freq = 1400, q = 1.2, duration = 0.14, gainVal = 0.18, filterType = "bandpass" }) {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;

    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, c.currentTime);
    filter.Q.setValueAtTime(q, c.currentTime);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainVal, c.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);

    src.start(c.currentTime);
    src.stop(c.currentTime + duration + 0.02);
  }

  function playPaperRustle(era) {
    if (era === "past") {
      // Dry, brittle 1992-93 paper
      playNoiseBurst({ freq: 2400, q: 1.6, duration: 0.13, gainVal: 0.16 });
    } else if (era === "future") {
      // Cool, thin 2004 archive paper
      playNoiseBurst({ freq: 3100, q: 2.0, duration: 0.15, gainVal: 0.13 });
    } else {
      // Crisp 1998 present paper
      playNoiseBurst({ freq: 1200, q: 1.0, duration: 0.15, gainVal: 0.15 });
    }
  }

  function startSteamHiss() {
    const c = ensureContext();
    if (!c || !noiseBuffer || steamSource) return;

    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1900, c.currentTime);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, c.currentTime);
    gain.gain.linearRampToValueAtTime(0.11, c.currentTime + 0.35);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(c.currentTime);

    steamSource = src;
    steamGain = gain;
  }

  function stopSteamHiss() {
    if (!ctx || !steamSource || !steamGain) return;
    try {
      steamGain.gain.cancelScheduledValues(ctx.currentTime);
      steamGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      steamSource.stop(ctx.currentTime + 0.1);
    } catch {}
    steamSource = null;
    steamGain = null;
  }

  function playEnvelopeOpen() {
    stopSteamHiss();
    playNoiseBurst({ freq: 1700, q: 0.9, duration: 0.22, gainVal: 0.2 });
  }

  function playStampThud() {
    const c = ensureContext();
    if (!c) return;

    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(155, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(42, c.currentTime + 0.09);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.32, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.11);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.12);

    playNoiseBurst({ freq: 800, q: 0.8, duration: 0.05, gainVal: 0.14 });
  }

  function playDrawerSlide() {
    playNoiseBurst({ freq: 420, q: 1.5, duration: 0.22, gainVal: 0.18, filterType: "lowpass" });
  }

  function playClockTick(isTock) {
    const c = ensureContext();
    if (!c) return;
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(isTock ? 980 : 1240, c.currentTime);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.035, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.025);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.03);
  }

  function toggleAmbience() {
    const c = ensureContext();
    if (!c || !noiseBuffer) return false;

    ambienceOn = !ambienceOn;
    if (ambienceOn) {
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(750, c.currentTime);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.045, c.currentTime + 0.6);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(c.currentTime);

      rainSource = src;
      rainGain = gain;

      let tock = false;
      clockTimer = setInterval(() => {
        if (ambienceOn) {
          playClockTick(tock);
          tock = !tock;
        }
      }, 1000);
    } else {
      if (rainSource && rainGain) {
        try {
          rainGain.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.2);
          rainSource.stop(c.currentTime + 0.25);
        } catch {}
      }
      rainSource = null;
      rainGain = null;
      clearInterval(clockTimer);
      clockTimer = null;
    }
    return ambienceOn;
  }

  return {
    playPaperRustle,
    startSteamHiss,
    stopSteamHiss,
    playEnvelopeOpen,
    playStampThud,
    playDrawerSlide,
    toggleAmbience
  };
})();
