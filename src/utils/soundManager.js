// Sound Manager using Web Audio API
class SoundManager {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
    this.volume = 0.3;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return this;
  }

  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  // Create oscillator-based sounds
  playTone(frequency, duration, type = 'sine', gainValue = this.volume) {
    if (!this.enabled || !this.audioContext) return;
    
    this.resume();
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(gainValue, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  // Click sound - soft mechanical click
  playClick() {
    this.playTone(800, 0.05, 'square', this.volume * 0.3);
  }

  // Coin sound - metallic ping
  playCoin() {
    this.playTone(1200, 0.15, 'sine', this.volume * 0.4);
    setTimeout(() => this.playTone(1600, 0.1, 'sine', this.volume * 0.2), 50);
  }

  // Peg hit sound - soft tick
  playPegHit() {
    this.playTone(400, 0.03, 'triangle', this.volume * 0.15);
  }

  // Combo sound - ascending tones
  playCombo(comboLevel = 1) {
    const baseFreq = 600 + (comboLevel * 100);
    this.playTone(baseFreq, 0.1, 'sine', this.volume * 0.5);
    setTimeout(() => this.playTone(baseFreq * 1.25, 0.1, 'sine', this.volume * 0.4), 80);
    setTimeout(() => this.playTone(baseFreq * 1.5, 0.15, 'sine', this.volume * 0.3), 160);
  }

  // Golden fever sound - exciting tones
  playGoldenFever() {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        this.playTone(800 + (i * 200), 0.2, 'sine', this.volume * 0.4);
      }, i * 100);
    }
  }

  // Prestige sound - epic ascending
  playPrestige() {
    const notes = [400, 500, 600, 800, 1000, 1200];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.3, 'sine', this.volume * 0.5), i * 150);
    });
  }

  // Purchase sound
  playPurchase() {
    this.playTone(600, 0.1, 'sine', this.volume * 0.4);
    setTimeout(() => this.playTone(800, 0.15, 'sine', this.volume * 0.3), 100);
  }

  // Error sound
  playError() {
    this.playTone(200, 0.15, 'square', this.volume * 0.3);
  }

  // Drop ball sound
  playDrop() {
    this.playTone(300, 0.08, 'sine', this.volume * 0.3);
  }
}

export const soundManager = new SoundManager();
