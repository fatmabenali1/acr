import AboutStats from '../components/about/AboutStats.jsx'
import AboutStory from '../components/about/AboutStory.jsx'
import ServedLocations from '../components/about/ServedLocations.jsx'
import TeamBanner from '../components/about/TeamBanner.jsx'
import { Reveal } from '../components/Shared.jsx'
import { aboutPage } from '../data/aboutPage.js'

function AboutPage() {
  const heading = aboutPage.header.heading.endsWith('.')
    ? aboutPage.header.heading.slice(0, -1)
    : aboutPage.header.heading

  return (
    <section className="about-page" aria-labelledby="about-page-heading">
      <div className="about-page-shell">
        <Reveal className="about-page-intro">
          <span className="eyebrow">{aboutPage.header.label}</span>
          <h1 className="font-display uppercase" id="about-page-heading">
            {heading}<span className="accent">.</span>
          </h1>
          <p>{aboutPage.header.intro}</p>
        </Reveal>
        <AboutStory />
        <AboutStats />
        <ServedLocations />
        <TeamBanner />
      </div>
    </section>
  )
}

export default AboutPage
