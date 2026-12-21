// audio.js — WebAudio 合成音效：夜风、冷柜嗡鸣、心跳、远处叫名、上香与撕纸（无外部文件）
export function createAudio() {
  let ctx = null, heartbeatGain = null, lastBeat = 0;
  function ensure() {
    if (ctx) return ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const hum = ctx.createOscillator(); const humGain = ctx.createGain();
      hum.frequency.value = 52; humGain.gain.value = 0.012;
      hum.connect(humGain).connect(ctx.destination); hum.start();
      heartbeatGain = ctx.createGain(); heartbeatGain.gain.value = 0;
      heartbeatGain.connect(ctx.destination);
    } catch { ctx = null; }
    return ctx;
  }
  function blip(freq, dur, gain, type = 'sine') {
    if (!ensure()) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    tearPaper() { blip(1400, 0.18, 0.05, 'sawtooth'); },
    lightIncense() { blip(660, 0.3, 0.04); setTimeout(() => blip(880, 0.4, 0.03), 120); },
    pickup() { blip(520, 0.12, 0.05); },
    distantNameCall() { blip(392, 0.7, 0.025); setTimeout(() => blip(330, 0.9, 0.02), 350); },
    knock() { blip(90, 0.15, 0.12, 'square'); },
    setHeartbeat(distance01, nowMs) {
      if (!ctx || !heartbeatGain) return;
      const closeness = 1 - Math.min(1, Math.max(0, distance01));
      heartbeatGain.gain.value = closeness * 0.10;
      const interval = 1100 - closeness * 650;
      if (nowMs - lastBeat > interval) { lastBeat = nowMs; blip(55, 0.16, 0.10 + closeness * 0.12, 'sine'); }
    },
  };
}
