// Standard template – review with the company's legal advisor and adjust the table to the cookies really used.
export const cookieTypes = [
  {
    name: 'Strictly necessary',
    description: 'Needed for the site to work (navigation, security, remembering your choices).',
    consentRequired: 'No',
    icon: 'ShieldCheck',
  },
  {
    name: 'Preferences',
    description: 'Remember settings such as language or form choices.',
    consentRequired: 'Yes',
    icon: 'SlidersHorizontal',
  },
  {
    name: 'Analytics',
    description: 'Help us understand how the site is used so we can improve it.',
    consentRequired: 'Yes',
    icon: 'ChartNoAxesCombined',
  },
  {
    name: 'Marketing',
    description: 'Used to measure and personalize advertising.',
    consentRequired: 'Yes',
    icon: 'Megaphone',
  },
]

export const cookiePolicySections = [
  {
    id: 'what-are-cookies',
    number: '01',
    title: 'What are cookies?',
    blocks: [
      {
        type: 'p',
        text: 'Cookies are small text files stored on your device when you visit a website. They help the site work properly, remember your choices and understand how it is used.',
      },
    ],
  },
  {
    id: 'how-we-use-cookies',
    number: '02',
    title: 'How we use cookies',
    blocks: [
      {
        type: 'p',
        text: 'ACR Car Rental uses cookies and similar technologies to keep the website secure and working, to remember your preferences, to measure the audience and, only with your consent, for analytics and marketing.',
      },
    ],
  },
  {
    id: 'types-of-cookies',
    number: '03',
    title: 'Types of cookies',
    blocks: [{ type: 'cookieTypes' }],
  },
  {
    id: 'cookies-and-services',
    number: '04',
    title: 'Cookies and services on this website',
    blocks: [
      {
        type: 'cookieTable',
        columns: ['Name', 'Purpose', 'Duration', 'Type'],
        rows: [
          ['acr-cookie-consent', 'Stores your cookie choices', '12 months', 'Strictly necessary'],
        ],
      },
      {
        type: 'p',
        text: 'Depending on the services enabled, third-party providers such as Google (Google Maps on our contact and locations pages, Google Fonts, Google Analytics / Tag Manager) may set their own cookies, subject to your consent where required. Please refer to their privacy policies.',
      },
    ],
  },
  {
    id: 'manage-cookies',
    number: '05',
    title: 'How to manage cookies',
    blocks: [
      {
        type: 'p',
        text: "You can change your choices at any time using the 'Cookie settings' link in the footer or the panel at the top of this page. You can also block or delete cookies in your browser settings; note that blocking strictly necessary cookies may affect how the site works.",
      },
    ],
  },
  {
    id: 'your-data',
    number: '06',
    title: 'Your data',
    blocks: [
      {
        type: 'privacyLink',
        before: 'Where cookies involve personal data, they are processed as described in our ',
        label: 'Privacy Policy',
        after: '.',
      },
    ],
  },
  {
    id: 'changes-to-policy',
    number: '07',
    title: 'Changes to this policy',
    blocks: [
      {
        type: 'p',
        text: 'We may update this policy from time to time. The latest version is always published on this page.',
      },
    ],
  },
  {
    id: 'cookie-contact',
    number: '08',
    title: 'Contact',
    blocks: [
      {
        type: 'p',
        text: 'For any question about cookies, contact us at info@acr.gr or +30 2106022220.',
      },
    ],
  },
]
