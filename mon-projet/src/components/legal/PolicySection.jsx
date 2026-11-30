import {
  ChartNoAxesCombined,
  Megaphone,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cookieTypes } from '../../data/cookiePolicy.js'
import RightCard from './RightCard.jsx'

const cookieIcons = {
  ShieldCheck,
  SlidersHorizontal,
  ChartNoAxesCombined,
  Megaphone,
}

function PolicyList({ block }) {
  const List = block.ordered ? 'ol' : 'ul'

  return (
    <List className={`policy-list ${block.markerStyle === 'letter' ? 'policy-letter-list' : ''}`}>
      {block.items.map((item, index) => {
        const text = typeof item === 'string' ? item : item.text
        const marker = typeof item === 'string' ? null : item.marker
        return (
          <li key={`${marker || 'item'}-${index}`}>
            {marker && <span className="policy-list-marker">{`(${marker})`}</span>}
            <span>{text}</span>
          </li>
        )
      })}
    </List>
  )
}

function DefinitionRows({ block }) {
  if (block.variant === 'stats') {
    return (
      <div className="policy-stat-grid">
        {block.items.map((item) => (
          <article className="policy-stat-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    )
  }

  return (
    <dl className="policy-definition-list">
      {block.items.map((item) => (
        <div className="policy-definition-row" key={item.title}>
          <dt>{item.title}</dt>
          <dd>{item.text}</dd>
        </div>
      ))}
    </dl>
  )
}

function PolicyBlock({ block }) {
  if (block.type === 'p') return <p className="policy-paragraph">{block.text}</p>
  if (block.type === 'ul') return <PolicyList block={block} />
  if (block.type === 'defs') return <DefinitionRows block={block} />
  if (block.type === 'cookieTypes') {
    return (
      <div className="cookie-types-grid">
        {cookieTypes.map((cookieType) => {
          const Icon = cookieIcons[cookieType.icon]
          return (
            <article className="cookie-type-card" key={cookieType.name}>
              <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
              <h3>{cookieType.name}</h3>
              <p>{cookieType.description}</p>
              <span>Consent required: {cookieType.consentRequired}</span>
            </article>
          )
        })}
      </div>
    )
  }
  if (block.type === 'cookieTable') {
    return (
      <div className="cookie-table-wrap" role="region" aria-label="Cookies used on this website" tabIndex="0">
        <table className="cookie-table">
          <thead>
            <tr>{block.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) => <td key={index}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (block.type === 'privacyLink') {
    return (
      <p className="policy-paragraph">
        {block.before}<Link to="/privacy-policy">{block.label}</Link>{block.after}
      </p>
    )
  }
  if (block.type === 'rights') {
    return (
      <div className="policy-rights-grid">
        {block.items.map((right) => <RightCard key={right.title} right={right} />)}
      </div>
    )
  }
  return null
}

function PolicySection({ section }) {
  const headingId = `${section.id}-heading`

  return (
    <article
      className="policy-section-card scroll-mt-28"
      id={section.id}
      aria-labelledby={headingId}
    >
      <header className="policy-section-header">
        <span className="policy-section-number" aria-hidden="true">{section.number}</span>
        <h2 id={headingId}>{section.title}</h2>
      </header>
      <div className="policy-section-content">
        {section.blocks.map((block, index) => (
          <PolicyBlock block={block} key={`${section.id}-${block.type}-${index}`} />
        ))}
      </div>
    </article>
  )
}

export default PolicySection
