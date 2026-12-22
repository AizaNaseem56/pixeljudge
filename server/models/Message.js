import mongoose from 'mongoose'

const replySchema = new mongoose.Schema(
  {
    from: { type: String, enum: ['user', 'admin'], required: true },
    name: String,
    body: { type: String, required: true },
  },
  { timestamps: true }
)

// A question a user sends to support, or a comment on one of their reports.
// Admins answer by adding replies.
const messageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['question', 'comment'], default: 'question' },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    // Only for comments: which report it is about.
    reportId: { type: String, default: null },
    reportSite: { type: String, default: null },
    status: { type: String, enum: ['open', 'answered'], default: 'open' },
    replies: [replySchema],
  },
  { timestamps: true }
)

export default mongoose.model('Message', messageSchema)
