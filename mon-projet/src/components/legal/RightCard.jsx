import {
  Download,
  Eye,
  Hand,
  PauseCircle,
  PenLine,
  Trash2,
} from 'lucide-react'

const rightIcons = {
  Eye,
  PenLine,
  Trash2,
  Download,
  PauseCircle,
  Hand,
}

function RightCard({ right }) {
  const Icon = rightIcons[right.icon]

  return (
    <article className="policy-right-card">
      <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
      <h3>{right.title}</h3>
      <p>{right.text}</p>
    </article>
  )
}

export default RightCard
