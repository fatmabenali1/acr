import { useCallback, useState } from 'react'
import { Reveal } from '../Shared.jsx'
import Lightbox from './Lightbox.jsx'
import ReviewCard from './ReviewCard.jsx'

function ReviewGallery({ screenshots, platformName }) {
  const [activeIndex, setActiveIndex] = useState(null)
  const isLightboxOpen = activeIndex !== null

  const closeLightbox = useCallback(() => setActiveIndex(null), [])
  const navigateLightbox = useCallback((direction) => {
    setActiveIndex((index) => (index + direction + screenshots.length) % screenshots.length)
  }, [screenshots.length])

  return (
    <>
      <ul className="review-gallery" aria-label={`${platformName} customer review screenshots`}>
        {screenshots.map((screenshot, index) => (
          <li className="review-gallery-item" key={screenshot.id}>
            <Reveal delay={(index % 3) * 55}>
              <ReviewCard screenshot={screenshot} onOpen={() => setActiveIndex(index)} />
            </Reveal>
          </li>
        ))}
      </ul>
      {isLightboxOpen && (
        <Lightbox
          screenshots={screenshots}
          activeIndex={activeIndex}
          onClose={closeLightbox}
          onNavigate={navigateLightbox}
        />
      )}
    </>
  )
}

export default ReviewGallery
