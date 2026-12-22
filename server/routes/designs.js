import { Router } from 'express'
import SavedDesign from '../models/SavedDesign.js'
import { requireAuth } from '../middleware/auth.js'
import { notifyUser } from '../services/notify.js'

const router = Router()
router.use(requireAuth)

// Only real images are accepted (no SVG, which could contain scripts).
const IMAGE_PATTERN = /^data:image\/(png|jpeg|webp);base64,/
const MAX_IMAGE_LENGTH = 7 * 1024 * 1024 // about 5 MB of image as base64 text

// Short version for the list (no big image).
function toListItem(design) {
  const repaired = design.fixes.filter(fix => !['note', 'skipped'].includes(fix.mode)).length
  return {
    id: design._id.toString(),
    reportId: design.reportId,
    site: design.site,
    name: design.name,
    kind: design.kind,
    thumbnail: design.thumbnail,
    fixCount: design.fixes.length,
    repairedCount: repaired,
    noteCount: design.fixes.length - repaired,
    date: design.createdAt,
  }
}

function toDetail(design) {
  return { ...toListItem(design), image: design.image, fixes: design.fixes }
}

// Finds one of MY designs, or sends 404.
async function findMine(req, res) {
  const design = await SavedDesign.findById(req.params.id).catch(() => null)
  if (!design || !design.user.equals(req.user._id)) {
    res.status(404).json({ message: 'Design not found.' })
    return null
  }
  return design
}

// GET /api/designs  -> my saved designs, newest first
router.get('/', async (req, res) => {
  const designs = await SavedDesign.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({ designs: designs.map(toListItem) })
})

// GET /api/designs/:id  -> one design with the full image
router.get('/:id', async (req, res) => {
  const design = await findMine(req, res)
  if (design) res.json({ design: toDetail(design) })
})

// POST /api/designs  { reportId, site, name, kind, image, thumbnail, fixes }
router.post('/', async (req, res) => {
  const { reportId, site, name, kind = 'edited', image, thumbnail = null, fixes = [] } = req.body
  if (!reportId || !site) return res.status(400).json({ message: 'Missing report details.' })
  if (!name?.trim()) return res.status(400).json({ message: 'Please give your design a name.' })
  if (!['edited', 'redesign', 'auto-fix'].includes(kind)) return res.status(400).json({ message: 'Unknown design type.' })
  if (typeof image !== 'string' || !IMAGE_PATTERN.test(image)) {
    return res.status(400).json({ message: 'The design must be a PNG, JPG or WebP image.' })
  }
  if (image.length > MAX_IMAGE_LENGTH) return res.status(413).json({ message: 'The design image is too large.' })
  if (thumbnail && !IMAGE_PATTERN.test(thumbnail)) return res.status(400).json({ message: 'Invalid thumbnail.' })

  const design = await SavedDesign.create({
    user: req.user._id,
    reportId,
    site,
    name: name.trim().slice(0, 80),
    kind,
    image,
    thumbnail,
    fixes: Array.isArray(fixes) ? fixes.slice(0, 50) : [],
  })
  await notifyUser(req.user._id, `Design "${design.name}" was saved.`, `/designs/${design._id}`)
  res.status(201).json({ design: toListItem(design) })
})

// PATCH /api/designs/:id  { name }  -> rename
router.patch('/:id', async (req, res) => {
  const design = await findMine(req, res)
  if (!design) return
  const name = req.body.name?.trim()
  if (!name) return res.status(400).json({ message: 'Please give your design a name.' })
  design.name = name.slice(0, 80)
  await design.save()
  res.json({ design: toListItem(design) })
})

// DELETE /api/designs/:id
router.delete('/:id', async (req, res) => {
  const design = await findMine(req, res)
  if (!design) return
  await SavedDesign.deleteOne({ _id: design._id })
  res.json({ message: 'Design deleted.' })
})

export default router
