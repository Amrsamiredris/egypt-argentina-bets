export function playFootballEntrance(): void {
  if (typeof window === "undefined") return;

  const ctx = new AudioContext();
  const now = ctx.currentTime;

  function tone(
    freq: number,
    start: number,
    duration: number,
    type: OscillatorType = "sine",
    gain = 0.08,
  ) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function noiseBurst(start: number, duration: number, gain = 0.12) {
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    source.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    source.start(start);
    source.stop(start + duration);
  }

  // Whistle
  tone(2200, now, 0.12, "square", 0.04);
  tone(2600, now + 0.1, 0.18, "square", 0.05);

  // Kick thump
  tone(90, now + 0.28, 0.15, "triangle", 0.2);
  tone(55, now + 0.3, 0.2, "sine", 0.15);

  // Crowd cheer
  noiseBurst(now + 0.35, 1.4, 0.18);
  noiseBurst(now + 0.5, 1.1, 0.1);

  setTimeout(() => void ctx.close(), 2500);
}

export function playGoalSound(): void {
  if (typeof window === "undefined") return;

  const ctx = new AudioContext();
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.4);
  g.gain.setValueAtTime(0.15, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.55);

  setTimeout(() => void ctx.close(), 800);
}
