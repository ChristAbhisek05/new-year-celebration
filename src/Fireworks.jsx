import { useEffect, useRef } from 'react'
import { boom } from './sound.js'

export default function Fireworks() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d')
    let parts = [], rockets = [], id, t = 0
    const size = () => { c.width = innerWidth; c.height = innerHeight }
    size(); addEventListener('resize', size)
    const burst = (px, py) => {
      boom()
      const heart = Math.random() < 0.5, hue = heart ? 330 + Math.random() * 30 : Math.random() * 360
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2
        let vx, vy
        if (heart) {
          vx = (16 * Math.sin(a) ** 3) / 4
          vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 4
        } else {
          const s = 1 + Math.random() * 4
          vx = Math.cos(a) * s; vy = Math.sin(a) * s
        }
        parts.push({ x: px, y: py, vx, vy, life: 1, hue })
      }
    }
    const loop = () => {
      id = requestAnimationFrame(loop)
      x.globalCompositeOperation = 'destination-out'
      x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, c.width, c.height)
      x.globalCompositeOperation = 'lighter'
      if (t++ % 35 === 0) rockets.push({ x: c.width * (.1 + Math.random() * .8), y: c.height, top: c.height * (.12 + Math.random() * .4) })
      rockets = rockets.filter(r => {
        r.y -= 9; x.fillStyle = '#ffe9b0'; x.fillRect(r.x, r.y, 3, 8)
        if (r.y <= r.top) { burst(r.x, r.y); return false }
        return true
      })
      parts = parts.filter(p => (p.life -= .012) > 0)
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .03
        x.fillStyle = `hsla(${p.hue},100%,65%,${p.life})`
        x.beginPath(); x.arc(p.x, p.y, 2.4, 0, 7); x.fill()
      }
    }
    loop()
    return () => { cancelAnimationFrame(id); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="sky" />
}