import { aboutPage } from '../../data/aboutPage.js'
import { Reveal } from '../Shared.jsx'

function AboutStory() {
  return (
    <section className="about-story" aria-label="Our story">
      <Reveal className="about-story-image-reveal">
        <figure className="about-story-image">
          <img
            src={aboutPage.story.image}
            alt={aboutPage.story.alt}
            loading="lazy"
          />
          <figcaption className="about-story-caption">
            <span aria-hidden="true" />
            {aboutPage.story.caption}
          </figcaption>
        </figure>
      </Reveal>

      <Reveal className="about-story-copy" delay={100}>
        {aboutPage.story.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </Reveal>
    </section>
  )
}

export default AboutStory
