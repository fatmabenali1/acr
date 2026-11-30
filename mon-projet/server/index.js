import 'dotenv/config'
import { randomInt } from 'node:crypto'
import { appendFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import nodemailer from 'nodemailer'
import { Resend } from 'resend'
import Stripe from 'stripe'
import { z } from 'zod'
import { buildPaymentEmails } from './emails.js'

const serverDirectory = dirname(fileURLToPath(import.meta.url))
const emailAddress = z.string().trim().email().max(254)
const quoteSchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: emailAddress,
  phone: z.string().trim().min(6).max(50),
  country: z.string().trim().min(2).max(100),
  pickupLocation: z.string().trim().min(1).max(150),
  dropoffLocation: z.string().trim().min(1).max(150),
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isValidDate),
  pickupTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isValidDate),
  returnTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  category: z.string().trim().min(1).max(100),
  transmission: z.enum(['Manual', 'Automatic', 'No preference']),
  passengers: z.number().int().min(1).max(9),
  suitcases: z.number().int().min(0).max(8),
  extras: z.array(z.enum(['gps', 'baby-seat', 'booster-seat'])).max(3),
  childInfo: z.string().trim().max(120).optional().default(''),
  driverAge: z.enum(['23-24', '25-74', '75+']),
  flight: z.string().trim().max(100).optional().default(''),
  comments: z.string().trim().max(1000).optional().default(''),
  licenseConfirmed: z.literal(true),
  consent: z.literal(true),
  website: z.string().max(500).optional().default(''),
}).strict().superRefine((data, context) => {
  const pickup = `${data.pickupDate}T${data.pickupTime}`
  const dropoff = `${data.returnDate}T${data.returnTime}`
  if (dropoff <= pickup) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['returnDate'],
      message: 'Return date and time must be after pick-up.',
    })
  }
})

const paymentIntentSchema = z.object({
  reservation_number: z.string().trim().regex(/^[A-Za-z0-9-]{4,12}$/),
  customer_name: z.string().trim().min(1).max(200),
  email: emailAddress,
  amount: z.string().trim().max(8).regex(/^(?:\d+|\d*\.\d{1,2})$/).refine((value) => {
    const amount = Number(value)
    return amount >= 0.01 && amount <= 20000
  }),
  phone: z.string().max(16).refine((value) => value === '' || /^\+?\d{8,15}$/.test(value)).optional().default(''),
}).strict()

const extraLabels = {
  gps: 'GPS system',
  'baby-seat': 'Baby seat',
  'booster-seat': 'Booster seat',
}

const friendlySendError = 'We could not send your request. Please try again or contact us at info@acr.gr / +30 2106022220.'

function isValidDate(value) {
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function amountToCents(amount) {
  const [whole, fraction = ''] = amount.split('.')
  return Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0'))
}

function readPaymentLog(paymentLogPath) {
  let contents
  try {
    contents = readFileSync(paymentLogPath, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return []
    throw error
  }

  return contents
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line))
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripSubjectLines(value) {
  return value
    .replace(/[\r\n]+/g, ' ')
    .split('')
    .filter((character) => {
      const code = character.charCodeAt(0)
      return code >= 32 && code !== 127
    })
    .join('')
    .trim()
}

const reservationAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function randomReservationSuffix() {
  return Array.from({ length: 4 }, () => reservationAlphabet[randomInt(reservationAlphabet.length)]).join('')
}

function athensDateStamp(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Athens',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}${values.month}${values.day}`
}

export function generateReservationNumber(reservedNumbers, date = new Date(), makeSuffix = randomReservationSuffix) {
  const dateStamp = athensDateStamp(date)
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const reservationNumber = `ACR-${dateStamp}-${makeSuffix()}`
    if (!reservedNumbers.has(reservationNumber)) {
      reservedNumbers.add(reservationNumber)
      return reservationNumber
    }
  }
  throw new Error('Unable to generate a unique reservation number.')
}

function readReservationNumbers(reservationLogPath) {
  let contents
  try {
    contents = readFileSync(reservationLogPath, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return new Set()
    throw error
  }

  const reservationNumbers = new Set()
  for (const line of contents.split(/\r?\n/).filter(Boolean)) {
    const record = JSON.parse(line)
    if (!/^ACR-\d{8}-[A-Z0-9]{4}$/.test(record.reservationNumber || '')) {
      throw new Error('Reservation log contains an invalid record.')
    }
    reservationNumbers.add(record.reservationNumber)
  }
  return reservationNumbers
}

function getExtras(data) {
  return data.extras.length
    ? data.extras.map((extra) => extraLabels[extra]).join(', ')
    : 'None selected'
}

function agencyGroups(data, reference) {
  return [
    {
      title: 'Trip',
      rows: [
        ['Pick-up location', data.pickupLocation],
        ['Drop-off location', data.dropoffLocation],
        ['Pick-up date', data.pickupDate],
        ['Pick-up time', data.pickupTime],
        ['Return date', data.returnDate],
        ['Return time', data.returnTime],
      ],
    },
    {
      title: 'Vehicle',
      rows: [
        ['Category', data.category],
        ['Transmission', data.transmission],
        ['Passengers', data.passengers],
        ['Suitcases', data.suitcases],
      ],
    },
    {
      title: 'Extras',
      rows: [
        ['Selected extras', getExtras(data)],
        ['Child information', data.childInfo || 'Not provided'],
      ],
    },
    {
      title: 'Customer',
      rows: [
        ['Reservation number', reference],
        ['Full name', data.fullName],
        ['E-mail', data.email],
        ['Phone', data.phone],
        ['Country', data.country],
        ['Driver age', data.driverAge],
        ['Flight number', data.flight || 'Not provided'],
        ['License and rental conditions confirmed', data.licenseConfirmed ? 'Yes' : 'No'],
        ['Privacy Policy consent', data.consent ? 'Yes' : 'No'],
      ],
    },
    {
      title: 'Comments',
      rows: [['Comments / special requests', data.comments || 'None']],
    },
  ]
}

function buildAgencyEmail(data, reference, config) {
  const groups = agencyGroups(data, reference)
  const htmlRows = groups.map((group) => (
    `<tr><th colspan="2" style="padding:12px 10px;background:#f1f1f1;text-align:left;">${escapeHtml(group.title)}</th></tr>`
    + group.rows.map(([label, value]) => (
      `<tr><td style="padding:8px 10px;border-bottom:1px solid #ddd;">${escapeHtml(label)}</td>`
      + `<td style="padding:8px 10px;border-bottom:1px solid #ddd;">${escapeHtml(value)}</td></tr>`
    )).join('')
  )).join('')
  const text = [
    `New quote request ${reference}`,
    ...groups.flatMap((group) => [
      '',
      group.title,
      ...group.rows.map(([label, value]) => `${label}: ${value}`),
    ]),
  ].join('\n')

  return {
    from: config.mailFrom,
    to: config.agencyEmail,
    replyTo: {
      address: data.email,
      name: stripSubjectLines(data.fullName),
    },
    subject: `New quote request ${reference} - ${stripSubjectLines(data.fullName)}`,
    text,
    html: `<!doctype html><html><body><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;color:#222;"><tbody><tr><td><h1 style="font-size:20px;">New quote request ${escapeHtml(reference)}</h1><table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">${htmlRows}</table></td></tr></tbody></table></body></html>`,
  }
}

function buildCustomerEmail(data, reference, config) {
  const firstName = data.fullName.trim().split(/\s+/)[0]
  const summaryRows = [
    ['Name', data.fullName],
    ['E-mail', data.email],
    ['Phone', data.phone],
    ['Country', data.country],
    ['Pick-up location', data.pickupLocation],
    ['Pick-up date and time', `${data.pickupDate} at ${data.pickupTime}`],
    ['Return location', data.dropoffLocation],
    ['Return date and time', `${data.returnDate} at ${data.returnTime}`],
    ['Car category', data.category],
    ['Transmission', data.transmission],
    ['Passengers', data.passengers],
    ['Suitcases', data.suitcases],
    ['Extras', getExtras(data)],
    ['Child information', data.childInfo || 'Not provided'],
    ['Driver age', data.driverAge],
    ['Flight number', data.flight || 'Not provided'],
    ['Comments', data.comments || 'None'],
  ]
  const rowsHtml = summaryRows.map(([label, value]) => (
    `<tr><td style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.1);color:#a7a9ac;font-size:13px;">${escapeHtml(label)}</td>`
    + `<td style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.1);color:#f5f5f4;font-size:13px;text-align:right;">${escapeHtml(value)}</td></tr>`
  )).join('')
  const text = [
    `Hello ${firstName},`,
    '',
    'Thank you for requesting a quote from ACR Car Rental.',
    '',
    `Reservation number: ${reference}`,
    'Please keep this reservation number for the Secure Payment page.',
    '',
    'Submitted details:',
    ...summaryRows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Our team will reply with a quote shortly.',
    '',
    'info@acr.gr',
    '+30 210 6022220',
  ].join('\n')

  return {
    from: config.mailFrom,
    to: data.email,
    replyTo: config.agencyEmail,
    subject: stripSubjectLines(`Your ACR Car Rental quote request - Reservation No. ${reference}`),
    text,
    html: `<!doctype html><html><body style="margin:0;padding:24px;background:#0a0a0b;color:#f5f5f4;font-family:Arial,Helvetica,sans-serif;"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;margin:0 auto;border-collapse:collapse;"><tbody><tr><td><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#111214;border-top:3px solid #ff5a1f;"><tbody><tr><td style="padding:28px 30px;"><p style="margin:0 0 12px;color:#ff5a1f;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">ACR CAR RENTAL</p><h1 style="margin:0 0 18px;color:#f5f5f4;font-size:25px;line-height:1.2;">Thank you for your quote request.</h1><p style="margin:0 0 18px;color:#a7a9ac;font-size:14px;line-height:1.7;">Hello ${escapeHtml(firstName)}, our team will reply with a quote shortly.</p><p style="margin:0 0 7px;color:#a7a9ac;font-size:12px;">Your reservation number</p><p style="margin:0 0 22px;color:#ff5a1f;font-size:20px;font-weight:bold;letter-spacing:1px;">${escapeHtml(reference)}</p><p style="margin:0 0 16px;color:#f5f5f4;font-size:13px;line-height:1.7;">Please keep this number for the Secure Payment page.</p><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">${rowsHtml}</table><p style="margin:22px 0 8px;color:#a7a9ac;font-size:12px;line-height:1.8;">Questions? <a href="mailto:info@acr.gr" style="color:#ff5a1f;text-decoration:none;">info@acr.gr</a> · +30 210 6022220</p></td></tr></tbody></table></td></tr></tbody></table></body></html>`,
  }
}

export function readConfig(env = process.env) {
  if (!env.ALLOWED_ORIGINS?.trim()) {
    throw new Error('ALLOWED_ORIGINS must contain at least one origin.')
  }
  const port = Number(env.PORT || 4242)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.')
  }
  const trustProxy = env.TRUST_PROXY?.trim() ? Number(env.TRUST_PROXY) : 0
  if (!Number.isInteger(trustProxy) || trustProxy < 0 || trustProxy > 10) {
    throw new Error('TRUST_PROXY must be an integer from 0 to 10.')
  }

  const agencyEmail = env.AGENCY_EMAIL?.trim() || 'info@acr.gr'
  if (!emailAddress.safeParse(agencyEmail).success) {
    throw new Error('AGENCY_EMAIL must be a valid e-mail address.')
  }

  const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  if (!allowedOrigins.length) throw new Error('ALLOWED_ORIGINS must contain at least one origin.')

  const smtpValues = [
    env.SMTP_HOST,
    env.SMTP_PORT,
    env.SMTP_USER,
    env.SMTP_PASS,
    env.MAIL_FROM,
  ]
  const smtpConfigured = smtpValues.every((value) => Boolean(value?.trim()))
  const smtpPort = smtpConfigured ? Number(env.SMTP_PORT) : null
  if (smtpConfigured && (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)) {
    throw new Error('SMTP_PORT must be a valid TCP port.')
  }

  return {
    port,
    stripeSecretKey: env.STRIPE_SECRET_KEY?.trim() || '',
    stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET?.trim() || '',
    resendApiKey: env.RESEND_API_KEY?.trim() || '',
    requireHttps: env.NODE_ENV === 'production',
    trustProxy,
    smtpConfigured,
    smtpHost: env.SMTP_HOST?.trim() || '',
    smtpPort,
    smtpUser: env.SMTP_USER?.trim() || '',
    smtpPass: env.SMTP_PASS || '',
    mailFrom: env.MAIL_FROM?.trim() || '',
    agencyEmail,
    allowedOrigins,
  }
}

function createTransporter(config) {
  if (!config.smtpConfigured) return null
  return nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass,
    },
  })
}

async function sendQuoteEmail(resend, message) {
  const result = await resend.emails.send({
    from: message.from,
    to: message.to,
    replyTo: typeof message.replyTo === 'object' ? message.replyTo.address : message.replyTo,
    subject: message.subject,
    html: message.html,
    text: message.text,
  })
  if (result?.error) {
    const emailError = result.error
    const error = new Error(
      typeof emailError.message === 'string' ? emailError.message : 'Resend rejected the quote email.',
    )
    if (typeof emailError.name === 'string') error.name = emailError.name
    if (emailError.statusCode !== undefined) error.statusCode = emailError.statusCode
    throw error
  }
}

function collectStringValues(value, values = []) {
  if (typeof value === 'string') {
    values.push(value)
  } else if (Array.isArray(value)) {
    for (const item of value) collectStringValues(item, values)
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectStringValues(item, values)
  }
  return values
}

function redactQuoteLogValue(value, privateValues) {
  let safeValue = String(value)
  for (const privateValue of privateValues) {
    if (privateValue) safeValue = safeValue.split(privateValue).join('[redacted]')
  }
  return safeValue
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted-email]')
    .replace(/\b(?:\+?\d[\d ().-]{5,}\d)\b/g, '[redacted-phone]')
    .replace(/\b(?:sk_(?:live|test)_|whsec_|re_)[A-Za-z0-9_-]+\b/g, '[redacted-secret]')
    .replace(/(password|api[_ -]?key|secret)\s*[:=]\s*["']?[^,\s"']+/gi, '$1=[redacted]')
    .replace(/(bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, '$1[redacted]')
}

function logQuoteFailure(logger, step, error, requestBody, settings) {
  const privateValues = collectStringValues(requestBody)
  privateValues.push(
    settings.resendApiKey,
    settings.smtpPass,
    settings.smtpUser,
    settings.stripeSecretKey,
    settings.stripeWebhookSecret,
  )

  const details = {
    step,
    message: redactQuoteLogValue(error?.message || 'Unknown error', privateValues),
  }
  if (error?.statusCode !== undefined) {
    details.statusCode = typeof error.statusCode === 'number'
      ? error.statusCode
      : redactQuoteLogValue(error.statusCode, privateValues)
  }
  if (error?.name) details.name = redactQuoteLogValue(error.name, privateValues)
  logger.error('Quote request failure details.', details)
}

export function createApp({
  config,
  transporter,
  resendClient,
  stripeClient,
  logger = console,
  paymentLogPath,
  reservationLogPath,
} = {}) {
  const settings = config || readConfig()
  const mailTransporter = transporter === undefined ? createTransporter(settings) : transporter
  const resend = resendClient === undefined
    ? (settings.resendApiKey ? new Resend(settings.resendApiKey) : null)
    : resendClient
  const stripe = stripeClient || (settings.stripeSecretKey ? new Stripe(settings.stripeSecretKey) : null)
  const resolvedPaymentLogPath = paymentLogPath || resolve(serverDirectory, 'payments.jsonl')
  const resolvedReservationLogPath = reservationLogPath || resolve(serverDirectory, 'reservations.jsonl')
  const reservationNumbers = readReservationNumbers(resolvedReservationLogPath)
  const app = express()
  app.set('trust proxy', settings.trustProxy ?? 0)

  const quoteRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        ok: false,
        error: 'Too many quote requests. Please try again later.',
      })
    },
  })
  const paymentRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ error: 'Too many payment attempts. Please try again later.' })
    },
  })
  const webhookRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ error: 'Too many webhook requests. Please try again later.' })
    },
  })
  const paymentStatusRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({ error: 'Too many payment status checks. Please try again later.' })
    },
  })

  const paymentRecords = new Map()
  const processedStripeEventIds = new Set()
  const succeededPaymentIntentIds = new Set()
  const processingPaymentIntentIds = new Set()
  for (const record of readPaymentLog(resolvedPaymentLogPath)) {
    if (typeof record.paymentIntentId !== 'string' || typeof record.status !== 'string') {
      throw new Error('Payment log contains an invalid record.')
    }
    if (record.eventId) processedStripeEventIds.add(record.eventId)
    const previousRecord = paymentRecords.get(record.paymentIntentId)
    if (previousRecord?.status !== 'succeeded' || record.status === 'succeeded') {
      paymentRecords.set(record.paymentIntentId, record)
    }
    if (record.status === 'succeeded' && record.emailsSent === true) {
      succeededPaymentIntentIds.add(record.paymentIntentId)
    }
  }

  const requireHttps = (request, response, next) => {
    if (settings.requireHttps && !request.secure) {
      return response.status(426).json({ error: 'HTTPS is required for payment requests.' })
    }
    return next()
  }

  async function persistPaymentRecord(event, paymentIntent, status, emailsSent) {
    const amountInCents = status === 'succeeded'
      ? paymentIntent.amount_received || paymentIntent.amount
      : paymentIntent.amount
    const record = {
      eventId: event.id,
      paymentIntentId: paymentIntent.id,
      reservation_number: paymentIntent.metadata?.reservation_number || '',
      amount: Number((amountInCents / 100).toFixed(2)),
      currency: paymentIntent.currency || 'eur',
      status,
      timestamp: new Date().toISOString(),
      emailsSent,
    }
    await appendFile(resolvedPaymentLogPath, `${JSON.stringify(record)}\n`, { encoding: 'utf8', mode: 0o600 })
    processedStripeEventIds.add(event.id)
    const previousRecord = paymentRecords.get(paymentIntent.id)
    if (previousRecord?.status !== 'succeeded' || status === 'succeeded') {
      paymentRecords.set(paymentIntent.id, record)
    }
    if (status === 'succeeded' && emailsSent) {
      succeededPaymentIntentIds.add(paymentIntent.id)
    }
  }

  if (!mailTransporter && stripe) {
    logger.warn('SMTP is not configured; payment receipt emails cannot be delivered.')
  }
  if (!resend) logger.warn('RESEND_API_KEY is not configured; quote request emails cannot be sent.')

  app.use(helmet())
  app.use(cors({
    origin(origin, callback) {
      if (!origin || settings.allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error('Origin not allowed'))
      }
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Idempotency-Key'],
  }))

  app.get('/health', (_request, response) => {
    response.json({ ok: true })
  })

  app.post(
    '/api/stripe-webhook',
    webhookRateLimit,
    requireHttps,
    express.raw({ type: 'application/json', limit: '20kb' }),
    async (request, response) => {
      if (!stripe || !settings.stripeWebhookSecret) {
        return response.status(503).json({ error: 'Stripe webhooks are not configured.' })
      }

      let event
      try {
        event = stripe.webhooks.constructEvent(
          request.body,
          request.get('stripe-signature'),
          settings.stripeWebhookSecret,
        )
      } catch {
        return response.status(400).json({ error: 'Invalid Stripe webhook signature.' })
      }

      const paymentIntent = event.data?.object
      if (!paymentIntent?.id || !event.id) {
        return response.status(400).json({ error: 'Invalid Stripe event.' })
      }
      if (
        processedStripeEventIds.has(event.id)
        && (event.type !== 'payment_intent.succeeded' || succeededPaymentIntentIds.has(paymentIntent.id))
      ) {
        return response.json({ received: true })
      }

      if (event.type === 'payment_intent.succeeded') {
        if (succeededPaymentIntentIds.has(paymentIntent.id)) {
          processedStripeEventIds.add(event.id)
          return response.json({ received: true })
        }
        if (processingPaymentIntentIds.has(paymentIntent.id)) {
          return response.status(503).json({ error: 'Payment notification is already being processed.' })
        }

        processingPaymentIntentIds.add(paymentIntent.id)
        try {
          await persistPaymentRecord(event, paymentIntent, 'succeeded', false)
          if (!mailTransporter) {
            return response.status(500).json({ error: 'Payment receipts could not be sent.' })
          }
          const [agencyEmail, customerEmail] = buildPaymentEmails(paymentIntent, settings)
          await mailTransporter.sendMail(agencyEmail)
          await mailTransporter.sendMail(customerEmail)
          await persistPaymentRecord(event, paymentIntent, 'succeeded', true)
        } catch {
          logger.error('Failed to send or record payment receipt emails.')
          return response.status(500).json({ error: 'Payment receipts could not be sent.' })
        } finally {
          processingPaymentIntentIds.delete(paymentIntent.id)
        }
      } else if (event.type === 'payment_intent.payment_failed') {
        try {
          await persistPaymentRecord(event, paymentIntent, 'payment_failed', false)
        } catch {
          logger.error('Failed to record payment failure.')
          return response.status(500).json({ error: 'Payment status could not be recorded.' })
        }
        logger.info(`Payment intent failed: ${paymentIntent.id}`)
      }

      return response.json({ received: true })
    },
  )

  app.use(express.json({ limit: '20kb' }))

  app.get('/api/payment-status/:paymentIntentId', paymentStatusRateLimit, requireHttps, (request, response) => {
    if (!/^pi_[A-Za-z0-9]+$/.test(request.params.paymentIntentId)) {
      return response.status(400).json({ error: 'Invalid payment reference.' })
    }
    const record = paymentRecords.get(request.params.paymentIntentId)
    const status = record?.status === 'succeeded' && record.emailsSent !== true
      ? 'pending'
      : record?.status || 'pending'
    return response.json({ status })
  })

  app.post('/api/create-payment-intent', paymentRateLimit, requireHttps, async (request, response) => {
    if (!stripe) {
      return response.status(503).json({ error: 'Stripe payments are not configured.' })
    }

    const idempotencyKey = request.get('idempotency-key')
    if (!/^[A-Za-z0-9_-]{16,255}$/.test(idempotencyKey || '')) {
      return response.status(400).json({ error: 'A valid payment request key is required.' })
    }

    const parsed = paymentIntentSchema.safeParse(request.body)
    if (!parsed.success) {
      return response.status(400).json({
        error: 'Please check your reservation number, name, email and amount.',
      })
    }

    const data = parsed.data
    const metadata = {
      reservation_number: data.reservation_number.slice(0, 450),
      customer_name: data.customer_name.slice(0, 450),
      email: data.email.slice(0, 450),
      phone: data.phone.slice(0, 450),
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountToCents(data.amount),
        currency: 'eur',
        automatic_payment_methods: { enabled: true },
        receipt_email: data.email,
        description: `ACR Car Rental - reservation ${data.reservation_number}`,
        metadata,
      }, { idempotencyKey })
      if (!paymentIntent.client_secret) {
        throw new Error('Stripe returned an invalid payment intent.')
      }
      return response.json({ client_secret: paymentIntent.client_secret })
    } catch (error) {
      logger.error(error instanceof Error ? error.message : 'Stripe PaymentIntent creation failed.')
      return response.status(502).json({
        error: 'We could not prepare your payment. Please try again or contact info@acr.gr.',
      })
    }
  })

  app.post('/api/quote', quoteRateLimit, async (request, response) => {
    if (typeof request.body?.website === 'string' && request.body.website.trim()) {
      return response.json({ ok: true })
    }

    const parsed = quoteSchema.safeParse(request.body)
    if (!parsed.success) {
      const error = parsed.error
      error.statusCode = 400
      logQuoteFailure(logger, 'validation', error, request.body, settings)
      return response.status(400).json({ ok: false, error: 'Invalid quote request.' })
    }

    const data = parsed.data
    if (!resend || !settings.mailFrom) {
      const error = new Error('Resend API key or sender address is not configured.')
      error.statusCode = 502
      logQuoteFailure(logger, 'sending agency e-mail', error, request.body, settings)
      return response.status(502).json({ ok: false, error: friendlySendError })
    }

    let reservationNumber
    let failureStep = 'saving the request'
    try {
      reservationNumber = generateReservationNumber(reservationNumbers)
      await appendFile(
        resolvedReservationLogPath,
        `${JSON.stringify({ reservationNumber, createdAt: new Date().toISOString() })}\n`,
        { encoding: 'utf8', mode: 0o600 },
      )
      failureStep = 'sending the agency e-mail'
      await sendQuoteEmail(resend, buildAgencyEmail(data, reservationNumber, settings))
      failureStep = 'sending the customer e-mail'
      await sendQuoteEmail(resend, buildCustomerEmail(data, reservationNumber, settings))
    } catch (error) {
      logger.error('Quote request could not be recorded or emailed.')
      logQuoteFailure(logger, failureStep, error, request.body, settings)
      return response.status(502).json({ ok: false, error: friendlySendError })
    }

    return response.json({ ok: true, reservationNumber })
  })

  app.use((error, _request, response, _next) => {
    if (response.headersSent) return
    if (error?.type === 'entity.too.large') {
      return response.status(413).json({ ok: false, error: 'Request body is too large.' })
    }
    if (error?.type === 'entity.parse.failed') {
      return response.status(400).json({ ok: false, error: 'Invalid JSON body.' })
    }
    if (error?.message === 'Origin not allowed') {
      return response.status(403).json({ ok: false, error: 'Origin not allowed.' })
    }
    return response.status(500).json({ ok: false, error: 'The server could not process your request.' })
  })

  return app
}

const currentFile = fileURLToPath(import.meta.url)
if (process.argv[1] && resolve(process.argv[1]) === currentFile) {
  try {
    const config = readConfig()
    createApp({ config }).listen(config.port, () => {
      console.log(`Payment API listening on port ${config.port}.`)
    })
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Quote API failed to start.')
    process.exitCode = 1
  }
}
