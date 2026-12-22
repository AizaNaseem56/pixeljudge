import mongoose from 'mongoose'

// One fix inside a saved design.
// mode: 'repainted'  = colours changed (contrast before -> after)
//       'text'       = text written again with a new font/size/colour
//       'moved'      = part of the screenshot moved (spacing)
//       'skipped'    = left as it is
//       'redesigned' = fixed in a sample redesign image
//       'note'       = only marked (older auto-fix designs)
const fixSchema = new mongoose.Schema(
  {
    issueId: Number,
    title: String,
    category: String,
    mode: { type: String, enum: ['repainted', 'text', 'moved', 'skipped', 'redesigned', 'note'] },
    fix: String,
    before: Number, // contrast ratio before, e.g. 2.9
    after: Number, //  contrast ratio after,  e.g. 4.7
  },
  { _id: false }
)

// An improved version of a screenshot that the user chose to keep.
const savedDesignSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reportId: { type: String, required: true }, // the report it came from (database id or sample id)
    site: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    kind: { type: String, enum: ['edited', 'redesign', 'auto-fix'], default: 'edited' },
    image: { type: String, required: true }, // the improved image (data URL)
    thumbnail: { type: String, default: null }, // small preview for the list
    fixes: [fixSchema],
  },
  { timestamps: true }
)

export default mongoose.model('SavedDesign', savedDesignSchema)
