/**
 * StudyRoom Pro - Synthetic Web Audio Engine
 * Generates focus sounds & notification chimes directly in the browser.
 * Zero external MP3 downloads, 100% offline, ultra-fast and lightweight.
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.currentSource = null;
    this.masterGain = null;
    this.currentSoundType = null;
    this.volume = 0.5;
  }

  // Initialize Web Audio Context lazily on first user interaction
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Set ambient noise volume
  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  // Play Pomodoro Session Complete / Break Chime
  playChime() {
    try {
      this.init();
      const now = this.ctx.currentTime;

      // Harmonic dual bell chime (E5: 659.25Hz, B5: 987.77Hz, E6: 1318.5Hz)
      const freqs = [659.25, 987.77, 1318.5];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);

        gain.gain.setValueAtTime(0, now + idx * 0.15);
        gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.15 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 2.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 2.6);
      });
    } catch (e) {
      console.warn('Audio chime failed:', e);
    }
  }

  // Stop currently playing ambient sound
  stopAmbient() {
    if (this.currentSource) {
      try {
        if (this.currentSource.stop) {
          this.currentSource.stop();
        } else if (this.currentSource.leftOsc) {
          this.currentSource.leftOsc.stop();
          this.currentSource.rightOsc.stop();
        }
      } catch (err) {}
      this.currentSource = null;
    }
    this.currentSoundType = null;
  }

  // Play synthesized ambient sound (rain, white, stream, binaural)
  playAmbient(type) {
    this.init();
    this.stopAmbient();

    if (!type || type === 'none') return;
    this.currentSoundType = type;

    switch (type) {
      case 'white':
        this._generateNoise(1000, 0.15);
        break;
      case 'rain':
        this._generateRain();
        break;
      case 'stream':
        this._generateStream();
        break;
      case 'binaural':
        this._generateBinaural();
        break;
      default:
        break;
    }
  }

  // Noise buffer generator (reusable 5-second seamless loop)
  _createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // Deep Focus White / Pink Filtered Noise
  _generateNoise(cutoffFreq = 800, gainLevel = 0.2) {
    const buffer = this._createNoiseBuffer();
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffFreq, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseSource.start();
    this.currentSource = noiseSource;
  }

  // Rain sound simulation (Filtered pink noise with resonance)
  _generateRain() {
    const buffer = this._createNoiseBuffer();
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.8, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, this.ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseSource.start();
    this.currentSource = noiseSource;
  }

  // Flowing gentle stream (Modulated bandpass noise)
  _generateStream() {
    const buffer = this._createNoiseBuffer();
    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, this.ctx.currentTime);

    // LFO modulator for wave pulsation
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.2, this.ctx.currentTime); // 0.2 Hz slow wave
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(150, this.ctx.currentTime);
    lfo.connect(filter.frequency);
    lfo.start();

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseSource.start();
    this.currentSource = noiseSource;
  }

  // Binaural Beat (Alpha 10Hz Focus Wave: Left 210Hz, Right 200Hz)
  _generateBinaural() {
    const merger = this.ctx.createChannelMerger(2);

    // Left channel: 210 Hz
    const leftOsc = this.ctx.createOscillator();
    leftOsc.type = 'sine';
    leftOsc.frequency.setValueAtTime(210, this.ctx.currentTime);

    // Right channel: 200 Hz
    const rightOsc = this.ctx.createOscillator();
    rightOsc.type = 'sine';
    rightOsc.frequency.setValueAtTime(200, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime); // gentle volume for tones

    leftOsc.connect(merger, 0, 0);
    rightOsc.connect(merger, 0, 1);
    merger.connect(gain);
    gain.connect(this.masterGain);

    leftOsc.start();
    rightOsc.start();

    this.currentSource = {
      leftOsc,
      rightOsc,
      stop: () => {
        try {
          leftOsc.stop();
          rightOsc.stop();
        } catch (e) {}
      }
    };
  }

  // Urgent Accountability Alarm for 11:30 PM Penalty Warning
  playWarningAlarm() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      const beeps = [0, 0.25, 0.5, 0.75];
      beeps.forEach(offset => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now + offset); // A5 warning beep
        gain.gain.setValueAtTime(0, now + offset);
        gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.02);
        gain.gain.linearRampToValueAtTime(0, now + offset + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    } catch (e) {
      console.warn('Alarm failed', e);
    }
  }

  // Achievement / Badge Unlock Fanfare
  playBadgeSound() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // C5 (523.25), E5 (659.25), G5 (783.99), C6 (1046.5)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0, now + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.2, now + i * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.65);
      });
    } catch (e) {
      console.warn('Badge sound failed', e);
    }
  }

  // Water Drink Droplet Sound
  playWaterSound() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.15);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      console.warn('Water sound failed', e);
    }
  }

  // Quiz Correct Answer Chime
  playQuizCorrect() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0, now + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.25, now + i * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.5);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.55);
      });
    } catch (e) {}
  }

  // Quiz Wrong Answer Sound
  playQuizWrong() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.3);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {}
  }
}

// Global audio engine instance
window.studyAudio = new AudioEngine();
window.soundFX = window.studyAudio;
