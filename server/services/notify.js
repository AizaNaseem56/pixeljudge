import Notification from '../models/Notification.js'
import User from '../models/User.js'

// Adds a notification to one user's bell.
export function notifyUser(userId, text, link = null) {
  return Notification.create({ user: userId, text, link })
}

// Adds the same notification to every admin's bell.
export async function notifyAdmins(text, link = null) {
  const admins = await User.find({ role: 'admin' })
  await Promise.all(admins.map(admin => notifyUser(admin._id, text, link)))
}
