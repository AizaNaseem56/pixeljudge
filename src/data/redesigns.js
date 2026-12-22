import { createMockSite } from '../utils/mockSite.js'
import { sampleWebsites } from './sampleWebsites.js'

// Improved ("after") versions of the sample websites. Each one fixes the issues
// listed in that sample's report. Colors were checked to pass WCAG AA.
// Real AI redesigns will replace these once the backend is connected.

const themes = {
  bakery: {
    name: 'Bakery Shop', background: '#fff4e6', header: '#7a4a2b',
    accent: '#e8833a', text: '#3b2a20', card: '#ffffff',
  },
  travel: {
    name: 'Travel Blog', background: '#e8f4fb', header: '#1d6fa5',
    accent: '#2a9d8f', text: '#12354a', card: '#ffffff',
  },
  portfolio: {
    name: 'Studio Portfolio', background: '#1f2933', header: '#111827',
    accent: '#9b5de5', text: '#e5e7eb', card: '#323f4b',
  },
}

const improvements = {
  bakery: {
    subtitleColor: '#6b5244',
    subtitleOpacity: 1,
    buttonColor: '#b5531c',
    buttonTextWeight: 'bold',
    headingSize: 44,
    cardY: 370,
  },
  travel: {
    navSize: 16,
    subtitleColor: '#4a6577',
    subtitleOpacity: 1,
    buttonColor: '#1e7066',
    buttonTextWeight: 'bold',
    focusRing: { width: 140, color: '#ffd166' },
  },
  portfolio: {
    subtitleColor: '#c5ccd3',
    subtitleOpacity: 1,
    buttonColor: '#7a3fc4',
    buttonTextWeight: 'bold',
    heroImage: { color: '#323f4b', accent: '#9b5de5' },
    cardX: [60, 295, 530],
    cardStroke: '#52606d',
  },
}

export function getRedesign(reportId) {
  const theme = themes[reportId]
  if (!theme) return null

  return {
    before: sampleWebsites.find(site => site.id === reportId).image,
    after: createMockSite({ ...theme, ...improvements[reportId] }),
  }
}
