import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import PlatformTabs from '../components/reviews/PlatformTabs.jsx'
import ReviewGallery from '../components/reviews/ReviewGallery.jsx'
import ReviewSummary from '../components/reviews/ReviewSummary.jsx'
import { Reveal } from '../components/Shared.jsx'
import { allReviewScreenshots, reviews } from '../data/reviews.js'

function ReviewsPage() {
  const { platform } = useParams()
  const platformData = platform ? reviews[platform] : null

  if (platform && !platformData) {
    return (
      <section className="reviews-page" aria-labelledby="reviews-not-found-heading">
        <div className="reviews-shell">
          <Reveal className="reviews-not-found">
            <span className="eyebrow">Customer reviews</span>
            <h1 id="reviews-not-found-heading">Page not found<span className="accent">.</span></h1>
            <Link className="button button-primary" to="/">
              <ArrowLeft size={16} aria-hidden="true" /> Back to home
            </Link>
          </Reveal>
        </div>
      </section>
    )
  }

  const screenshots = platformData?.screenshots ?? allReviewScreenshots
  const title = platformData
    ? <>{platformData.name.toUpperCase()} REVIEWS<span className="accent">.</span></>
    : <>REAL REVIEWS. REAL TRAVELERS<span className="accent">.</span></>

  return (
    <section className="reviews-page" aria-labelledby="reviews-page-heading">
      <div className="reviews-shell">
        <Reveal className="reviews-page-intro">
          <Link className="reviews-back-link" to="/">
            <ArrowLeft size={14} aria-hidden="true" /> Back to home
          </Link>
          <span className="eyebrow">Customer reviews</span>
          <h1 id="reviews-page-heading">{title}</h1>
          <p>
            Our experience and professionalism set very high standards for the quality of service
            we provide. Read below just a few of our customers&apos; personal experiences.
          </p>
        </Reveal>

        <Reveal className="reviews-summary-reveal" delay={60}>
          <ReviewSummary activePlatform={platform} />
        </Reveal>

        <Reveal className="reviews-tabs-reveal" delay={100}>
          <PlatformTabs activePlatform={platform ?? 'all'} />
        </Reveal>

        <ReviewGallery
          key={platform ?? 'all'}
          screenshots={screenshots}
          platformName={platformData?.name ?? 'All platforms'}
        />

        <Reveal className="reviews-cta-reveal" delay={100}>
          <section className="reviews-cta" aria-labelledby="reviews-cta-heading">
            <div>
              <h2 id="reviews-cta-heading">READY TO DRIVE?</h2>
              <p>Book your car and become our next five-star review.</p>
            </div>
            <div className="reviews-cta-actions">
              <Link className="button button-primary" to="/quote">
                Request a Quote <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="button button-outline" to="/fleet">View Our Fleet</Link>
            </div>
          </section>
        </Reveal>
      </div>
    </section>
  )
}

export default ReviewsPage
