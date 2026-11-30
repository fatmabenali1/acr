const BASE = 'https://www.athens-carrental.com/photos/'

const range = (prefix, start, end, extension) => Array.from(
  { length: end - start + 1 },
  (_, index) => `${prefix}${start + index}${extension}`,
)

const screenshotFiles = {
  google: [...range('GOOGLE ', 1, 9, '.jpg'), ...range('greviews', 1, 5, '.png')],
  facebook: [
    'FACEBOOK 1.png',
    'FACEBOOK 2.png',
    'FACEBOOK 3.png',
    'FACEBOOK 5.png',
    'FACEBOOK 6.png',
    'FACEBOOK 7.png',
  ],
  tripadvisor: [
    ...range('TRIP ADVISOR ', 1, 3, '.jpg'),
    'TRIP ADVISOR 5.jpg',
    'TRIP ADVISOR 6.jpg',
    ...range('TRIP ADVISOR ', 8, 10, '.jpg'),
    'tareviews7.png',
    'tareviews8.png',
  ],
  trustpilot: [
    ...range('TRUST PILOT ', 1, 7, '.jpg'),
    'TRUST PILOT 10.jpg',
  ],
  'review-centre': range('REVIEWS CENTER ', 1, 5, '.jpg'),
}

function createScreenshots(slug, platformName) {
  const files = screenshotFiles[slug]
  const total = files.length

  return files.map((filename, index) => ({
    id: `${slug}-${index + 1}`,
    src: encodeURI(`${BASE}${filename}`),
    platform: platformName,
    slug,
    index: index + 1,
    total,
    alt: `Customer review of ACR Car Rental on ${platformName} #${index + 1}`,
  }))
}

export const reviews = {
  google: {
    slug: 'google',
    name: 'Google',
    rating: '4.9',
    scale: '/5',
    caption: 'GOOGLE RATING',
    screenshots: createScreenshots('google', 'Google'),
  },
  facebook: {
    slug: 'facebook',
    name: 'Facebook',
    rating: '4.8',
    scale: '/5',
    caption: 'FACEBOOK REVIEW',
    screenshots: createScreenshots('facebook', 'Facebook'),
  },
  tripadvisor: {
    slug: 'tripadvisor',
    name: 'Tripadvisor',
    rating: 'Top',
    scale: '',
    caption: 'TOP RATED',
    screenshots: createScreenshots('tripadvisor', 'Tripadvisor'),
  },
  trustpilot: {
    slug: 'trustpilot',
    name: 'Trustpilot',
    rating: '',
    scale: '',
    caption: '',
    screenshots: createScreenshots('trustpilot', 'Trustpilot'),
  },
  'review-centre': {
    slug: 'review-centre',
    name: 'Review Centre',
    rating: '5',
    scale: '/5',
    caption: 'CUSTOMER REVIEWS',
    screenshots: createScreenshots('review-centre', 'Review Centre'),
  },
}

export const reviewPlatforms = Object.values(reviews)
export const homeReviewSlugs = ['google', 'facebook', 'tripadvisor', 'review-centre']
export const allReviewScreenshots = reviewPlatforms.flatMap(({ screenshots }) => screenshots)
