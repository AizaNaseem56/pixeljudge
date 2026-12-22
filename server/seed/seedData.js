// The dummy data that `npm run seed` puts into MongoDB.
// It is small on purpose: 7 users, 11 reports, 4 messages, 9 payments and 2 saved designs,
// so every number on the dashboards can be checked by hand in Compass.
//
// Dates are written as "days ago" so the data always looks recent.

export const ADMIN_PASSWORD = 'Admin@123'
export const USER_PASSWORD = 'Password@123'

// key: a short name used below to link reports, messages and payments to users.
export const users = [
  { key: 'admin', firstName: 'Admin', lastName: 'User', email: 'admin@pixeljudge.com', role: 'admin', plan: 'agency', billingCycle: 'yearly', joinedDaysAgo: 365 },
  { key: 'sara', firstName: 'Sara', lastName: 'Malik', email: 'sara@example.com', plan: 'free', joinedDaysAgo: 40 },
  { key: 'ali', firstName: 'Ali', lastName: 'Khan', email: 'ali@example.com', plan: 'pro', billingCycle: 'monthly', renewsInDays: 12, joinedDaysAgo: 120 },
  { key: 'ayesha', firstName: 'Ayesha', lastName: 'Ahmed', email: 'ayesha@example.com', plan: 'agency', billingCycle: 'yearly', renewsInDays: 200, joinedDaysAgo: 170, company: 'Pixel Studio' },
  { key: 'omar', firstName: 'Omar', lastName: 'Farooq', email: 'omar@example.com', plan: 'free', joinedDaysAgo: 10 },
  { key: 'hina', firstName: 'Hina', lastName: 'Siddiqui', email: 'hina@example.com', plan: 'pro', billingCycle: 'monthly', renewsInDays: 6, cancelAtPeriodEnd: true, joinedDaysAgo: 75 },
  { key: 'bilal', firstName: 'Bilal', lastName: 'Raza', email: 'bilal@example.com', plan: 'free', status: 'suspended', joinedDaysAgo: 55 },
]

// Reports of the built-in sample websites copy their scores from the frontend.
export const sampleReports = [
  { owner: 'sara', sampleId: 'bakery', site: 'Bakery Shop', url: 'bakery-shop.com', daysAgo: 5 },
  { owner: 'ali', sampleId: 'travel', site: 'Travel Blog', url: 'travel-blog.net', daysAgo: 9 },
  { owner: 'ayesha', sampleId: 'portfolio', site: 'Studio Portfolio', url: 'studio-portfolio.design', daysAgo: 3 },
  { owner: 'omar', sampleId: 'bakery', site: 'Bakery Shop', url: 'bakery-shop.com', daysAgo: 1 },
]

// Reports of uploaded screenshots, as if an AI had analysed them.
export const uploadedReports = [
  {
    owner: 'sara', site: 'Coffee Corner', daysAgo: 2,
    theme: { background: '#f7efe6', header: '#4b2e1e', accent: '#2f6b3b', text: '#2a1a10', card: '#ffffff' },
    summary: 'A warm, readable menu page. Prices are hard to scan and the footer links are small.',
    scores: { layout: 84, typography: 79, color: 88, spacing: 82, accessibility: 81 },
    issues: [
      { title: 'Menu prices are hard to scan', category: 'layout', severity: 'high', explanation: 'Prices sit in the middle of each line, so the eye cannot run down them.', fix: 'Right-align all prices in one column.', box: { x: 8, y: 66, w: 84, h: 24 } },
      { title: 'Footer links are small', category: 'typography', severity: 'medium', explanation: 'Footer text is about 11px, which is hard to read on phones.', fix: 'Use at least 14px for footer links.', box: { x: 64, y: 4, w: 32, h: 6 } },
    ],
    colorPairs: [
      { label: 'Heading', text: '#2A1A10', background: '#F7EFE6' },
      { label: 'Button label', text: '#FFFFFF', background: '#2F6B3B' },
    ],
  },
  {
    owner: 'ali', site: 'Fitness Studio', daysAgo: 6,
    theme: { background: '#ffffff', header: '#111111', accent: '#c6ff00', text: '#222222', card: '#f2f2f2' },
    summary: 'Bold and energetic, but the neon colour fails contrast and there are too many font sizes.',
    scores: { layout: 61, typography: 58, color: 49, spacing: 66, accessibility: 52 },
    issues: [
      { title: 'Neon button text is unreadable', category: 'accessibility', severity: 'critical', explanation: 'White text on the neon green button has almost no contrast.', fix: 'Use black text on the neon button, or a darker green.', box: { x: 7, y: 46, w: 22, h: 11 } },
      { title: 'Too many font sizes', category: 'typography', severity: 'high', explanation: 'The page uses seven different text sizes, so nothing stands out.', fix: 'Pick four sizes: heading, subheading, body and small.', box: { x: 7, y: 20, w: 60, h: 22 } },
      { title: 'Class cards are cramped', category: 'spacing', severity: 'medium', explanation: 'The cards almost touch each other.', fix: 'Add at least 24px between cards.', box: { x: 7, y: 66, w: 86, h: 24 } },
    ],
    colorPairs: [
      { label: 'Button label', text: '#FFFFFF', background: '#C6FF00' },
      { label: 'Body text', text: '#222222', background: '#FFFFFF' },
    ],
  },
  {
    owner: 'ali', site: 'Tech Startup', daysAgo: 0,
    theme: { background: '#0f172a', header: '#020617', accent: '#6366f1', text: '#f8fafc', card: '#1e293b' },
    summary: 'A clean, modern landing page with good contrast. Only small layout tweaks are needed.',
    scores: { layout: 90, typography: 86, color: 83, spacing: 88, accessibility: 85 },
    issues: [
      { title: 'Pricing cards have uneven heights', category: 'layout', severity: 'medium', explanation: 'The three cards end at different heights.', fix: 'Give the cards the same height so their buttons line up.', box: { x: 7, y: 66, w: 86, h: 24 } },
      { title: 'Subtitle is a little faint', category: 'color', severity: 'low', explanation: 'The grey subtitle is readable but close to the limit.', fix: 'Use a lighter grey such as #CBD5E1.', box: { x: 7, y: 35, w: 50, h: 6 } },
    ],
    colorPairs: [
      { label: 'Heading', text: '#F8FAFC', background: '#0F172A' },
      { label: 'Button label', text: '#FFFFFF', background: '#6366F1' },
    ],
  },
  {
    owner: 'ali', site: 'Green Garden', daysAgo: 21,
    theme: { background: '#eef6ea', header: '#2e5d34', accent: '#7cb342', text: '#1f3322', card: '#ffffff' },
    summary: 'Friendly and on-brand. The light green button and faint captions need more contrast.',
    scores: { layout: 76, typography: 72, color: 70, spacing: 74, accessibility: 68 },
    issues: [
      { title: 'Green button text has low contrast', category: 'color', severity: 'high', explanation: 'White text on light green is hard to read.', fix: 'Darken the button to #33691E.', box: { x: 7, y: 46, w: 22, h: 11 } },
      { title: 'Image captions are faint', category: 'accessibility', severity: 'medium', explanation: 'Captions are pale grey on white.', fix: 'Use a darker grey for captions.', box: { x: 7, y: 66, w: 86, h: 24 } },
    ],
    colorPairs: [{ label: 'Button label', text: '#FFFFFF', background: '#7CB342' }],
  },
  {
    owner: 'ayesha', site: 'Photo Portfolio', daysAgo: 4,
    theme: { background: '#fafafa', header: '#262626', accent: '#e11d48', text: '#171717', card: '#e5e5e5' },
    summary: 'Strong photography, but the gallery spacing is uneven and the contact link is hidden.',
    scores: { layout: 70, typography: 64, color: 77, spacing: 60, accessibility: 63 },
    issues: [
      { title: 'Contact link is hidden in the footer', category: 'layout', severity: 'critical', explanation: 'Visitors cannot find how to hire the photographer.', fix: 'Add a "Contact" button to the header.', box: { x: 60, y: 2, w: 38, h: 9 } },
      { title: 'Gallery grid has uneven gaps', category: 'spacing', severity: 'high', explanation: 'Gaps between photos change from 8px to 30px.', fix: 'Use one gap size, for example 16px.', box: { x: 7, y: 66, w: 86, h: 24 } },
    ],
    colorPairs: [{ label: 'Button label', text: '#FFFFFF', background: '#E11D48' }],
  },
  {
    owner: 'ayesha', site: 'Law Firm', daysAgo: 12,
    theme: { background: '#f5f5f0', header: '#1c2b3a', accent: '#a67c2e', text: '#1c2b3a', card: '#ffffff' },
    summary: 'Professional and trustworthy. The gold button text needs more contrast.',
    scores: { layout: 82, typography: 80, color: 69, spacing: 78, accessibility: 72 },
    issues: [
      { title: 'Gold button text is hard to read', category: 'accessibility', severity: 'high', explanation: 'White on gold is below the 4.5:1 contrast needed for text.', fix: 'Use navy text on the gold button.', box: { x: 7, y: 46, w: 22, h: 11 } },
    ],
    colorPairs: [{ label: 'Button label', text: '#FFFFFF', background: '#A67C2E' }],
  },
  {
    owner: 'hina', site: 'Yoga Space', daysAgo: 15,
    theme: { background: '#fdf6f0', header: '#6d4c41', accent: '#ff8a65', text: '#3e2723', card: '#ffffff' },
    summary: 'Calm and welcoming. The orange button and the long paragraphs could be improved.',
    scores: { layout: 74, typography: 68, color: 66, spacing: 76, accessibility: 64 },
    issues: [
      { title: 'Orange button text is faint', category: 'color', severity: 'high', explanation: 'White text on light orange is hard to read.', fix: 'Use a deeper orange such as #D84315.', box: { x: 7, y: 46, w: 22, h: 11 } },
      { title: 'Paragraphs are too wide', category: 'typography', severity: 'medium', explanation: 'Lines run across the whole page, which tires the eyes.', fix: 'Limit text to about 70 characters per line.', box: { x: 7, y: 33, w: 86, h: 10 } },
    ],
    colorPairs: [{ label: 'Button label', text: '#FFFFFF', background: '#FF8A65' }],
  },
]

// Payments: who paid, for what, and how many days ago.
export const payments = [
  { owner: 'ali', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 108 },
  { owner: 'ali', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 78 },
  { owner: 'ali', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 48 },
  { owner: 'ali', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 18 },
  { owner: 'ayesha', plan: 'agency', billingCycle: 'yearly', amount: 80, daysAgo: 165 },
  { owner: 'hina', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 84 },
  { owner: 'hina', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 54 },
  { owner: 'hina', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 24, status: 'refunded' },
  { owner: 'bilal', plan: 'pro', billingCycle: 'monthly', amount: 10, daysAgo: 50, status: 'failed' },
]

// Questions and report comments, with the admin's replies.
// `report` points at an uploaded report by its site name.
export const messages = [
  {
    owner: 'sara', type: 'question', daysAgo: 3,
    subject: 'Is yearly Pro really $30?',
    body: 'Hi! The pricing page says Pro is $10 a month or $30 a year. Is the yearly price correct?',
    replies: [{ from: 'admin', name: 'Admin', body: 'Yes, Pro is $30 for the whole year. You can switch from Pricing at any time.', daysAgo: 2 }],
  },
  {
    owner: 'ali', type: 'comment', report: 'Fitness Studio', daysAgo: 1,
    subject: 'Comment on Fitness Studio',
    body: 'Does the 4.5:1 contrast rule also apply to the big heading, or only to body text?',
    replies: [],
  },
  {
    owner: 'omar', type: 'question', daysAgo: 0,
    subject: 'Can I analyse a mobile screenshot?',
    body: 'I designed a phone app screen. Will PixelJudge work with a tall mobile screenshot?',
    replies: [],
  },
  {
    owner: 'hina', type: 'question', daysAgo: 23, status: 'answered',
    subject: 'Refund for last month',
    body: 'I was charged after I meant to cancel. Can I get a refund?',
    replies: [
      { from: 'admin', name: 'Admin', body: 'Sorry about that! I have refunded your last $10 payment. Your plan stays active until it ends.', daysAgo: 22 },
      { from: 'user', name: 'Hina', body: 'Thank you, that was quick!', daysAgo: 22 },
    ],
  },
]

// Saved designs (the "Auto-Fix Preview + Save" feature).
// Seeded designs use the built-in sample redesigns, so they need no real image files.
// `report` is the sample id of a report the same user owns.
export const savedDesigns = [
  { owner: 'sara', report: 'bakery', name: 'Bakery Shop – accessible version', daysAgo: 4 },
  { owner: 'ali', report: 'travel', name: 'Travel Blog – fixed contrast', daysAgo: 8 },
]
