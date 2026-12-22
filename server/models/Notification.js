import mongoose from 'mongoose'

// A line in someone's notification bell.
const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
    // Page to open when the notification is clicked, e.g. "/messages".
    link: { type: String, default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('Notification', notificationSchema)
