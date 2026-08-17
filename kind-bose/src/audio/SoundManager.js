/**
 * Procedural Audio Synthesizer using Web Audio API (Version 2)
 * Generates dynamic engine revs, tyre squeals, wall crash impacts, menu clicks,
 * Nitro turbine roar, and Police siren sounds.
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.volume = 0.8;
    this.isInitialized = false;

    // Engine Audio Nodes
    this.engineOsc = null;
    this.engineSubOsc = null;
    this.engineGain = null;
    this.engineFilter = null;

    // Tyre Squeal Nodes
    this.squealSource = null;
    this.squealGain = null;

    // Nitro Sound Nodes
    this.nitroSource = null;
    this.nitroGain = null;

    // Police Siren Nodes
    this.sirenOsc = null;
    this.sirenGain = null;
    this.sirenTimer = null;
    this.isSirenActive = false;

    this.isPlayingEngine = false;
  }

  init() {
    if (this.isInitialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.ctx.destination);

    this.isInitialized = true;
    this.setupEngineSound();
    this.setupSquealSound();
    this.setupNitroSound();
    this.setupSirenSound();
  }

  ensureContext() {
    if (!this.isInitialized) {
      this.init();
    } else if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  setupEngineSound() {
    if (!this.ctx) return;

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'sine';
    this.engineSubOsc.frequency.value = 27.5;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 400;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc.connect(this.engineFilter);
    this.engineSubOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc.start();
    this.engineSubOsc.start();
  }

  setupSquealSound() {
    if (!this.ctx) return;

    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    this.squealSource = this.ctx.createBufferSource();
    this.squealSource.buffer = noiseBuffer;
    this.squealSource.loop = true;

    const squealFilter = this.ctx.createBiquadFilter();
    squealFilter.type = 'bandpass';
    squealFilter.frequency.value = 1400;
    squealFilter.Q.value = 3.0;

    this.squealGain = this.ctx.createGain();
    this.squealGain.gain.value = 0.0;

    this.squealSource.connect(squealFilter);
    squealFilter.connect(this.squealGain);
    this.squealGain.connect(this.masterGain);

    this.squealSource.start();
  }

  setupNitroSound() {
    if (!this.ctx) return;

    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    this.nitroSource = this.ctx.createBufferSource();
    this.nitroSource.buffer = noiseBuffer;
    this.nitroSource.loop = true;

    const nitroFilter = this.ctx.createBiquadFilter();
    nitroFilter.type = 'highpass';
    nitroFilter.frequency.value = 2200;

    this.nitroGain = this.ctx.createGain();
    this.nitroGain.gain.value = 0.0;

    this.nitroSource.connect(nitroFilter);
    nitroFilter.connect(this.nitroGain);
    this.nitroGain.connect(this.masterGain);

    this.nitroSource.start();
  }

  setupSirenSound() {
    if (!this.ctx) return;

    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'sine';
    this.sirenOsc.frequency.value = 600;

    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0.0;

    this.sirenOsc.connect(this.sirenGain);
    this.sirenGain.connect(this.masterGain);

    this.sirenOsc.start();
  }

  startEngine() {
    this.ensureContext();
    if (this.engineGain && this.ctx) {
      this.isPlayingEngine = true;
      this.engineGain.gain.setTargetAtTime(0.25, this.ctx.currentTime, 0.1);
    }
  }

  stopEngine() {
    if (this.engineGain && this.ctx) {
      this.isPlayingEngine = false;
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    }
    if (this.squealGain && this.ctx) {
      this.squealGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
    this.stopNitroSound();
    this.stopSirenSound();
  }

  updateEngine(rpmRatio, speedKmh, isNitroActive = false) {
    if (!this.isInitialized || !this.isPlayingEngine) return;

    const now = this.ctx.currentTime;
    let targetFreq = 55 + rpmRatio * 320;
    if (isNitroActive) targetFreq += 120; // Extra pitch surge on nitro!

    const targetSub = targetFreq * 0.5;
    const filterCutoff = 350 + rpmRatio * 1800 + (isNitroActive ? 1000 : 0);

    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.engineSubOsc.frequency.setTargetAtTime(targetSub, now, 0.05);
    this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.05);
  }

  setTireSqueal(intensity) {
    if (!this.isInitialized || !this.squealGain) return;
    const targetGain = Math.min(0.35, Math.max(0, intensity * 0.35));
    this.squealGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
  }

  setNitroActive(active) {
    if (!this.isInitialized || !this.nitroGain) return;
    const targetGain = active ? 0.3 : 0.0;
    this.nitroGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
  }

  setSirenActive(active) {
    if (!this.isInitialized || !this.sirenGain) return;

    if (active && !this.isSirenActive) {
      this.isSirenActive = true;
      this.sirenGain.gain.setTargetAtTime(0.2, this.ctx.currentTime, 0.1);

      // Alternating dual-tone siren loop
      let step = 0;
      this.sirenInterval = setInterval(() => {
        if (!this.isSirenActive || !this.ctx) return;
        const freq = step === 0 ? 900 : 600;
        this.sirenOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.08);
        step = (step + 1) % 2;
      }, 450);
    } else if (!active && this.isSirenActive) {
      this.isSirenActive = false;
      this.sirenGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.1);
      if (this.sirenInterval) clearInterval(this.sirenInterval);
    }
  }

  playImpact(severity = 1.0) {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160 * severity, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    gain.gain.setValueAtTime(0.6 * severity, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  playMenuClick() {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.06);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  playBeep(isHighPitch = false) {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(isHighPitch ? 880 : 440, now);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.21);
  }
}
