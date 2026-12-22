import mongoose from 'mongoose'

// An issue found in a screenshot. `box` is where it is, in percent of the image.
const issueSchema = new mongoose.Schema(
  {
    id: Number,
    title: String,
    category: { type: String, enum: ['layout', 'typography', 'color', 'spacing', 'accessibility'] },
    severity: { type: String, enum: ['critical', 'high', 'medium', 'low'] },
    explanation: String,
    fix: String,
    text: { type: String, default: '' }, // words inside the box (AI reads them)
    box: { x: Number, y: Number, w: Number, h: Number },
  },
  { _id: false }
)

// A text colour on a background colour, found by the AI.
// The app calculates the real contrast ratio from these two colours.
const colorPairSchema = new mongoose.Schema(
  { id: String, label: String, text: String, background: String },
  { _id: false }
)

// One document per analysis a user runs.
const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    site: { type: String, required: true },
    url: { type: String, default: 'upload' },
    source: { type: String, enum: ['upload', 'sample'], default: 'upload' },
    // For sample websites the full report is built into the frontend.
    sampleId: { type: String, default: null },

    scores: {
      layout: Number,
      typography: Number,
      color: Number,
      spacing: Number,
      accessibility: Number,
    },
    overallScore: Number,
    summary: { type: String, default: '' },
    issues: [issueSchema],
    colorPairs: [colorPairSchema],

    // The screenshot (as a data URL) and a small preview for lists.
    image: { type: String, default: null },
    thumbnail: { type: String, default: null },

    // Which AI made the report: 'gemini', 'openai', 'anthropic', 'demo' or 'sample'.
    analyzedBy: { type: String, default: 'demo' },
    model: { type: String, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model('Report', reportSchema)
