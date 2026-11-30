import { Download, FileText } from 'lucide-react'

function PdfCard({ language, href }) {
  return (
    <a
      className="conditions-pdf-card"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Download ACR Rental Terms in ${language} as a PDF (opens in a new tab)`}
    >
      <FileText size={23} aria-hidden="true" />
      <span className="conditions-pdf-copy">
        <strong>ACR Rental Terms</strong>
        <span>{language}</span>
      </span>
      <span className="button button-outline conditions-pdf-button">
        Download PDF <Download size={15} aria-hidden="true" />
      </span>
    </a>
  )
}

export default PdfCard
