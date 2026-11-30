import { Link } from 'react-router-dom'
import { allReviewScreenshots, reviewPlatforms } from '../../data/reviews.js'

const tabSlugs = ['google', 'tripadvisor', 'trustpilot', 'facebook', 'review-centre']

function PlatformTabs({ activePlatform }) {
  const tabs = [
    { slug: 'all', name: 'All', count: allReviewScreenshots.length, href: '/reviews' },
    ...tabSlugs.map((slug) => {
      const platform = reviewPlatforms.find((item) => item.slug === slug)
      return {
        slug,
        name: platform.name,
        count: platform.screenshots.length,
        href: `/reviews/${platform.slug}`,
      }
    }),
  ]

  return (
    <nav className="reviews-platform-nav" aria-label="Review platforms">
      <ul className="reviews-platform-tabs">
        {tabs.map((tab) => {
          const isActive = tab.slug === activePlatform
          return (
            <li key={tab.slug}>
              <Link
                className={`reviews-platform-tab ${isActive ? 'is-active' : ''}`}
                to={tab.href}
                aria-current={isActive ? 'page' : undefined}
              >
                {tab.name} ({tab.count})
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default PlatformTabs
