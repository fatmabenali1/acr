import { Reveal } from './Shared.jsx'

function GlanceCard({ item, index }) {
  const Icon = item.icon

  return (
    <li className="conditions-glance-list-item">
      <Reveal className="conditions-glance-reveal" delay={index * 55}>
        <div className="conditions-glance-card">
          <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      </Reveal>
    </li>
  )
}

export default GlanceCard
