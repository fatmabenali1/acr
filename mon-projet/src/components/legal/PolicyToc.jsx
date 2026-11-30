import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

function PolicyToc({ sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '')
  const mobileContentsRef = useRef(null)

  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean)
    if (!targets.length) return undefined

    const updateActiveSection = () => {
      const readingLine = window.innerHeight * 0.5
      const current = targets.find((target) => {
        const bounds = target.getBoundingClientRect()
        return bounds.top <= readingLine && bounds.bottom >= readingLine
      })

      if (current) {
        setActiveId(current.id)
        return
      }

      const previous = targets.filter(
        (target) => target.getBoundingClientRect().top < readingLine,
      )
      if (previous.length) setActiveId(previous[previous.length - 1].id)
    }

    const observer = new IntersectionObserver(
      updateActiveSection,
      { rootMargin: '-48% 0px -47% 0px', threshold: 0 },
    )

    targets.forEach((target) => observer.observe(target))
    updateActiveSection()
    return () => observer.disconnect()
  }, [sections])

  const scrollToSection = (section) => {
    const target = document.getElementById(section.id)
    if (!target) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
    mobileContentsRef.current?.removeAttribute('open')
  }

  const renderLinks = () => (
    <ol className="policy-toc-list">
      {sections.map((section) => (
        <li key={section.id}>
          <button
            type="button"
            className={activeId === section.id ? 'policy-toc-link is-active' : 'policy-toc-link'}
            aria-current={activeId === section.id ? 'location' : undefined}
            onClick={() => scrollToSection(section)}
          >
            <span>{section.number}</span>
            <span>{section.title}</span>
          </button>
        </li>
      ))}
    </ol>
  )

  return (
    <>
      <aside className="policy-toc-desktop">
        <nav className="policy-toc" aria-label="Contents">
          <h2>Contents</h2>
          {renderLinks()}
        </nav>
      </aside>
      <details className="policy-toc-mobile" ref={mobileContentsRef}>
        <summary>
          <span>Contents</span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <nav aria-label="Contents">
          {renderLinks()}
        </nav>
      </details>
    </>
  )
}

export default PolicyToc
