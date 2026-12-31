import { useState, useEffect } from 'react'
import cfg from './config.js'
import Fireworks from './Fireworks.jsx'
import Diary from './Diary.jsx'
import Celebration from './Celebration.jsx'
import { startSound, boom } from './sound.js'

function Photo({ src }) {
  const [bad, setBad] = useState(false)
  return bad ? <div className="empty">❤<small>{src}</small></div>
    : <img src={src} alt="" onError={() => setBad(true)} />
}

const Petals = () => <div className="petals" aria-hidden="true">
  {Array.from({ length: 22 }, (_, i) =>
    <i key={i} style={{ left: `${(i * 47) % 100}%`, animationDelay: `${-i * .7}s`, animationDuration: `${7 + (i % 5)}s` }} />)}
</div>

const popCss = `
.boom{position:fixed;left:50%;top:50%;z-index:3;pointer-events:none}
.boom b{position:absolute;font-size:28px;animation:fly 1.3s ease-out forwards}
@keyframes fly{from{transform:translate(-50%,-50%) scale(.3)}
to{transform:translate(var(--x),var(--y)) scale(1.5);opacity:0}}
.p0 button.gone{animation:vanish .4s forwards}
@keyframes vanish{to{transform:scale(2);opacity:0}}
`

const Boom = () => <div className="boom" aria-hidden="true">
  {Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2, r = 140 + (i % 4) * 80
    return <b key={i} style={{ '--x': `${Math.cos(a) * r}px`, '--y': `${Math.sin(a) * r}px` }}>
      {['❤️', '✨', '💖', '🎉', '🌸'][i % 5]}
    </b>
  })}
</div>

export default function App() {
  const [page, setPage] = useState(0)
  const [popping, setPopping] = useState(false)
  const [songDone, setSongDone] = useState(false)
  const next = () => setPage(p => p + 1)

  // Page 2 par gaana bajega, aur gaana khatam hone ke baad hi Next chalega
  useEffect(() => {
    if (page !== 2) return
    setSongDone(false)
    const song = new Audio('/romantic.mp3')
    song.volume = 0.5
    song.onended = () => setSongDone(true)
    // Agar gaana na chale (browser block ya file nahi mili), toh user atka na rahe
    song.play().catch(() => setSongDone(true))
    return () => song.pause()
  }, [page])

  const tap = () => {
    if (popping) return
    startSound()
    for (let i = 0; i < 7; i++) setTimeout(boom, i * 170)
    setPopping(true)
    setTimeout(() => { setPopping(false); setPage(1) }, 5000)
  }

  return <main>
    <style>{popCss}</style>
    {page === 0 && <Fireworks />}
    {page >= 1 && <Petals />}
    {popping && <Boom />}
    {page === 4 && <Celebration />}
    <section key={page} className={`page p${page}`}>
      {page === 0 && <button className={popping ? 'gone' : ''} onClick={tap}>Tap here</button>}
      {page === 1 && <div className="card">
        <h1>{cfg.hello.title}</h1><p>{cfg.hello.text}</p><button onClick={next}>Next ❤</button>
      </div>}
      {page === 2 && <div className="card">
        <div className="frame"><Photo src={cfg.praise.photo} /></div>
        <h1>{cfg.praise.title}</h1>
        {cfg.praise.lines.map(l => <p key={l}>{l}</p>)}
        {!songDone && <p style={{ fontSize: '.85rem', opacity: .7 }}>Listen to the song first 🎵</p>}
        <button
          onClick={next}
          disabled={!songDone}
          style={{ opacity: songDone ? 1 : .5, cursor: songDone ? 'pointer' : 'not-allowed' }}
        >Next ❤</button>
      </div>}
      {page === 3 && <Diary photos={cfg.diary} Photo={Photo} onDone={next} />}
      {page === 4 && <div className="card">
        <h1>{cfg.wish.title}</h1><p>{cfg.wish.text}</p>
      </div>}
    </section>
  </main>
}