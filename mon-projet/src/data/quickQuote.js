import { countries } from './quote.js'
import { locations } from './locations.js'

export const quickQuoteData = {
  label: 'FAST QUOTE / 2026',
  heading: ['YOUR NEXT TRIP', 'STARTS HERE.'],
  paragraph: 'Tell us about your trip and we will send you the best rate for your dates, with no hidden extras.',
  stat: {
    value: '0%',
    title: 'Commission on card payments',
    detail: 'Credit and debit cards, no extra fee.',
  },
  watermark: 'A',
  formTitle: 'REQUEST YOUR QUOTE',
  formStep: 'STEP 01 — 02',
  fields: [
    {
      name: 'fullName',
      label: 'Full name',
      placeholder: 'Your name',
      type: 'text',
      autoComplete: 'name',
      requiredMessage: 'Enter your full name.',
    },
    {
      name: 'email',
      label: 'Email address',
      placeholder: 'you@example.com',
      type: 'email',
      autoComplete: 'email',
      requiredMessage: 'Enter your email address.',
      invalidMessage: 'Enter a valid email address.',
    },
    {
      name: 'country',
      label: 'Country / region',
      placeholder: 'Select your country',
      autoComplete: 'country-name',
      requiredMessage: 'Select your country.',
    },
    {
      name: 'pickupLocation',
      label: 'Pick-up location',
      placeholder: 'Choose a location',
      requiredMessage: 'Choose a pick-up location.',
    },
  ],
  submitLabel: 'Request a Quote',
  privacyNote: 'By submitting, you agree to be contacted by ACR CAR RENTAL. Your details stay yours.',
}

export { countries, locations }
