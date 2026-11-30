import { useEffect, useRef, useState } from 'react'
import { stats } from '../data/stats.js'
import { Reveal, SectionTitle } from './Shared.jsx'

function StatCard({ stat, animate }) {
  const [count, setCount] = useState(0)
  const Icon = stat.icon
  const countTarget = typeof stat.value === 'number'
    ? stat.value
    : /^\d+\+$/.test(stat.value)
      ? Number(stat.value.slice(0, -1))
      : null

  useEffect(() => {
    if (!animate || countTarget === null) return undefined
    const duration = 1300
    const start = performance.now()
    let frame
    const update = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 4
      setCount(countTarget * eased)
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [animate, countTarget])

  const displaySuffix = typeof stat.value === 'string' && stat.value.endsWith('+') ? '+' : ''
  const displayed = countTarget === null
    ? stat.value
    : `${Math.round(count).toLocaleString('en-US')}${displaySuffix}`

  return (
    <div className="stat-card">
      <Icon className="stat-icon" size={20} strokeWidth={1.5} aria-hidden="true" />
      <div className="stat-number">
        <span className={countTarget === null && animate ? 'stat-value-fade-in' : ''}>{displayed}</span>
        {stat.unit && <span className="stat-unit"> {stat.unit}</span>}
      </div>
      <span className="stat-label">{stat.label}</span>
    </div>
  )
}

function Stats() {
  const ref = useRef(null)
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setAnimate(true)
        observer.disconnect()
      }
    }, { threshold: 0.2 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="stats-section section-pad" id="performance" aria-labelledby="stats-heading" ref={ref}>
      <div className="shell">
        <Reveal className="stats-heading">
          <SectionTitle id="stats-heading" eyebrow="Service with intent">Reliable by design<span className="accent">.</span></SectionTitle>
          <span className="section-index">FACTS / 01</span>
        </Reveal>
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 70}>
              <StatCard stat={stat} animate={animate} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Stats
