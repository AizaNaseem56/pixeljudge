// Draws a simple website mock-up as an SVG image. Used for the sample websites,
// report history thumbnails and the improved "after" designs in the redesign preview.
//
// The optional settings at the bottom let the redesign preview fix problems
// (darker subtitle, bigger heading, more spacing...). With the defaults the
// image is exactly the same as the original sample.
export function createMockSite({
  name, background, header, accent, text, card,
  headingSize = 38,
  subtitleColor = text,
  subtitleOpacity = 0.45,
  navSize = 14,
  navOpacity = 1,
  buttonColor = accent,
  buttonTextColor = '#ffffff',
  buttonTextWeight = 'normal',
  cardY = 340,
  cardX = [60, 290, 520],
  cardWidth = 210,
  cardStroke = null,
  focusRing = null,
  heroImage = null,
}) {
  const cards = cardX
    .map(x => {
      const stroke = cardStroke ? ` stroke="${cardStroke}" stroke-width="1"` : ''
      return `<rect x="${x}" y="${cardY}" width="${cardWidth}" height="110" rx="10" fill="${card}"${stroke}/>`
    })
    .join('')

  const navAttrs = navOpacity === 1 ? '' : ` fill-opacity="${navOpacity}"`
  const navWeight = navSize > 14 ? ' font-weight="bold"' : ''
  const ring = focusRing
    ? `<rect x="24" y="14" width="${focusRing.width}" height="34" rx="6" fill="none" stroke="${focusRing.color}" stroke-width="3"/>`
    : ''
  const hero = heroImage
    ? `<rect x="470" y="100" width="270" height="200" rx="14" fill="${heroImage.color}"/>
  <circle cx="540" cy="160" r="26" fill="${heroImage.accent}"/>
  <path d="M490 280 L570 200 L630 250 L680 210 L730 280 Z" fill="${heroImage.accent}" fill-opacity="0.7"/>`
    : ''

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="${background}"/>
  <rect width="800" height="60" fill="${header}"/>
  <text x="30" y="38" font-family="Arial" font-size="22" font-weight="bold" fill="#ffffff">${name}</text>
  ${ring}
  <text x="520" y="38" font-family="Arial" font-size="${navSize}"${navWeight} fill="#ffffff"${navAttrs}>Home    Shop    About    Contact</text>
  <text x="60" y="150" font-family="Arial" font-size="${headingSize}" font-weight="bold" fill="${text}">Welcome to ${name}</text>
  <text x="60" y="195" font-family="Arial" font-size="16" fill="${subtitleColor}" fill-opacity="${subtitleOpacity}">Quality products made with care, just for you.</text>
  <rect x="60" y="235" width="160" height="48" rx="8" fill="${buttonColor}"/>
  <text x="92" y="265" font-family="Arial" font-size="16" font-weight="${buttonTextWeight}" fill="${buttonTextColor}">Get started</text>
  ${hero}
  ${cards}
</svg>`

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
