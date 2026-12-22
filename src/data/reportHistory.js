import { createMockSite } from '../utils/mockSite'

// Starting report history for the demo user.
// Entries with a `reportId` open the full report page. Older "archived" entries
// only keep a summary (scores and issue counts), like a real app might after
// full reports expire.

export const seedHistory = [
  {
    id: 'h-demo-1',
    reportId: 'demo-1',
    site: 'Your uploaded screenshot',
    url: 'upload',
    date: '2026-12-05',
    source: 'upload',
  },
  {
    id: 'h-bakery',
    reportId: 'bakery',
    site: 'Bakery Shop',
    url: 'bakery-shop.com',
    date: '2026-12-02',
    source: 'sample',
    sampleId: 'bakery',
  },
  {
    id: 'h-travel',
    reportId: 'travel',
    site: 'Travel Blog',
    url: 'travel-blog.net',
    date: '2026-11-24',
    source: 'sample',
    sampleId: 'travel',
  },
  {
    id: 'h-portfolio',
    reportId: 'portfolio',
    site: 'Studio Portfolio',
    url: 'studio-portfolio.design',
    date: '2026-11-12',
    source: 'sample',
    sampleId: 'portfolio',
  },
  {
    id: 'h-coffee',
    site: 'Coffee Corner',
    url: 'coffee-corner.com',
    date: '2026-10-28',
    source: 'upload',
    scores: { layout: 84, typography: 79, color: 88, spacing: 82, accessibility: 81 },
    issueCounts: { critical: 0, high: 1, medium: 2, low: 2 },
    topIssues: ['Menu prices are hard to scan', 'Footer links are small'],
    theme: { background: '#f7efe6', header: '#4b2e1e', accent: '#2f6b3b', text: '#2a1a10', card: '#ffffff' },
  },
  {
    id: 'h-fitness',
    site: 'Fitness Studio',
    url: 'fitness-studio.io',
    date: '2026-10-15',
    source: 'upload',
    scores: { layout: 61, typography: 58, color: 49, spacing: 66, accessibility: 52 },
    issueCounts: { critical: 2, high: 2, medium: 3, low: 1 },
    topIssues: ['Neon text on white fails contrast', 'Too many font sizes', 'Class times are cramped'],
    theme: { background: '#ffffff', header: '#111111', accent: '#c6ff00', text: '#222222', card: '#f2f2f2' },
  },
  {
    id: 'h-garden',
    site: 'Green Garden',
    url: 'green-garden.org',
    date: '2026-09-30',
    source: 'upload',
    scores: { layout: 76, typography: 72, color: 70, spacing: 74, accessibility: 68 },
    issueCounts: { critical: 0, high: 2, medium: 2, low: 3 },
    topIssues: ['Green button text has low contrast', 'Image captions are faint'],
    theme: { background: '#eef6ea', header: '#2e5d34', accent: '#7cb342', text: '#1f3322', card: '#ffffff' },
  },
  {
    id: 'h-startup',
    site: 'Tech Startup',
    url: 'tech-startup.dev',
    date: '2026-09-12',
    source: 'upload',
    scores: { layout: 90, typography: 86, color: 83, spacing: 88, accessibility: 85 },
    issueCounts: { critical: 0, high: 0, medium: 1, low: 2 },
    topIssues: ['Pricing cards have uneven heights'],
    theme: { background: '#0f172a', header: '#020617', accent: '#6366f1', text: '#f8fafc', card: '#1e293b' },
  },
  {
    id: 'h-photo',
    site: 'Photo Portfolio',
    url: 'photo-portfolio.me',
    date: '2026-08-21',
    source: 'upload',
    scores: { layout: 70, typography: 64, color: 77, spacing: 60, accessibility: 63 },
    issueCounts: { critical: 1, high: 1, medium: 2, low: 2 },
    topIssues: ['Gallery grid has uneven gaps', 'Contact link is hidden in the footer'],
    theme: { background: '#fafafa', header: '#262626', accent: '#e11d48', text: '#171717', card: '#e5e5e5' },
  },
]

// Thumbnail for archived entries, drawn from their colour theme.
export function archivedThumbnail(entry) {
  return entry.theme ? createMockSite({ name: entry.site, ...entry.theme }) : null
}
