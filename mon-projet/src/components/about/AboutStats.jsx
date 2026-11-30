import { useEffect, useRef, useState } from 'react'
import { aboutPage } from '../../data/aboutPage.js'
import { Reveal, SectionTitle } from '../Shared.jsx'

function AboutStatCard({ stat, animate }) {
  const [count, setCount] = useState(0)
  const Icon = stat.icon
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!animate || reducedMotion || typeof stat.value !== 'number') return undefined

    const duration = 1300
    const start = performance.now()
    let frame
    const update = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 4
      setCount(stat.value * eased)
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [animate, reducedMotion, stat.value])

  const value = typeof stat.value === 'number'
    ? (reducedMotion ? stat.value : count).toFixed(Number.isInteger(stat.value) ? 0 : 1)
    : stat.value

  return (
    <article className="stat-card about-stat-card">
      <Icon className="stat-icon" size={20} strokeWidth={1.5} aria-hidden="true" />
      <div className="stat-number">
        <span className={typeof stat.value !== 'number' && animate ? 'stat-value-fade-in' : ''}>
          {value}
        </span>
        {stat.unit && <span className="stat-unit"> {stat.unit}</span>}
      </div>
      <span className="stat-label">{stat.label}</span>
    </article>
  )
}

function AboutStats() {
  const gridRef = useRef(null)
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    const node = gridRef.current
    if (!node) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setAnimate(true)
      observer.disconnect()
    }, { threshold: 0.2 })

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="about-results" aria-labelledby="about-results-heading">
      <Reveal className="about-section-heading">
        <SectionTitle id="about-results-heading">
          RESULTS SPEAK FOR THEMSELVES<span className="accent">.</span>
        </SectionTitle>
      </Reveal>
      <ul className="about-stats-grid" ref={gridRef} aria-label="Customer ratings">
        {aboutPage.stats.map((stat, index) => (
          <li key={stat.label}>
            <Reveal className="about-stat-reveal" delay={index * 65}>
              <AboutStatCard stat={stat} animate={animate} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default AboutStats
