/**
 * Dynamic Audio Synthesizer for RP FRONTLINE: BLACK STORM
 * Built using Web Audio API for zero-dependency AAA realistic sound effects
 * (Gunshots, Silenced shots, Explosions, Bullet impacts, Footsteps, Reload clicks, Vehicle engines, Radio chatter, Music)
 */
export class SoundSynthesizer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.volume = 0.8;
    this.isMuted = false;
    this.engineOsc = null;
    this.heliOsc = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1.0;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.5;
      this.musicGain.connect(this.masterGain);
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = val;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  // --- 1. WEAPON GUNSHOT SYNTHESIZERS ---
  playGunshot(weaponType = 'viper', isSilenced = false) {
    if (!this.ctx) this.init();
    this.resume();

    const t = this.ctx.currentTime;
    
    // Create white noise buffer for gunshot explosion
    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    const noiseGain = this.ctx.createGain();

    // Pitch / Transient Oscillator for initial gun punch
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();

    if (isSilenced) {
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(800, t);
      noiseGain.gain.setValueAtTime(0.4, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.08);
      oscGain.gain.setValueAtTime(0.3, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);

      osc.connect(oscGain);
      oscGain.connect(this.sfxGain);

      noise.start(t);
      noise.stop(t + 0.12);
      osc.start(t);
      osc.stop(t + 0.08);
      return;
    }

    // Unsilenced weapons profile
    switch (weaponType) {
      case 'apex': // Heavy Sniper Rifle
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(1200, t);
        noiseFilter.frequency.exponentialRampToValueAtTime(300, t + 0.35);
        noiseGain.gain.setValueAtTime(1.0, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.25);
        oscGain.gain.setValueAtTime(0.9, t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        break;

      case 'spectre': // SMG
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.setValueAtTime(1000, t);
        noiseFilter.frequency.exponentialRampToValueAtTime(200, t + 0.12);
        noiseGain.gain.setValueAtTime(0.6, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(60, t + 0.08);
        oscGain.gain.setValueAtTime(0.5, t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        break;

      case 'havoc': // Shotgun
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(3000, t);
        noiseFilter.frequency.exponentialRampToValueAtTime(200, t + 0.3);
        noiseGain.gain.setValueAtTime(1.2, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        osc.type = 'square';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.2);
        oscGain.gain.setValueAtTime(0.8, t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        break;

      case 'titan': // LMG
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(1500, t);
        noiseGain.gain.setValueAtTime(0.85, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, t);
        osc.frequency.exponentialRampToValueAtTime(50, t + 0.15);
        oscGain.gain.setValueAtTime(0.7, t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        break;

      case 'viper': // Assault Rifle (default)
      default:
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(2500, t);
        noiseFilter.frequency.exponentialRampToValueAtTime(400, t + 0.2);
        noiseGain.gain.setValueAtTime(0.8, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
        oscGain.gain.setValueAtTime(0.6, t);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        break;
    }

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + 0.4);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  // --- 2. HEAVY EXPLOSION SYNTHESIZER ---
  playExplosion(isDistant = false) {
    if (!this.ctx) this.init();
    this.resume();

    const t = this.ctx.currentTime;
    const dur = isDistant ? 1.5 : 2.2;

    // Sub-bass thump
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, t);
    subOsc.frequency.exponentialRampToValueAtTime(20, t + 0.5);

    subGain.gain.setValueAtTime(isDistant ? 0.5 : 1.2, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    // Blast rumble noise
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.4));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(isDistant ? 400 : 1200, t);
    noiseFilter.frequency.exponentialRampToValueAtTime(80, t + dur);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(isDistant ? 0.4 : 1.0, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    subOsc.start(t);
    subOsc.stop(t + dur);
    noise.start(t);
    noise.stop(t + dur);
  }

  // --- 3. RELOAD SOUND SYNTHESIZER ---
  playReload() {
    if (!this.ctx) this.init();
    this.resume();
    const t = this.ctx.currentTime;

    // Click 1: Mag ejection (t + 0.05)
    this.playClick(t + 0.05, 800, 0.05);
    // Click 2: Fresh mag insert (t + 0.5)
    this.playClick(t + 0.5, 1200, 0.08);
    // Click 3: Bolt slide / rack (t + 0.85)
    this.playClick(t + 0.85, 1800, 0.12);
  }

  playClick(time, freq, duration) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  // --- 4. BULLET IMPACT & WHIZ ---
  playHitSound(isHeadshot = false) {
    if (!this.ctx) this.init();
    this.resume();
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isHeadshot ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isHeadshot ? 1600 : 900, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.08);

    gain.gain.setValueAtTime(isHeadshot ? 0.6 : 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  // --- 5. FOOTSTEP SYNTHESIZER ---
  playFootstep(surface = 'concrete', isSprint = false) {
    if (!this.ctx) this.init();
    this.resume();
    const t = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(surface === 'metal' ? 800 : 350, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isSprint ? 0.35 : 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + 0.08);
  }

  // --- 6. RADIO CHATTER ---
  playRadioChatter() {
    if (!this.ctx) this.init();
    this.resume();
    const t = this.ctx.currentTime;

    this.playClick(t, 2200, 0.05);

    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin(i * 0.05);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + 0.4);
  }

  // --- 7. INTRO FANFARE & AMBIENT WAR SOUNDTRACK ---
  playIntroAmbience() {
    if (!this.ctx) this.init();
    this.resume();
    const t = this.ctx.currentTime;

    // Deep synth drone
    const drone = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    drone.type = 'sawtooth';
    drone.frequency.setValueAtTime(55, t);
    drone.frequency.exponentialRampToValueAtTime(45, t + 4.0);

    droneGain.gain.setValueAtTime(0.001, t);
    droneGain.gain.linearRampToValueAtTime(0.3, t + 1.5);
    droneGain.gain.exponentialRampToValueAtTime(0.001, t + 5.0);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.linearRampToValueAtTime(800, t + 2.5);

    drone.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.musicGain);

    drone.start(t);
    drone.stop(t + 5.0);
  }
}
