import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { reviewPlatforms } from '../../data/reviews.js'

function ReviewSummary({ activePlatform }) {
  return (
    <ul className="review-summary-list" aria-label="Review platform ratings">
      {reviewPlatforms.map((platform) => {
        const hasRating = Boolean(platform.rating)
        const value = hasRating ? platform.rating : String(platform.screenshots.length)
        const caption = hasRating ? platform.caption : 'SCREENSHOTS'

        return (
          <li key={platform.slug}>
            <Link
              className={`review-summary-card ${activePlatform === platform.slug ? 'is-active' : ''}`}
              to={`/reviews/${platform.slug}`}
              aria-label={`See ${platform.name} reviews`}
            >
              <Star size={16} fill="currentColor" aria-hidden="true" />
              <strong>
                {value}
                {platform.scale && <small>{platform.scale}</small>}
              </strong>
              <span>{caption}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default ReviewSummary
