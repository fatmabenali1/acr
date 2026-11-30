import { Award, BadgeCheck, Star, ThumbsUp } from 'lucide-react'
import { reviews } from './reviews.js'

export const aboutPage = {
  header: {
    label: 'ABOUT US',
    heading: 'DRIVEN BY SERVICE SINCE 2005.',
    intro: 'An independent, professional agency offering a wide range of top quality car rental services to thousands of satisfied customers.',
  },
  story: {
    image: '/images/about/about-1.jpg',
    alt: 'A coastal road beside the sea in Greece, seen from inside a car',
    caption: 'ACR / EST. 2005',
    paragraphs: [
      'Athens Car Rental was founded in 2005 and ever since then we strive year after year to provide the best of our services for our clients. We are located in Koropi, near the Athens International Airport “Eleftherios Venizelos”.',
      'Our many years of experience in the field of short-term car rental and leasing allow us to commit to you for reliable services and vehicles. With a large variety of the latest released car models, our aim is to serve you best by adapting our services to the modern needs of everyday life, thereby delivering a unique experience!',
      'Our service package includes everything for every business or personal need. That is why we study each case individually and send you options that match your needs as much as possible, to choose products and services that are fully customized to your needs.',
    ],
  },
  stats: [
    { icon: Star, value: Number(reviews.google.rating), unit: reviews.google.scale, label: 'Google rating' },
    { icon: ThumbsUp, value: Number(reviews.facebook.rating), unit: reviews.facebook.scale, label: 'Facebook review' },
    { icon: Award, value: reviews.tripadvisor.rating, unit: reviews.tripadvisor.scale, label: 'Rated on Tripadvisor' },
    { icon: BadgeCheck, value: Number(reviews['review-centre'].rating), unit: reviews['review-centre'].scale, label: 'Review Centre' },
  ],
  locationsHeading: 'LOCATIONS WE SERVE.',
  locations: [
    'Athens International Airport “Eleftherios Venizelos”',
    'Southern suburbs: Glyfada, Argyroupoli',
    'Northern suburbs: Chalandri, Marousi, Kifisia',
    'Athens Center: Syntagma, Monastiraki, Plaka',
    'Other locations through consultation',
  ],
  seeLocationsLabel: 'See all locations',
  teamBanner: {
    heading: 'A TEAM READY TO HELP YOU.',
    text: 'We have a team ready to help you and inform you about your reservation, so you can enjoy easily and simply your car category booking.',
    quoteLabel: 'Request a Quote',
    contactLabel: 'Contact Us',
  },
}
