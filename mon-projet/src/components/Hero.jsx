import { ArrowDown, ArrowRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { heroClock } from '../data/heroClock.js'
import { heroStats } from '../data/heroStats.js'
import { useAthensTime } from '../hooks/useAthensTime.js'

function Hero() {
  const { time, date, zone, isAfterHours } = useAthensTime()
  const statusLabel = isAfterHours ? heroClock.afterHoursLabel : heroClock.standardHoursLabel

  return (
    <section className="hero" id="models" aria-labelledby="hero-title">
      <div className="hero-image" role="img" aria-label="Dark performance coupe speeding along a road" />
      <div className="hero-shade" />
      <div className="hero-grid shell">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow"><span className="status-dot" /> Premium car rental in Athens</span>
          <h1 id="hero-title">DRIVE ATHENS.<br />YOUR WAY<span className="accent">.</span></h1>
          <p className="hero-subtitle">ACR CAR RENTAL. <span>PURE DRIVING FREEDOM.</span></p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/quote">
              Request a Quote <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="button button-ghost" to="/fleet">View Our Fleet</Link>
          </div>
        </div>
        <div className="hero-side-stats" aria-label="Rental service highlights">
          {heroStats.map((stat) => (
            <div key={stat.label}>
              <span>{stat.label}</span>
              <strong>{stat.value}{stat.unit && <i> {stat.unit}</i>}</strong>
            </div>
          ))}
        </div>
        <section className="lap-card" aria-label="Current time in Athens, Greece">
          <div className="lap-icon"><Clock size={19} aria-hidden="true" /></div>
          <div className="lap-content">
            <span className="lap-label">{heroClock.label}</span>
            <time className="lap-time" dateTime={time === '--:--:--' ? undefined : time}>{time}</time>
            <div className={`lap-status${isAfterHours ? ' is-after-hours' : ''}`}>
              <span className="lap-status-dot" aria-hidden="true" />
              {statusLabel}
            </div>
          </div>
          <div className="lap-tag"><span>{date}</span><span>{zone}</span></div>
        </section>
        <a className="scroll-cue" href="#performance">
          <span>Scroll to discover</span><ArrowDown size={15} aria-hidden="true" />
        </a>
        <div className="hero-index"><span>01</span> / 06</div>
      </div>
    </section>
  )
}

export default Hero
