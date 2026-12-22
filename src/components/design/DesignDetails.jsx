import { useState } from 'react'
import Card from '../ui/Card'
import ContrastChecker from './ContrastChecker'
import TypographyPanel from './TypographyPanel'
import SpacingPanel from './SpacingPanel'

const tabs = [
  { id: 'color', label: 'Color contrast' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing' },
]

function DesignDetails({ details, imageSrc }) {
  const [activeTab, setActiveTab] = useState('color')

  if (!details) {
    return null
  }

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold">Color, typography and spacing</h3>

      <Card>
        <div role="tablist" aria-label="Design details" className="mb-6 flex flex-wrap gap-2 print:hidden">
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'bg-plum text-white' : 'bg-cream hover:bg-peach'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id="panel-color" aria-labelledby="tab-color" hidden={activeTab !== 'color'}>
          <ContrastChecker presets={details.contrastChecks} imageSrc={imageSrc} />
        </div>

        <div role="tabpanel" id="panel-typography" aria-labelledby="tab-typography" hidden={activeTab !== 'typography'}>
          <TypographyPanel typography={details.typography} />
        </div>

        <div role="tabpanel" id="panel-spacing" aria-labelledby="tab-spacing" hidden={activeTab !== 'spacing'}>
          <SpacingPanel spacing={details.spacing} />
        </div>

        <p className="mt-6 text-xs text-brown/70">
          The typography and spacing measurements are sample data until real AI analysis is
          connected. The contrast checker calculates real results from any two colors, including
          colors you pick from the screenshot.
        </p>
      </Card>
    </section>
  )
}

export default DesignDetails