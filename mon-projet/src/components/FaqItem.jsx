import { Minus, Plus } from 'lucide-react'

function FaqItem({ item, index, open, onToggle }) {
  const panelId = `faq-answer-${index + 1}`
  const buttonId = `faq-question-${index + 1}`

  return (
    <article className={`faq-item ${open ? 'faq-item-open' : ''}`}>
      <h2>
        <button
          id={buttonId}
          type="button"
          className="faq-question"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="faq-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="faq-question-text">{item.question}</span>
          <span className="faq-toggle" aria-hidden="true">
            {open ? <Minus size={18} /> : <Plus size={18} />}
          </span>
        </button>
      </h2>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="faq-answer-wrap"
      >
        <div className="faq-answer">
          {item.answer.map((block, blockIndex) => block.type === 'bullets' ? (
            <ul key={blockIndex}>
              {block.items.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          ) : (
            <p key={blockIndex}>{block.text}</p>
          ))}
        </div>
      </div>
    </article>
  )
}

export default FaqItem
