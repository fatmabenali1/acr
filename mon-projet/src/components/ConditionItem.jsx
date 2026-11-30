import { Minus, Plus } from 'lucide-react'

function ConditionItem({ item, open, onToggle }) {
  const buttonId = `condition-question-${item.number}`
  const panelId = `condition-panel-${item.number}`

  return (
    <article className={`condition-item ${open ? 'condition-item-open' : ''}`}>
      <h2 className="condition-item-heading">
        <button
          id={buttonId}
          type="button"
          className="condition-question"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="condition-number">{item.number}</span>
          <span className="condition-title">{item.title}</span>
          <span className="condition-toggle" aria-hidden="true">
            {open ? <Minus size={18} /> : <Plus size={18} />}
          </span>
        </button>
      </h2>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!open}
        className={`condition-answer-wrap ${open ? 'condition-answer-open' : ''}`}
      >
        <div className="condition-answer">
          {item.blocks.map((block, index) => {
            if (block.type === 'p') {
              return <p key={`${item.number}-paragraph-${index}`}>{block.text}</p>
            }

            if (block.type === 'ul') {
              return (
                <ul key={`${item.number}-list-${index}`}>
                  {block.items.map((text) => <li key={text}>{text}</li>)}
                </ul>
              )
            }

            return (
              <div className="condition-table-wrap" key={`${item.number}-table-${index}`}>
                <table aria-label={`${item.title} deposit amounts`}>
                  <thead>
                    <tr>
                      {block.headers.map((header) => <th scope="col" key={header}>{header}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, cellIndex) => (
                          <td key={`${row[0]}-${cellIndex}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      </div>
    </article>
  )
}

export default ConditionItem
