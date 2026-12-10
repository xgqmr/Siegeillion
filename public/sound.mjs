// Web Audio synthesis: no audio files.
export const SOUND_CUES = {
  begin: [{ from: 392, duration: .1, volume: .12, type: 'square', lowpass: 2400 }, { from: 587, duration: .16, volume: .12, type: 'square', lowpass: 2400, delay: .11 }],
  submit: [{ from: 1150, duration: .12, attack: .003, volume: .14 }],
  reject: [{ noise: true, duration: .2, lowpass: 500, volume: .2 }, { from: 150, to: 62, duration: .3, volume: .22, lowpass: 700 }],
  breach: [{ noise: true, duration: .5, lowpass: 700, sweep: 2600, volume: .12 }],
  crash: [{ noise: true, duration: .28, lowpass: 2600, sweep: 160, volume: .34 }, { from: 120, to: 38, duration: .26, volume: .36 }, { from: 70, duration: .1, volume: .12, type: 'square', lowpass: 400 }],
  hammer: [{ from: 95, to: 34, duration: .34, volume: .44 }, { noise: true, duration: .3, lowpass: 1900, sweep: 150, volume: .32 }, { from: 1480, to: 900, duration: .09, volume: .08, type: 'square', lowpass: 3200 }],
  shotgun: [{ noise: true, duration: .22, lowpass: 5200, sweep: 500, volume: .42 }, { from: 160, to: 42, duration: .2, volume: .38 }, { noise: true, duration: .05, highpass: 2000, lowpass: 7000, volume: .1, delay: .26 }],
  punch: [{ from: 130, to: 50, duration: .2, volume: .42 }, { noise: true, duration: .16, lowpass: 2200, sweep: 300, volume: .26 }, { from: 900, to: 1800, duration: .1, volume: .07, type: 'triangle' }],
  drill: [{ from: 210, to: 260, duration: .18, volume: .2, type: 'sawtooth', lowpass: 1800 }, { noise: true, duration: .24, lowpass: 3000, sweep: 400, volume: .26 }, { from: 90, to: 45, duration: .18, volume: .3 }],
  bash: [{ from: 320, to: 110, duration: .16, volume: .3, type: 'square', lowpass: 1600 }, { noise: true, duration: .24, lowpass: 1800, sweep: 200, volume: .3 }, { from: 80, to: 40, duration: .22, volume: .36 }],
  boom: [{ from: 70, to: 28, duration: .5, volume: .46 }, { noise: true, duration: .55, lowpass: 3600, sweep: 120, volume: .4 }],
  bonk: [{ from: 190, to: 90, duration: .22, volume: .4, type: 'triangle' }, { noise: true, duration: .1, lowpass: 900, volume: .18 }],
  small: [{ from: 523, duration: .14, volume: .14, type: 'triangle' }, { from: 659, duration: .2, volume: .14, type: 'triangle', delay: .1 }],
  big: [{ from: 80, to: 45, duration: .6, volume: .3 }, ...[523, 659, 784].map((from, i) => ({ from, duration: .35, volume: .13, type: 'triangle', delay: i * .1 }))],
  balright: [{ from: 330, to: 262, duration: .25, volume: .18, type: 'sawtooth', lowpass: 1400 }, { from: 247, to: 196, duration: .45, volume: .18, type: 'sawtooth', lowpass: 1200, delay: .26 }],
  legend: [{ from: 60, to: 40, duration: 1.2, volume: .34 }, ...[784, 988, 1175, 1568].map((from, i) => ({ from, duration: .7, volume: .15, type: 'triangle', lowpass: 3000, delay: i * .13 })), { noise: true, duration: 1.4, lowpass: 2500, highpass: 1200, volume: .05, delay: .3 }],
  miss: [{ from: 220, to: 52, duration: .7, volume: .2 }],
  tick: [{ from: 880, duration: .07, volume: .16 }, { from: 880, duration: .05, volume: .06, delay: .12 }],
  debrief: [...[392, 523, 659, 784].map((from, i) => ({ from, duration: .4, volume: .12, type: 'triangle', delay: i * .12 }))],
};
export class Sound {
  constructor() { this.muted = false; this.ac = null; this.master = null; }
  async init() {
    try {
      if (!this.visibilityBound) {
        this.visibilityBound = true;
        document.addEventListener('visibilitychange', () => {
          if (!this.ac) return;
          if (document.hidden && this.ac.state === 'running') this.ac.suspend().catch(() => {});
          else if (!document.hidden && !this.muted && this.ac.state === 'suspended') this.ac.resume().catch(() => {});
        });
      }
      if (!this.ac || this.ac.state === 'closed') {
        this.ac = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ac.createGain(); this.master.gain.value = this.muted ? 0 : .75;
        this.master.connect(this.ac.destination);
      }
      if (this.ac.state === 'suspended') await this.ac.resume();
    } catch { /* The game remains playable when audio is unavailable. */ }
  }
  mute(value) { this.muted = value; if (this.master) this.master.gain.setTargetAtTime(value ? 0 : .75, this.ac.currentTime, .02); }
  play(cue) {
    if (!this.ac || this.muted || this.ac.state !== 'running') return;
    const { duration = .2, volume = .15, delay = 0, attack = cue.noise ? .003 : .005 } = cue;
    const t = this.ac.currentTime + delay, gain = this.ac.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration + attack);
    gain.connect(this.master);
    let source;
    if (cue.noise) {
      source = this.ac.createBufferSource();
      const buffer = this.ac.createBuffer(1, Math.ceil(this.ac.sampleRate * (duration + .1)), this.ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      source.buffer = buffer;
    } else {
      source = this.ac.createOscillator(); source.type = cue.type || 'sine';
      source.frequency.setValueAtTime(cue.from, t);
      if (cue.to) source.frequency.exponentialRampToValueAtTime(cue.to, t + duration);
    }
    let output = source;
    if (cue.lowpass || cue.noise) {
      const filter = this.ac.createBiquadFilter(); filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cue.lowpass || 1200, t);
      if (cue.sweep) filter.frequency.exponentialRampToValueAtTime(cue.sweep, t + duration);
      output.connect(filter); output = filter;
    }
    if (cue.highpass) { const filter = this.ac.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = cue.highpass; output.connect(filter); output = filter; }
    output.connect(gain); source.start(t); source.stop(t + duration + attack + .1);
  }
  event(name) {
    if (document.hidden) return;
    if (this.ac?.state === 'suspended' && !this.muted) {
      const started = performance.now();
      this.ac.resume().then(() => { if (performance.now() - started < 250 && this.ac.state === 'running') this.event(name); }).catch(() => {});
      return;
    }
    const aliases = { copper: 'small', bronze: 'small', silver: 'small', gold: 'big', platinum: 'big', emerald: 'big', diamond: 'big', champion: 'big' };
    if (name === 'beep') {
      const variation = .9 + Math.random() * .3;
      this.play({ from: 900 * variation, duration: .06, volume: .12, type: 'square', lowpass: 3000 });
      this.play({ from: 1350 * variation, duration: .08, volume: .12, type: 'square', lowpass: 3000, delay: .08 });
      return;
    }
    for (const cue of SOUND_CUES[aliases[name] || name] || []) this.play(cue);
  }
}
