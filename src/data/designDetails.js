export const designDetails = {
  'demo-1': {
    contrastChecks: [
      { id: 'body', label: 'Body text', text: '#9CA3AF', background: '#FFFFFF' },
      { id: 'heading', label: 'Main heading', text: '#111827', background: '#FFFFFF' },
      { id: 'button', label: 'Button label', text: '#FFFFFF', background: '#60A5FA' },
    ],
    typography: {
      fonts: ['Arial', 'Times New Roman'],
      lineHeight: 1.9,
      sizes: { h1: 24, h2: 20, body: 16, small: 11 },
    },
    spacing: {
      cardGap: 16, sectionGap: 40, buttonPadding: 8, pageMargin: 20,
      values: [5, 8, 16, 20, 40],
    },
  },

  bakery: {
    contrastChecks: [
      { id: 'subtitle', label: 'Subtitle', text: '#A7998D', background: '#FFF4E6' },
      { id: 'button', label: 'Button label', text: '#FFFFFF', background: '#E8833A' },
      { id: 'heading', label: 'Heading', text: '#3B2A20', background: '#FFF4E6' },
      { id: 'nav', label: 'Navigation', text: '#FFFFFF', background: '#7A4A2B' },
    ],
    typography: {
      fonts: ['Arial'],
      lineHeight: 1.2,
      sizes: { h1: 38, h2: 22, body: 16, small: 14 },
    },
    spacing: {
      cardGap: 20, sectionGap: 57, buttonPadding: 14, pageMargin: 60,
      values: [8, 16, 20, 24, 57, 40],
    },
  },

  travel: {
    contrastChecks: [
      { id: 'subtitle', label: 'Subtitle', text: '#889EAB', background: '#E8F4FB' },
      { id: 'button', label: 'Button label', text: '#FFFFFF', background: '#2A9D8F' },
      { id: 'heading', label: 'Heading', text: '#12354A', background: '#E8F4FB' },
      { id: 'nav', label: 'Navigation', text: '#FFFFFF', background: '#1D6FA5' },
    ],
    typography: {
      fonts: ['Arial', 'Georgia'],
      lineHeight: 1.5,
      sizes: { h1: 38, h2: 24, body: 16, small: 14 },
    },
    spacing: {
      cardGap: 28, sectionGap: 60, buttonPadding: 12, pageMargin: 60,
      values: [8, 12, 16, 24, 28, 60],
    },
  },

  portfolio: {
    contrastChecks: [
      { id: 'subtitle', label: 'Subtitle', text: '#787F86', background: '#1F2933' },
      { id: 'button', label: 'Button label', text: '#FFFFFF', background: '#9B5DE5' },
      { id: 'heading', label: 'Heading', text: '#E5E7EB', background: '#1F2933' },
      { id: 'nav', label: 'Navigation', text: '#FFFFFF', background: '#111827' },
    ],
    typography: {
      fonts: ['Arial', 'Georgia', 'Courier New', 'Verdana'],
      lineHeight: 1.3,
      sizes: { h1: 38, h2: 20, body: 15, small: 12 },
    },
    spacing: {
      cardGap: 12, sectionGap: 36, buttonPadding: 10, pageMargin: 40,
      values: [6, 10, 12, 18, 36, 40],
    },
  },
}