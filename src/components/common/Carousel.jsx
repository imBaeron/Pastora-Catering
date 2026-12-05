import { useState, useEffect } from 'react'
import { SLIDES } from '../../data/menu'
import { pic } from '../../utils/placeholders'

export default function Carousel() {
  const [i, setI] = useState(0)
  const n = SLIDES.length
  useEffect(() => {
    const t = setInterval(() => setI(x => (x + 1) % n), 5000)
    return () => clearInterval(t)
  }, [n])
  return (
    <div className="car">
      <div className="trk" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map(([name, c, src]) => (
          <div className="slide" key={name}>
            <img src={pic(name, c, src)} alt={name} />
            <div className="cap"><b>{name}</b></div>
          </div>
        ))}
      </div>
      <button className="ar l" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous">‹</button>
      <button className="ar r" onClick={() => setI((i + 1) % n)} aria-label="Next">›</button>
      <div className="dots">{SLIDES.map((_, k) => <i key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</div>
    </div>
  )
}
