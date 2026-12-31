import { useState, useEffect } from 'react'

const css = `
.wrap{width:min(860px,100%,calc((100dvh - 60px) * 4 / 3))}
.book{position:relative;width:100%;aspect-ratio:4/3;perspective:2200px;transition:transform 1.2s ease}
.book.closed{transform:translateX(-25%)}
.base,.leaf3{position:absolute;top:0;left:50%;width:50%;height:100%;cursor:pointer}
.leaf3{transform-origin:left center;transform-style:preserve-3d;transition:transform 1.3s cubic-bezier(.45,.05,.25,1),z-index 0s .5s}
.leaf3.turned{transform:rotateY(-180deg)}
.face,.base{display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;padding:6%;overflow:hidden;color:#6b1736;background:#fdf1e7;border-radius:0 14px 14px 0;box-shadow:inset 30px 0 30px -24px #0007,0 12px 30px #0006}
.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.face.back{transform:rotateY(180deg);border-radius:14px 0 0 14px;box-shadow:inset -30px 0 30px -24px #0007,0 12px 30px #0006}
.face.hard{background:linear-gradient(135deg,#b32456,#6e0f31);color:#fff0f5;border-left:14px solid #4d0a22;justify-content:center}
.big{font-size:3.5rem}
.photo{position:relative;width:82%;height:42%;background:#fff;padding:6px 6px 16px;box-shadow:0 5px 12px #0004;rotate:-4deg}
.photo:nth-child(2){rotate:4deg}
.photo::before{content:'';position:absolute;top:-9px;left:36%;width:28%;height:18px;background:#f4a6bfaa}
.photo span{position:absolute;right:-8px;bottom:-8px;font-size:1.6rem}
.secret{margin:auto;position:relative;z-index:1}
.secret input{width:100%;max-width:240px;align-self:center;margin-top:16px;padding:10px;border-radius:30px;border:0;text-align:center;font:700 1rem Quicksand,sans-serif}
.rose{width:200px;height:240px;margin:auto;border:6px solid #fff;border-radius:16px;overflow:hidden}
.fall{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.fall-item{position:absolute;top:-140px;opacity:.85;animation:fallDown linear infinite}
.fall-item img{width:100%;height:auto;display:block;border-radius:8px;border:3px solid #fff;box-shadow:0 4px 10px #0005}
@keyframes fallDown{to{transform:translateY(115vh) rotate(360deg)}}
.burst{position:fixed;width:0;height:0;z-index:2;pointer-events:none}
.burst s{position:absolute;left:0;top:0;text-decoration:none;font-size:26px;animation:heartPop 1.4s ease-out forwards}
@keyframes heartPop{
  from{transform:translate(-50%,-50%) scale(.3);opacity:1}
  to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.3);opacity:0}
}
.next-btn{margin-top:14px}
.song-hint{font-size:.85rem;opacity:.7}
`

const hearts = ['❤️', '💖', '💗', '💕', '🌹', '💘']

const playChime = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const notes = [523, 659, 784, 1047, 784, 1047]
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = ctx.currentTime + i * 0.28
      osc.type = 'sine'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.22, t + 0.06)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 1.5)
    })
    setTimeout(() => ctx.close(), 4000)
  } catch {}
}

const Falling = ({ photos, Photo }) => {
  if (!photos || photos.length === 0) return null
  return <div className="fall" aria-hidden="true">
    {Array.from({ length: 14 }, (_, i) => (
      <div key={i} className="fall-item" style={{
        left: `${(i * 37) % 100}%`,
        width: `${70 + (i % 3) * 20}px`,
        animationDuration: `${8 + (i % 5)}s`,
        animationDelay: `${-i * 0.9}s`
      }}>
        <Photo src={photos[i % photos.length]} />
      </div>
    ))}
  </div>
}

export default function Diary({ photos, Photo, onDone }) {
  const [turned, setTurned] = useState(0)
  const [lock, setLock] = useState('book')
  const [name, setName] = useState('')
  const [wrong, setWrong] = useState(false)
  const [bursts, setBursts] = useState([])
  const [songDone, setSongDone] = useState(false)

  useEffect(() => {
    if (turned === 1) playChime()
  }, [turned])

  // Rose page khulne par song bajega; jab tak khatam na ho, Next kaam nahi karega
  useEffect(() => {
    if (lock !== 'open') return
    setSongDone(false)
    const song = new Audio('/rose-song.mp3')
    song.volume = 0.5
    song.onended = () => setSongDone(true)
    song.play().catch(() => setSongDone(true))
    return () => song.pause()
  }, [lock])

  useEffect(() => {
    if (lock !== 'open') return
    let id = 0
    const add = (x, y) => {
      const key = ++id
      setBursts(b => [...b.slice(-4), { key, x, y }])
      setTimeout(() => setBursts(b => b.filter(o => o.key !== key)), 1500)
    }
    const timer = setInterval(
      () => add(Math.random() * innerWidth, Math.random() * innerHeight * 0.8),
      1200
    )
    const click = e => add(e.clientX, e.clientY)
    addEventListener('click', click)
    return () => {
      clearInterval(timer)
      removeEventListener('click', click)
      setBursts([])
    }
  }, [lock])

  const check = () => {
    const n = name.toLowerCase().replace(/\s/g, '')
    if (/abh?i+s+h?e+k|अभिषेक/.test(n)) setLock('open')
    else setWrong(true)
  }

  if (lock === 'ask') return <div className="card secret">
    <style>{css}</style>
    <div className="big">🔒</div>
    <h1>Who are you thinking about?</h1>
    <p>Tell me the truth 🙈</p>
    <input value={name} placeholder="Type the name..." autoFocus
      onChange={e => { setName(e.target.value); setWrong(false) }}
      onKeyDown={e => e.key === 'Enter' && check()} />
    {wrong && <p>Hmm, tell me the truth 🥺</p>}
    <button onClick={check}>Unlock 💖</button>
  </div>

  if (lock === 'open') return <>
    <Falling photos={photos} Photo={Photo} />
    {bursts.map(o => <div key={o.key} className="burst" style={{ left: o.x, top: o.y }}>
      {Array.from({ length: 16 }, (_, n) => {
        const a = (n / 16) * Math.PI * 2
        const r = 90 + (n % 3) * 50
        return <s key={n} style={{
          '--x': `${Math.cos(a) * r}px`,
          '--y': `${Math.sin(a) * r}px`
        }}>{hearts[n % hearts.length]}</s>
      })}
    </div>)}
    <div className="card secret">
      <style>{css}</style>
      <div className="rose"><Photo src="/photos/rose.jpeg" /></div>
      <p>This rose is more than just a flower. It holds all the things I could never say. One smile from you makes my whole day bloom.</p>
      <h1>I love you ❤️</h1>
      <p>as a friend 🤗</p>
      {!songDone && <p className="song-hint">Listen to the song first 🎵</p>}
      <button
        className="next-btn"
        onClick={onDone}
        disabled={!songDone}
        style={{ opacity: songDone ? 1 : .5, cursor: songDone ? 'pointer' : 'not-allowed' }}
      >Next ❤</button>
    </div>
  </>

  const pages = []
  for (let i = 0; i < photos.length; i += 2) pages.push(photos.slice(i, i + 2))
  const faces = ['cover', ...pages, 'end']
  if (faces.length % 2) faces.push('blank')
  const total = faces.length / 2

  const show = f => {
    if (f === 'cover') return <><div className="big">🌹</div><h1>Memories of 2026</h1><p>Tap to open 💖</p></>
    if (f === 'end') return <><div className="big">💖</div><h1>Keep smiling</h1></>
    if (f === 'blank') return <div className="big">🌹</div>
    return f.map(p => <div className="photo" key={p}><Photo src={p} /><span>🌹</span></div>)
  }

  return <div className="wrap">
    <style>{css}</style>
    <div className={`book ${turned === 0 ? 'closed' : ''}`}>
      <div className="base" onClick={() => setLock('ask')}>
        <div className="big">🔒</div><p>There is a secret, tap here</p>
      </div>
      {Array.from({ length: total }, (_, i) => {
        const done = i < turned
        return <div key={i} className={`leaf3 ${done ? 'turned' : ''}`}
          style={{ zIndex: done ? i + 1 : total - i }}
          onClick={() => setTurned(done ? i : i + 1)}>
          <div className={`face ${i === 0 ? 'hard' : ''}`}>{show(faces[i * 2])}</div>
          <div className="face back">{show(faces[i * 2 + 1])}</div>
        </div>
      })}
    </div>
  </div>
}