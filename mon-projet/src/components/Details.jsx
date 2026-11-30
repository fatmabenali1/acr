import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { about } from '../data/about.js'
import { Reveal, SectionTitle } from './Shared.jsx'

function ExperienceStat() {
  const ref = useRef(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      observer.disconnect()
      const duration = 1300
      const start = performance.now()
      const update = (now) => {
        const progress = Math.min((now - start) / duration, 1)
        const eased = 1 - (1 - progress) ** 4
        setCount(about.stat.value * eased)
        if (progress < 1) frame = requestAnimationFrame(update)
      }
      frame = requestAnimationFrame(update)
    }, { threshold: 0.2 })

    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  const [firstCaptionLine, secondCaptionLine] = about.stat.caption.split(/,\s*/, 2)

  return (
    <div className="details-stat" ref={ref}>
      <strong>{Math.round(count)}<span> {about.stat.unit}</span></strong>
      <span>{firstCaptionLine},<br />{secondCaptionLine}</span>
    </div>
  )
}

function Details() {
  const [activeSlide, setActiveSlide] = useState(0)
  const slide = about.slides[activeSlide]
  const heading = about.heading.endsWith('.')
    ? about.heading.slice(0, -1)
    : about.heading

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % about.slides.length)
    }, 5000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <section className="details-section section-pad" id="details" aria-labelledby="details-heading">
      <div className="shell details-layout">
        <Reveal className="details-image-wrap">
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.alt}
            loading="lazy"
          />
          <span className="image-caption"><span /> {slide.caption}</span>
          <span className="detail-image-number">
            {String(activeSlide + 1).padStart(2, '0')}<span>/</span>
            {String(about.slides.length).padStart(2, '0')}
          </span>
        </Reveal>
        <Reveal className="details-copy" delay={120}>
          <span className="eyebrow">{about.label}</span>
          <SectionTitle id="details-heading">{heading}<span className="accent">.</span></SectionTitle>
          <p>{about.paragraph}</p>
          <Link className="text-link" to={about.linkHref}>
            {about.linkLabel} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <ExperienceStat />
        </Reveal>
      </div>
    </section>
  )
}

export default Details
