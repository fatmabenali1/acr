import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

function Lightbox({ screenshots, activeIndex, onClose, onNavigate }) {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const touchStartX = useRef(null)
  const [failedSrc, setFailedSrc] = useState(null)
  const screenshot = screenshots[activeIndex]
  const imageFailed = failedSrc === screenshot.src
  const counter = `${String(screenshot.index).padStart(2, '0')} / ${String(screenshot.total).padStart(2, '0')}`

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onNavigate(-1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNavigate(1)
      } else if (event.key === 'Tab') {
        const buttons = dialogRef.current?.querySelectorAll('button:not(:disabled)')
        if (!buttons?.length) return
        const first = buttons[0]
        const last = buttons[buttons.length - 1]

        if (!dialogRef.current.contains(document.activeElement)) {
          event.preventDefault()
          first.focus()
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
    }
  }, [onClose, onNavigate])

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) onClose()
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return
    const distance = event.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(distance) > 50) onNavigate(distance > 0 ? -1 : 1)
  }

  return (
    <div className="review-lightbox-backdrop" onClick={handleBackdropClick}>
      <div
        className="review-lightbox-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Customer review screenshot viewer"
      >
        <button
          className="review-lightbox-close"
          type="button"
          aria-label="Close review screenshot"
          onClick={onClose}
          ref={closeButtonRef}
        >
          <X size={21} aria-hidden="true" />
        </button>
        <div
          className="review-lightbox-stage"
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0].clientX
          }}
          onTouchEnd={handleTouchEnd}
        >
          <button
            className="review-lightbox-nav review-lightbox-previous"
            type="button"
            aria-label="Previous review screenshot"
            onClick={() => onNavigate(-1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          {imageFailed ? (
            <div className="review-lightbox-fallback">Image unavailable</div>
          ) : (
            <img
              className="review-lightbox-image"
              src={screenshot.src}
              alt={screenshot.alt}
              decoding="async"
              onError={() => setFailedSrc(screenshot.src)}
            />
          )}
          <button
            className="review-lightbox-nav review-lightbox-next"
            type="button"
            aria-label="Next review screenshot"
            onClick={() => onNavigate(1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </div>
        <div className="review-lightbox-footer" aria-live="polite">
          <span className="review-platform-tag">{screenshot.platform.toUpperCase()}</span>
          <span>{counter}</span>
        </div>
      </div>
    </div>
  )
}

export default Lightbox
