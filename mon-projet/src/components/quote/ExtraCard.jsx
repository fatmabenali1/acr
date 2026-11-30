import { Check } from 'lucide-react'

function ExtraCard({ id, label, checked, onChange }) {
  return (
    <label className={`quote-extra-card ${checked ? 'quote-extra-card-selected' : ''}`} htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="quote-extra-check" aria-hidden="true">
        {checked && <Check size={15} />}
      </span>
      <span>{label}</span>
    </label>
  )
}

export default ExtraCard
