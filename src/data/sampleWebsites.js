import { createMockSite } from '../utils/mockSite.js'

export const sampleWebsites = [
  {
    id: 'bakery',
    url: 'bakery-shop.com',
    name: 'Bakery Shop',
    description: 'Warm colors, faint subtitle',
    image: createMockSite({
      name: 'Bakery Shop', background: '#fff4e6', header: '#7a4a2b',
      accent: '#e8833a', text: '#3b2a20', card: '#ffffff',
    }),
  },
  {
    id: 'travel',
    url: 'travel-blog.net',
    name: 'Travel Blog',
    description: 'Blue theme, light button',
    image: createMockSite({
      name: 'Travel Blog', background: '#e8f4fb', header: '#1d6fa5',
      accent: '#2a9d8f', text: '#12354a', card: '#ffffff',
    }),
  },
  {
    id: 'portfolio',
    url: 'studio-portfolio.design',
    name: 'Studio Portfolio',
    description: 'Dark theme layout',
    image: createMockSite({
      name: 'Studio Portfolio', background: '#1f2933', header: '#111827',
      accent: '#9b5de5', text: '#e5e7eb', card: '#323f4b',
    }),
  },
]