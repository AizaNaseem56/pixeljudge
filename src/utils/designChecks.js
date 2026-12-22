function makeCheck(id, title, value, status, messages) {
  return { id, title, value, status, message: messages[status] }
}

export function isOnGrid(value) {
  return value % 4 === 0
}

export function checkTypography({ fonts, lineHeight, sizes }) {
  const fontStatus = fonts.length <= 2 ? 'good' : fonts.length === 3 ? 'warn' : 'bad'

  const bodyStatus = sizes.body >= 16 ? 'good' : sizes.body >= 14 ? 'warn' : 'bad'

  const lineStatus =
    lineHeight >= 1.4 && lineHeight <= 1.8
      ? 'good'
      : lineHeight >= 1.2 && lineHeight <= 2
        ? 'warn'
        : 'bad'

  const hierarchyRatio = sizes.h1 / sizes.body
  const hierarchyStatus = hierarchyRatio >= 2 ? 'good' : hierarchyRatio >= 1.5 ? 'warn' : 'bad'

  const smallStatus = sizes.small >= 14 ? 'good' : sizes.small >= 12 ? 'warn' : 'bad'

  // Each level should be clearly smaller than the one above it (at least 10%).
  const order = [['H1', sizes.h1], ['H2', sizes.h2], ['Body', sizes.body], ['Small', sizes.small]]
  const steps = order.slice(1).map(([label, size], index) => ({
    from: order[index][0],
    to: label,
    ratio: size > 0 ? order[index][1] / size : 0,
  }))
  const brokenStep = steps.find(step => step.ratio <= 1)
  const closeStep = steps.find(step => step.ratio > 1 && step.ratio < 1.1)
  const orderStatus = brokenStep ? 'bad' : closeStep ? 'warn' : 'good'
  const orderValue = steps.map(step => `${step.from}→${step.to} ×${step.ratio.toFixed(2)}`).join(', ')

  const bodyLinePx = Math.round(sizes.body * lineHeight * 10) / 10

  return [
    makeCheck('fonts', 'Number of fonts', String(fonts.length), fontStatus, {
      good: 'A small set of fonts keeps the design consistent.',
      warn: 'Three fonts is the most a page should use. Consider removing one.',
      bad: 'Too many fonts make a page look messy. Use two at most.',
    }),
    makeCheck('body', 'Body text size', `${sizes.body}px`, bodyStatus, {
      good: 'Body text is comfortable to read.',
      warn: 'Body text is a little small. Aim for 16px.',
      bad: 'Body text is too small to read comfortably. Use at least 16px.',
    }),
    makeCheck('order', 'Heading order', orderValue, orderStatus, {
      good: 'Every level is clearly smaller than the one above it.',
      warn: `${closeStep?.from} and ${closeStep?.to} are almost the same size, so readers may not see them as different levels.`,
      bad: `${brokenStep?.to} is not smaller than ${brokenStep?.from}. Each level should step down in size.`,
    }),
    makeCheck('line', 'Line height', `${lineHeight} (${bodyLinePx}px for body text)`, lineStatus, {
      good: 'Line spacing is comfortable for reading.',
      warn: 'Line spacing is slightly off. Aim for 1.4 to 1.8 times the font size.',
      bad: 'Line spacing is far from comfortable. Aim for 1.4 to 1.8.',
    }),
    makeCheck('hierarchy', 'Heading hierarchy', `${hierarchyRatio.toFixed(1)}x body size`, hierarchyStatus, {
      good: 'The main heading stands out clearly from the body text.',
      warn: 'The heading could be stronger. Aim for about twice the body size.',
      bad: 'The heading is barely bigger than the body text.',
    }),
    makeCheck('small', 'Smallest text', `${sizes.small}px`, smallStatus, {
      good: 'Even the smallest text is readable.',
      warn: 'The smallest text is getting hard to read. Keep it at 14px or more.',
      bad: 'The smallest text is too small. Use at least 12px, ideally 14px.',
    }),
  ]
}

export function checkSpacing({ cardGap, sectionGap, buttonPadding, pageMargin, values }) {
  const onGridCount = values.filter(isOnGrid).length
  const gridPercent = Math.round((onGridCount / values.length) * 100)

  const cardStatus = cardGap >= 24 ? 'good' : cardGap >= 16 ? 'warn' : 'bad'
  const sectionStatus = sectionGap >= 48 ? 'good' : sectionGap >= 32 ? 'warn' : 'bad'
  const buttonStatus = buttonPadding >= 12 ? 'good' : buttonPadding >= 8 ? 'warn' : 'bad'
  const marginStatus = pageMargin >= 24 ? 'good' : pageMargin >= 16 ? 'warn' : 'bad'
  const gridStatus = gridPercent >= 90 ? 'good' : gridPercent >= 70 ? 'warn' : 'bad'

  // Proximity: space between sections should be clearly bigger than space
  // between cards, so related items read as one group.
  const groupRatio = cardGap > 0 ? sectionGap / cardGap : 0
  const groupStatus = groupRatio >= 2 ? 'good' : groupRatio >= 1.5 ? 'warn' : 'bad'

  return [
    makeCheck('card-gap', 'Gap between cards', `${cardGap}px`, cardStatus, {
      good: 'Cards have enough room to breathe.',
      warn: 'The gap between cards is a bit tight. Aim for 24px or more.',
      bad: 'Cards are crowded together. Use at least 16px, ideally 24px.',
    }),
    makeCheck('section-gap', 'Space between sections', `${sectionGap}px`, sectionStatus, {
      good: 'Sections are clearly separated.',
      warn: 'Sections could be separated more. Aim for 48px or more.',
      bad: 'Sections run into each other. Add at least 32px between them.',
    }),
    makeCheck('button-padding', 'Button padding', `${buttonPadding}px`, buttonStatus, {
      good: 'Buttons are comfortable to click and tap.',
      warn: 'Buttons are slightly cramped. Aim for 12px of padding top and bottom.',
      bad: 'Buttons are too cramped and hard to tap. Add more padding.',
    }),
    makeCheck('page-margin', 'Page side margin', `${pageMargin}px`, marginStatus, {
      good: 'Content has a comfortable margin from the screen edge.',
      warn: 'Margins are on the small side. Aim for 24px or more.',
      bad: 'Content is too close to the screen edge.',
    }),
    makeCheck('grouping', 'Grouping (proximity)', `sections ×${groupRatio.toFixed(1)} card gap`, groupStatus, {
      good: 'Sections are clearly further apart than items inside them, so groups are easy to see.',
      warn: 'Groups are a little hard to tell apart. Make section spacing at least twice the card gap.',
      bad: 'Sections are about as close as the cards inside them, so the page reads as one block.',
    }),
    makeCheck('grid', 'Consistent spacing scale', `${gridPercent}% on a 4px grid`, gridStatus, {
      good: 'Spacing values follow a consistent scale.',
      warn: 'A few spacing values are off the 4px grid. Round them to multiples of 4.',
      bad: 'Spacing values are inconsistent. Use multiples of 4px (4, 8, 12, 16, 24...).',
    }),
  ]
}