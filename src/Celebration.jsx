import { useEffect, useState } from 'react'
import Fireworks from './Fireworks.jsx'

const css = `
.party{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:3}
.party i,.party b,.party s{position:absolute;font-style:normal;text-decoration:none}
.party i{top:-20px;width:9px;height:16px;animation:drop linear infinite}
.party b{bottom:-80px;font-size:52px;animation:rise linear infinite}
.party s{font-size:30px;animation:pop 1.4s ease-out forwards}
@keyframes drop{to{transform:translateY(110vh) rotate(720deg)}}
@keyframes rise{to{transform:translate(40px,-120vh)}}
@keyframes pop{from{transform:translate(-50%,-50%) scale(.3)}
to{transform:translate(var(--x),var(--y)) scale(1.3);opacity:0}}
`

export default function Celebration() {
  const [booms, setBooms] = useState([])

  useEffect(() => {
    let id = 0
    const add = (x, y) => {
      const key = ++id
      setBooms(b => [...b.slice(-5), { key, x, y }])
    }
    const click = e => add(e.clientX, e.clientY)
    add(innerWidth / 2, innerHeight / 2)
    const timer = setInterval(() => add(Math.random() * innerWidth, Math.random() * innerHeight * .7), 1500)
    addEventListener('click', click)
    return () => { clearInterval(timer); removeEventListener('click', click) }
  }, [])

  return <>
    <Fireworks /><Fireworks />
    <style>{css}</style>
    <div className="party" aria-hidden="true">
      {Array.from({ length: 70 }, (_, n) =>
        <i key={n} style={{ left: `${(n * 37) % 100}%`, background: `hsl(${n * 47},90%,62%)`,
          animationDuration: `${3 + (n % 5)}s`, animationDelay: `${-n * .23}s` }} />)}
      {Array.from({ length: 12 }, (_, n) =>
        <b key={n} style={{ left: `${(n * 29) % 96}%`, animationDuration: `${7 + (n % 4)}s`,
          animationDelay: `${n * .5}s` }}>🎈</b>)}
      {booms.map(o => Array.from({ length: 24 }, (_, n) => {
        const a = n / 24 * Math.PI * 2, r = 90 + (n % 3) * 70
        return <s key={`${o.key}-${n}`} style={{ left: o.x, top: o.y,
          '--x': `${Math.cos(a) * r}px`, '--y': `${Math.sin(a) * r}px` }}>
          {['❤️', '✨', '🎉', '💖', '🌸', '🥳'][n % 6]}</s>
      }))}
    </div>
  </>
}