let ctx, song, timer

export function startSound() {
  if (!ctx) ctx = new AudioContext()
  ctx.resume()
}

function note(freq, at, length, volume) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.05)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + length)
}

function playTune() {
  const chords = [
    [262, 330, 392, 523, 659, 523],
    [220, 262, 330, 440, 523, 440],
    [175, 220, 262, 349, 440, 349],
    [196, 247, 294, 392, 494, 392]
  ]
  let bar = 0
  const playBar = () => {
    const c = chords[bar++ % 4], now = ctx.currentTime + 0.05
    note(c[0] / 2, now, 2.6, 0.12)
    c.forEach((f, i) => note(f, now + i * 0.4, 1.4, 0.12))
  }
  playBar()
  timer = setInterval(playBar, 2400)
}

export function startMusic() {
  startSound()
  const s = new Audio('/romantic.mp3')
  song = s
  s.loop = true
  s.volume = 0.5
  s.play().catch(() => { if (song === s) playTune() })
}

export function stopMusic() {
  if (song) song.pause()
  song = null
  clearInterval(timer)
}

export function boom() {
  if (!ctx) return
  const len = Math.floor(ctx.sampleRate * 0.8)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  const src = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  filter.type = 'lowpass'
  filter.frequency.value = 600 + Math.random() * 900
  gain.gain.value = 0.4
  src.buffer = buf
  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start()
}