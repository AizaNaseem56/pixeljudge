import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import { aiStatus } from './services/ai.js'
import authRoutes from './routes/auth.js'
import reportRoutes from './routes/reports.js'
import aiRoutes from './routes/ai.js'
import messageRoutes from './routes/messages.js'
import notificationRoutes from './routes/notifications.js'
import billingRoutes from './routes/billing.js'
import adminRoutes from './routes/admin.js'
import designRoutes from './routes/designs.js'

dotenv.config({ quiet: true })

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env first.')
  process.exit(1)
}

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
// Screenshots are sent as text (data URLs), so allow bigger request bodies.
app.use(express.json({ limit: '12mb' }))

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/billing', billingRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/designs', designRoutes)

// Any error not handled above ends up here.
app.use((error, req, res, next) => {
  console.error(error)
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'The screenshot is too large (max 5 MB).' })
  res.status(500).json({ message: 'Something went wrong on the server.' })
})

const port = process.env.PORT || 5000

connectDB()
  .then(() => {
    app.listen(port, () => {
      const ai = aiStatus()
      console.log(`API running on http://localhost:${port}`)
      console.log(ai.connected ? `AI: ${ai.provider} (${ai.model})` : `AI: demo mode (no ${ai.provider} key in .env)`)
    })
  })
  .catch(error => {
    console.error('Could not connect to MongoDB. Is it running?', error.message)
    process.exit(1)
  })

export default app
