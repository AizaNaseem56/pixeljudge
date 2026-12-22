import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import TextInput from '../ui/TextInput'
import { api } from '../../api/client'
import { rasterize } from '../../utils/imageEditor'
import { makeThumbnail } from '../../utils/fileHelpers'
import { downloadImage } from '../../utils/exportHelpers'

// "Save design" + "Download" buttons, with a small dialog to name the design.
// Used on the Auto-fix page and the Redesign page.
// - image:  the improved image (any data URL, SVG is turned into WebP first)
// - fixes:  what was fixed, saved with the design
function SaveDesignDialog({ image, reportId, site, kind, fixes, defaultName, disabled = false }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(defaultName)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState(null)

  async function handleSave() {
    if (!name.trim()) {
      setError('Please give your design a name.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const finalImage = await rasterize(image)
      const thumbnail = await makeThumbnail(finalImage)
      const { design } = await api('/designs', {
        method: 'POST',
        body: { reportId, site, name, kind, image: finalImage, thumbnail, fixes },
      })
      setSavedId(design.id)
      setOpen(false)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => downloadImage(image, name || site)}>
        Download
      </Button>
      <Button size="sm" disabled={disabled} onClick={() => { setOpen(true); setError('') }}>
        Save design
      </Button>

      {savedId && (
        <p role="status" className="text-sm text-green-800">
          ✓ Saved. <Link to={`/designs/${savedId}`} className="font-semibold underline">Open in Saved Designs</Link>
        </p>
      )}

      <ConfirmDialog
        open={open}
        title="Save this design"
        message="It will be stored in your account, so you can open or download it later."
        confirmLabel={saving ? 'Saving…' : 'Save'}
        onConfirm={() => !saving && handleSave()}
        onCancel={() => !saving && setOpen(false)}
      >
        <TextInput
          label="Design name"
          name="design-name"
          value={name}
          onChange={event => setName(event.target.value)}
          error={error}
          placeholder="e.g. Homepage – accessible version"
        />
      </ConfirmDialog>
    </div>
  )
}

export default SaveDesignDialog
