import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createApp, generateReservationNumber, readConfig } from '../index.js'

const config = {
  port: 4242,
  stripeSecretKey: 'sk_test_example',
  stripeWebhookSecret: 'whsec_example',
  resendApiKey: 're_test_example',
  requireHttps: false,
  trustProxy: 0,
  smtpConfigured: true,
  smtpHost: 'smtp.example.com',
  smtpPort: 587,
  smtpUser: 'test-user',
  smtpPass: 'test-pass',
  mailFrom: 'ACR Car Rental <no-reply@example.com>',
  agencyEmail: 'info@acr.gr',
  allowedOrigins: ['http://localhost:5173'],
}

const validQuote = {
  fullName: 'Alex Customer',
  email: 'alex@example.com',
  phone: '+306912345678',
  country: 'Greece',
  pickupLocation: 'Athens International Airport',
  dropoffLocation: 'Athens City Center',
  pickupDate: '2027-07-12',
  pickupTime: '10:00',
  returnDate: '2027-07-15',
  returnTime: '10:00',
  category: 'b',
  transmission: 'No preference',
  passengers: 2,
  suitcases: 1,
  extras: ['gps', 'baby-seat'],
  childInfo: '3 years, 15 kg',
  driverAge: '25-74',
  flight: 'AC123',
  comments: '',
  licenseConfirmed: true,
  consent: true,
  website: '',
}

const validPayment = {
  reservation_number: '0203-AC',
  customer_name: 'Alex Customer',
  email: 'alex@example.com',
  amount: '100.25',
  phone: '+306912345678',
}

function createTransporter(sendMail = async () => {}) {
  const messages = []
  return {
    messages,
    async sendMail(message) {
      messages.push(message)
      return sendMail(message, messages.length)
    },
  }
}

function createResendClient(sendEmail = async () => {}) {
  const messages = []
  return {
    messages,
    emails: {
      async send(message) {
        messages.push(message)
        return sendEmail(message, messages.length)
      },
    },
  }
}

function createCaptureLogger() {
  const errors = []
  return {
    errors,
    logger: {
      warn() {},
      info() {},
      error(...args) {
        errors.push(args)
      },
    },
  }
}

function createStripe({ paymentIntent, event, onCreate } = {}) {
  return {
    paymentIntents: {
      async create(payload, options) {
        onCreate?.(payload, options)
        return paymentIntent || {
          id: 'pi_test_123',
          client_secret: 'pi_test_123_secret_test',
          amount: 10025,
        }
      },
    },
    webhooks: {
      constructEvent(_body, signature, secret) {
        if (signature !== 'test-signature' || secret !== config.stripeWebhookSecret) {
          throw new Error('Invalid signature')
        }
        return event
      },
    },
  }
}

async function withPaymentLog(callback) {
  const paymentLogPath = join(tmpdir(), `acr-payments-${randomUUID()}.jsonl`)
  try {
    await callback(paymentLogPath)
  } finally {
    await rm(paymentLogPath, { force: true })
  }
}

async function withReservationLog(callback) {
  const reservationLogPath = join(tmpdir(), `acr-reservations-${randomUUID()}.jsonl`)
  try {
    await callback(reservationLogPath)
  } finally {
    await rm(reservationLogPath, { force: true })
  }
}

async function withServer(app, callback) {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address()

  try {
    await callback(`http://127.0.0.1:${port}`)
  } finally {
    server.close()
    await once(server, 'close')
  }
}

test('health endpoint returns ok', async () => {
  const app = createApp({ config, transporter: createTransporter() })
  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ok: true })
  })
})

test('honeypot submissions are accepted without sending mail', async () => {
  const resendClient = createResendClient()
  const app = createApp({ config, resendClient })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ website: 'filled by a bot' }),
    })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ok: true })
    assert.equal(resendClient.messages.length, 0)
  })
})

test('invalid quote data is rejected before sending mail', async () => {
  const resendClient = createResendClient()
  const capture = createCaptureLogger()
  const app = createApp({ config, resendClient, logger: capture.logger })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validQuote, returnTime: '09:00', to: 'attacker@example.com' }),
    })
    assert.equal(response.status, 400)
    assert.equal(resendClient.messages.length, 0)
  })

  const detailLog = capture.errors.find(([message]) => message === 'Quote request failure details.')
  assert.equal(detailLog[1].step, 'validation')
  assert.doesNotMatch(JSON.stringify(detailLog), /attacker@example\.com/)
})

test('invalid customer email is rejected before Resend is called', async () => {
  const resendClient = createResendClient()
  const capture = createCaptureLogger()
  const invalidQuote = {
    ...validQuote,
    fullName: 'Private Customer',
    email: 'private.customer@example.com',
    phone: 'bad',
  }
  const app = createApp({ config, resendClient, logger: capture.logger })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidQuote),
    })
    assert.equal(response.status, 400)
    assert.equal(resendClient.messages.length, 0)
    const body = await response.json()
    assert.deepEqual(body, { ok: false, error: 'Invalid quote request.' })
  })

  const detailLog = capture.errors.find(([message]) => message === 'Quote request failure details.')
  assert.equal(detailLog[1].step, 'validation')
  assert.equal(detailLog[1].statusCode, 400)
  assert.equal(detailLog[1].name, 'ZodError')
  assert.doesNotMatch(JSON.stringify(detailLog), /Private Customer|private\.customer@example\.com/)
})

test('allowed origins receive agency and customer emails with a unique reservation number', async () => {
  const resendClient = createResendClient()
  const escapedQuote = {
    ...validQuote,
    fullName: 'Alex <Customer>',
    comments: '<script>alert(1)</script>',
  }

  await withReservationLog(async (reservationLogPath) => {
    const app = createApp({ config, resendClient, reservationLogPath })
    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:5173',
        },
        body: JSON.stringify(escapedQuote),
      })
      const result = await response.json()

      assert.equal(response.status, 200)
      assert.equal(result.ok, true)
      assert.match(result.reservationNumber, /^ACR-\d{8}-[A-Z0-9]{4}$/)
      assert.equal(resendClient.messages.length, 2)
      assert.equal(resendClient.messages[0].to, config.agencyEmail)
      assert.equal(resendClient.messages[0].replyTo, escapedQuote.email)
      assert.equal(resendClient.messages[1].to, escapedQuote.email)
      assert.equal(resendClient.messages[1].replyTo, config.agencyEmail)
      assert.equal(
        resendClient.messages[1].subject,
        `Your ACR Car Rental quote request - Reservation No. ${result.reservationNumber}`,
      )
      assert.match(resendClient.messages[0].html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
      assert.doesNotMatch(resendClient.messages[0].html, /<script>/)
      assert.match(resendClient.messages[1].text, new RegExp(result.reservationNumber))
      assert.match(resendClient.messages[1].text, /keep this reservation number for the Secure Payment page/i)
      assert.match(resendClient.messages[1].text, /Pick-up date and time: 2027-07-12 at 10:00/)
      assert.match(resendClient.messages[1].text, /Car category: b/)
      assert.match(resendClient.messages[1].text, /info@acr\.gr/)
      assert.doesNotMatch(resendClient.messages[1].html, /<script>/)
      const records = (await readFile(reservationLogPath, 'utf8')).trim().split(/\r?\n/).map(JSON.parse)
      assert.deepEqual(records.map((record) => record.reservationNumber), [result.reservationNumber])
    })
  })

  assert.equal(resendClient.messages[0].text.includes('ACR-'), true)
})

test('agency delivery failure stops before customer email', async () => {
  const capture = createCaptureLogger()
  const resendClient = createResendClient(async (_message, index) => {
    if (index === 1) {
      return {
        error: {
          message: `SMTP failure for ${validQuote.fullName} at ${validQuote.email} ${validQuote.phone}`,
          name: 'ResendError',
          statusCode: 503,
        },
      }
    }
  })

  await withReservationLog(async (reservationLogPath) => {
    const app = createApp({ config, resendClient, reservationLogPath, logger: capture.logger })
    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validQuote),
      })
      assert.equal(response.status, 502)
      assert.deepEqual(await response.json(), {
        ok: false,
        error: 'We could not send your request. Please try again or contact us at info@acr.gr / +30 2106022220.',
      })
      assert.equal(resendClient.messages.length, 1)
    })
  })

  const detailLog = capture.errors.find(([message]) => message === 'Quote request failure details.')
  assert.equal(detailLog[1].step, 'sending the agency e-mail')
  assert.equal(detailLog[1].message.includes('SMTP failure'), true)
  assert.equal(detailLog[1].statusCode, 503)
  assert.equal(detailLog[1].name, 'ResendError')
  assert.doesNotMatch(JSON.stringify(detailLog), /Alex Customer|alex@example\.com|\+306912345678/)
})

test('reservation log failure identifies the saving step without changing the response', async () => {
  const reservationLogPath = join(tmpdir(), `acr-reservation-directory-${randomUUID()}.jsonl`)
  const capture = createCaptureLogger()
  const app = createApp({ config, resendClient: createResendClient(), reservationLogPath, logger: capture.logger })

  try {
    await mkdir(reservationLogPath)
    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validQuote),
      })
      assert.equal(response.status, 502)
      assert.deepEqual(await response.json(), {
        ok: false,
        error: 'We could not send your request. Please try again or contact us at info@acr.gr / +30 2106022220.',
      })
    })
  } finally {
    await rm(reservationLogPath, { recursive: true, force: true })
  }

  const detailLog = capture.errors.find(([message]) => message === 'Quote request failure details.')
  assert.equal(detailLog[1].step, 'saving the request')
  assert.equal(typeof detailLog[1].message, 'string')
})

test('quote request fails if customer confirmation email cannot be sent', async () => {
  const capture = createCaptureLogger()
  const resendClient = createResendClient(async (_message, index) => {
    if (index === 2) {
      throw Object.assign(new Error(`Resend failure for ${validQuote.email}`), {
        name: 'ResendError',
        statusCode: 429,
      })
    }
  })

  await withReservationLog(async (reservationLogPath) => {
    const app = createApp({ config, resendClient, reservationLogPath, logger: capture.logger })
    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validQuote),
      })
      assert.equal(response.status, 502)
      assert.deepEqual(await response.json(), {
        ok: false,
        error: 'We could not send your request. Please try again or contact us at info@acr.gr / +30 2106022220.',
      })
      assert.equal(resendClient.messages.length, 2)
    })
  })

  const detailLog = capture.errors.find(([message]) => message === 'Quote request failure details.')
  assert.equal(detailLog[1].step, 'sending the customer e-mail')
  assert.equal(detailLog[1].message.includes('Resend failure'), true)
  assert.equal(detailLog[1].statusCode, 429)
  assert.equal(detailLog[1].name, 'ResendError')
  assert.doesNotMatch(JSON.stringify(detailLog), /alex@example\.com/)
})

test('disallowed origins are rejected', async () => {
  const resendClient = createResendClient()
  const app = createApp({ config, resendClient })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/quote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://malicious.example',
      },
      body: JSON.stringify(validQuote),
    })
    assert.equal(response.status, 403)
    assert.equal(resendClient.messages.length, 0)
  })
})

test('quote API starts without Stripe credentials', async () => {
  const quoteConfig = readConfig({ ALLOWED_ORIGINS: 'http://localhost:5173' })
  const app = createApp({ config: quoteConfig, resendClient: createResendClient() })

  assert.equal(quoteConfig.stripeSecretKey, '')
  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ok: true })
  })
})

test('reservation number generator retries collisions and follows required format', () => {
  const reservedNumbers = new Set(['ACR-20261129-AAAA'])
  const suffixes = ['AAAA', '9ZQ2']
  const reservationNumber = generateReservationNumber(
    reservedNumbers,
    new Date('2026-11-29T12:00:00.000Z'),
    () => suffixes.shift(),
  )

  assert.equal(reservationNumber, 'ACR-20261129-9ZQ2')
  assert.equal(reservedNumbers.has(reservationNumber), true)
})

test('SMTP is optional and failed receipt delivery is recorded for webhook retries', async () => {
  const optionalSmtpConfig = readConfig({
    STRIPE_SECRET_KEY: config.stripeSecretKey,
    STRIPE_WEBHOOK_SECRET: config.stripeWebhookSecret,
    ALLOWED_ORIGINS: 'http://localhost:5173',
  })
  const warnings = []
  const event = {
    id: 'evt_test_no_smtp',
    type: 'payment_intent.succeeded',
    data: {
      object: {
        id: 'pi_test_no_smtp',
        amount: 10000,
        amount_received: 10000,
        currency: 'eur',
        metadata: { reservation_number: '0203-AC', customer_name: 'Alex Customer', email: 'alex@example.com' },
      },
    },
  }

  await withPaymentLog(async (paymentLogPath) => {
    const app = createApp({
      config: optionalSmtpConfig,
      stripeClient: createStripe({ event }),
      paymentLogPath,
      logger: { warn: (message) => warnings.push(message), info() {}, error() {} },
    })

    assert.equal(optionalSmtpConfig.smtpConfigured, false)
    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/stripe-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'test-signature',
        },
        body: JSON.stringify(event),
      })
      assert.equal(response.status, 500)
      assert.equal((await fetch(`${baseUrl}/health`)).status, 200)
    })

    const records = (await readFile(paymentLogPath, 'utf8')).trim().split(/\r?\n/).map(JSON.parse)
    assert.equal(records[0].status, 'succeeded')
    assert.equal(records[0].emailsSent, false)
  })

  assert.equal(warnings.length, 2)
  assert.match(warnings[0], /SMTP is not configured/)
  assert.match(warnings[1], /RESEND_API_KEY is not configured/)
})

test('valid payment data creates an idempotent EUR PaymentIntent and returns only its secret', async () => {
  let createdIntent
  let requestOptions
  const idempotencyKey = '00000000-0000-4000-8000-000000000001'
  const stripeClient = createStripe({
    onCreate: (payload, options) => {
      createdIntent = payload
      requestOptions = options
    },
  })
  const app = createApp({ config, transporter: createTransporter(), stripeClient })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(validPayment),
    })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { client_secret: 'pi_test_123_secret_test' })
  })

  assert.equal(createdIntent.amount, 10025)
  assert.equal(createdIntent.currency, 'eur')
  assert.deepEqual(createdIntent.automatic_payment_methods, { enabled: true })
  assert.equal(createdIntent.receipt_email, validPayment.email)
  assert.equal(createdIntent.description, 'ACR Car Rental - reservation 0203-AC')
  assert.deepEqual(createdIntent.metadata, {
    reservation_number: validPayment.reservation_number,
    customer_name: validPayment.customer_name,
    email: validPayment.email,
    phone: validPayment.phone,
  })
  assert.deepEqual(requestOptions, { idempotencyKey })
})

test('invalid payment data is rejected before Stripe is called', async () => {
  let createCalled = false
  const stripeClient = createStripe({ onCreate: () => { createCalled = true } })
  const app = createApp({ config, transporter: createTransporter(), stripeClient })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': '00000000-0000-4000-8000-000000000002',
      },
      body: JSON.stringify({ ...validPayment, amount: '0.00', reservation_number: 'bad_ref', email: 'not-an-email' }),
    })
    assert.equal(response.status, 400)
    assert.match((await response.json()).error, /check your reservation/i)
  })

  assert.equal(createCalled, false)
})

test('Stripe creation failures return a friendly error and log only the message', async () => {
  const loggedErrors = []
  const stripeClient = createStripe()
  stripeClient.paymentIntents.create = async () => {
    throw new Error('Stripe request failed.')
  }
  const app = createApp({
    config,
    transporter: createTransporter(),
    stripeClient,
    logger: { warn() {}, info() {}, error: (message) => loggedErrors.push(message) },
  })

  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': '00000000-0000-4000-8000-000000000003',
      },
      body: JSON.stringify(validPayment),
    })
    assert.equal(response.status, 502)
    assert.match((await response.json()).error, /could not prepare your payment/i)
  })

  assert.deepEqual(loggedErrors, ['Stripe request failed.'])
})

test('Stripe success webhook records payment and sends escaped receipt emails once', async () => {
  const paymentIntent = {
    id: 'pi_testpaid',
    amount: 10025,
    amount_received: 10025,
    currency: 'eur',
    created: 1_800_000_000,
    receipt_email: 'alex@example.com',
    metadata: {
      reservation_number: '0203-AC',
      customer_name: '<Alex Customer>',
      email: 'alex@example.com',
      phone: '+306912345678',
    },
  }
  const event = { id: 'evt_test_paid', type: 'payment_intent.succeeded', data: { object: paymentIntent } }
  const transporter = createTransporter()
  const stripeClient = createStripe({ event })

  await withPaymentLog(async (paymentLogPath) => {
    const app = createApp({ config, transporter, stripeClient, paymentLogPath })

    await withServer(app, async (baseUrl) => {
      const postWebhook = () => fetch(`${baseUrl}/api/stripe-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'test-signature',
        },
        body: JSON.stringify(event),
      })
      assert.equal((await postWebhook()).status, 200)
      assert.equal((await postWebhook()).status, 200)
      const status = await fetch(`${baseUrl}/api/payment-status/pi_testpaid`)
      assert.deepEqual(await status.json(), { status: 'succeeded' })
    })

    const records = (await readFile(paymentLogPath, 'utf8')).trim().split(/\r?\n/).map(JSON.parse)
    const lastRecord = records[records.length - 1]
    assert.equal(lastRecord.reservation_number, '0203-AC')
    assert.equal(lastRecord.amount, 100.25)
    assert.equal(lastRecord.status, 'succeeded')
    assert.equal(Number.isNaN(Date.parse(lastRecord.timestamp)), false)
  })

  assert.equal(transporter.messages.length, 2)
  assert.equal(transporter.messages[0].to, config.agencyEmail)
  assert.equal(transporter.messages[0].replyTo.address, 'alex@example.com')
  assert.match(transporter.messages[0].subject, /Payment received €100\.25 - reservation 0203-AC/)
  assert.match(transporter.messages[0].html, /&lt;Alex Customer&gt;/)
  assert.doesNotMatch(transporter.messages[0].html, /<Alex Customer>/)
  assert.equal(transporter.messages[1].to, 'alex@example.com')
  assert.equal(transporter.messages[1].replyTo, config.agencyEmail)
  assert.match(transporter.messages[1].text, /Please keep this e-mail as your receipt/)
})

test('invalid Stripe webhook signatures are rejected without recording or sending email', async () => {
  const event = {
    id: 'evt_test_invalid_signature',
    type: 'payment_intent.succeeded',
    data: {
      object: {
        id: 'pi_test_invalid_signature',
        amount: 10000,
        amount_received: 10000,
        currency: 'eur',
        metadata: { reservation_number: '0203-AC', customer_name: 'Alex', email: 'alex@example.com' },
      },
    },
  }
  const transporter = createTransporter()

  await withPaymentLog(async (paymentLogPath) => {
    const app = createApp({
      config,
      transporter,
      stripeClient: createStripe({ event }),
      paymentLogPath,
    })

    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/stripe-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'invalid-signature',
        },
        body: JSON.stringify(event),
      })
      assert.equal(response.status, 400)
    })

    await assert.rejects(readFile(paymentLogPath, 'utf8'), { code: 'ENOENT' })
  })

  assert.equal(transporter.messages.length, 0)
})

test('payment failure webhook records failed status without sending email', async () => {
  const paymentIntent = {
    id: 'pi_testfailed',
    amount: 10000,
    amount_received: 0,
    currency: 'eur',
    metadata: { reservation_number: '0203-AC', customer_name: 'Alex', email: 'alex@example.com' },
  }
  const event = { id: 'evt_test_failed', type: 'payment_intent.payment_failed', data: { object: paymentIntent } }
  const transporter = createTransporter()
  const loggedMessages = []

  await withPaymentLog(async (paymentLogPath) => {
    const app = createApp({
      config,
      transporter,
      stripeClient: createStripe({ event }),
      paymentLogPath,
      logger: { warn() {}, info: (message) => loggedMessages.push(message), error() {} },
    })

    await withServer(app, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/stripe-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'test-signature',
        },
        body: JSON.stringify(event),
      })
      assert.equal(response.status, 200)
      const status = await fetch(`${baseUrl}/api/payment-status/pi_testfailed`)
      assert.deepEqual(await status.json(), { status: 'payment_failed' })
    })

    const [record] = (await readFile(paymentLogPath, 'utf8')).trim().split(/\r?\n/).map(JSON.parse)
    assert.equal(record.status, 'payment_failed')
    assert.equal(record.reservation_number, '0203-AC')
  })

  assert.equal(transporter.messages.length, 0)
  assert.deepEqual(loggedMessages, ['Payment intent failed: pi_testfailed'])
})

test('failed receipt delivery returns 500 and retries until both emails are sent', async () => {
  let attempts = 0
  const transporter = createTransporter(async () => {
    attempts += 1
    if (attempts === 1) throw new Error('SMTP failure')
  })
  const paymentIntent = {
    id: 'pi_testretry',
    amount: 10000,
    amount_received: 10000,
    currency: 'eur',
    created: 1_800_000_000,
    receipt_email: 'alex@example.com',
    metadata: {
      reservation_number: '0203-AC',
      customer_name: 'Alex Customer',
      email: 'alex@example.com',
    },
  }
  const event = { id: 'evt_test_retry', type: 'payment_intent.succeeded', data: { object: paymentIntent } }

  await withPaymentLog(async (paymentLogPath) => {
    const app = createApp({
      config,
      transporter,
      stripeClient: createStripe({ event }),
      paymentLogPath,
      logger: { warn() {}, info() {}, error() {} },
    })

    await withServer(app, async (baseUrl) => {
      const postWebhook = () => fetch(`${baseUrl}/api/stripe-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'test-signature',
        },
        body: JSON.stringify(event),
      })
      assert.equal((await postWebhook()).status, 500)
      assert.equal((await postWebhook()).status, 200)
      const status = await fetch(`${baseUrl}/api/payment-status/pi_testretry`)
      assert.deepEqual(await status.json(), { status: 'succeeded' })
    })
  })

  assert.equal(attempts, 3)
})

test('production payment endpoints reject non-HTTPS requests', async () => {
  const app = createApp({ config: { ...config, requireHttps: true }, transporter: createTransporter() })
  await withServer(app, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': '00000000-0000-4000-8000-000000000004',
      },
      body: JSON.stringify(validPayment),
    })
    assert.equal(response.status, 426)
  })
})
