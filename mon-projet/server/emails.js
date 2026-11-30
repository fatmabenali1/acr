function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripSubjectLines(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .split('')
    .filter((character) => {
      const code = character.charCodeAt(0)
      return code >= 32 && code !== 127
    })
    .join('')
    .trim()
}

function formatAmount(amountInCents) {
  return `€${(amountInCents / 100).toFixed(2)}`
}

function formatAthensDate(created) {
  const date = new Date(Number(created) * 1000)
  if (Number.isNaN(date.getTime())) return 'Unavailable'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Athens',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function emailRows(rows) {
  return rows.map(([label, value]) => (
    `<tr><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.1);color:#a7a9ac;font-size:13px;">${escapeHtml(label)}</td>`
    + `<td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.1);color:#f5f5f4;font-size:13px;text-align:right;overflow-wrap:anywhere;">${escapeHtml(value)}</td></tr>`
  )).join('')
}

function emailHtml(heading, intro, rows, closing) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#0a0a0b;color:#f5f5f4;font-family:Arial,Helvetica,sans-serif;"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;margin:0 auto;border-collapse:collapse;"><tbody><tr><td><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#111214;border-top:3px solid #ff5a1f;"><tbody><tr><td style="padding:28px 30px;"><p style="margin:0 0 12px;color:#ff5a1f;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">ACR CAR RENTAL</p><h1 style="margin:0 0 18px;color:#f5f5f4;font-size:24px;line-height:1.2;">${escapeHtml(heading)}</h1><p style="margin:0 0 20px;color:#a7a9ac;font-size:14px;line-height:1.7;">${escapeHtml(intro)}</p><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">${emailRows(rows)}</table><p style="margin:22px 0 0;color:#a7a9ac;font-size:13px;line-height:1.7;">${closing}</p></td></tr></tbody></table></td></tr></tbody></table></body></html>`
}

export function buildPaymentEmails(paymentIntent, config) {
  const metadata = paymentIntent.metadata || {}
  const customerName = stripSubjectLines(metadata.customer_name || '')
  const reservation = metadata.reservation_number || 'Not provided'
  const amount = formatAmount(paymentIntent.amount_received || paymentIntent.amount || 0)
  const paymentDate = formatAthensDate(paymentIntent.created)

  const agencyRows = [
    ['Payment reference', paymentIntent.id],
    ['Amount', amount],
    ['Date (Europe/Athens)', paymentDate],
    ['Reservation', reservation],
    ['Name', customerName || 'Not provided'],
    ['E-mail', metadata.email || paymentIntent.receipt_email || 'Not provided'],
    ['Phone', metadata.phone || 'Not provided'],
  ]
  const customerRows = [
    ['Receipt number', paymentIntent.id],
    ['Amount', amount],
    ['Date (Europe/Athens)', paymentDate],
    ['Reservation', reservation],
  ]
  const agencyText = [
    'Payment received',
    '',
    ...agencyRows.map(([label, value]) => `${label}: ${value}`),
  ].join('\n')
  const customerText = [
    `Hello ${customerName || 'Customer'},`,
    '',
    'Your payment has been received.',
    '',
    ...customerRows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Please keep this e-mail as your receipt.',
    '',
    'Contact details:',
    '+30 2106022220',
    '+30 2106624887',
    'info@acr.gr',
  ].join('\n')

  const agencySubject = stripSubjectLines(`Payment received ${amount} - reservation ${reservation} - ${customerName}`)
  const customerSubject = stripSubjectLines(`Payment received - reservation ${reservation} (${amount})`)

  return [
    {
      from: config.mailFrom,
      to: config.agencyEmail,
      replyTo: { address: metadata.email || paymentIntent.receipt_email, name: customerName },
      subject: agencySubject,
      text: agencyText,
      html: emailHtml(
        'Payment received',
        'A customer payment has been confirmed.',
        agencyRows,
        'This message was generated after Stripe confirmed the payment.',
      ),
    },
    {
      from: config.mailFrom,
      to: metadata.email || paymentIntent.receipt_email,
      replyTo: config.agencyEmail,
      subject: customerSubject,
      text: customerText,
      html: emailHtml(
        'Payment received',
        `Hello ${customerName || 'Customer'}, your payment has been received.`,
        customerRows,
        'Please keep this e-mail as your receipt.<br><br>Need help?<br>+30 2106022220<br>+30 2106624887<br><a href="mailto:info@acr.gr" style="color:#ff5a1f;text-decoration:none;">info@acr.gr</a>',
      ),
    },
  ]
}
