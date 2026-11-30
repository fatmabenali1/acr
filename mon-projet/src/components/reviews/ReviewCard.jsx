import { useState } from 'react'
import { ZoomIn } from 'lucide-react'

function ReviewCard({ screenshot, onOpen }) {
  const [imageState, setImageState] = useState('loading')

  const counter = `${String(screenshot.index).padStart(2, '0')} / ${String(screenshot.total).padStart(2, '0')}`

  return (
    <button
      className="review-gallery-card"
      type="button"
      onClick={onOpen}
      aria-label={`Open ${screenshot.platform} customer review screenshot ${screenshot.index}`}
    >
      <span
        className={`review-gallery-image-wrap ${imageState === 'loaded' ? 'is-loaded' : ''}`}
        aria-busy={imageState === 'loading'}
      >
        {imageState === 'error' ? (
          <span className="review-image-fallback">Image unavailable</span>
        ) : (
          <>
            {imageState === 'loading' && <span className="review-image-skeleton" aria-hidden="true" />}
            <img
              className={`review-gallery-image ${imageState === 'loaded' ? 'is-loaded' : ''}`}
              src={screenshot.src}
              alt={screenshot.alt}
              loading="lazy"
              decoding="async"
              onLoad={() => setImageState('loaded')}
              onError={() => setImageState('error')}
            />
          </>
        )}
        <span className="review-gallery-zoom" aria-hidden="true">
          <ZoomIn size={17} />
        </span>
      </span>
      <span className="review-gallery-footer">
        <span className="review-platform-tag">{screenshot.platform.toUpperCase()}</span>
        <span className="review-gallery-counter">{counter}</span>
      </span>
    </button>
  )
}

export default ReviewCard
