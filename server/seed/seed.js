// Fills MongoDB with dummy data for the demo.
// Run it with:  npm run seed
// WARNING: it deletes everything in the pixeljudge database first.
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'
import Report from '../models/Report.js'
import Message from '../models/Message.js'
import Notification from '../models/Notification.js'
import Payment from '../models/Payment.js'
import SavedDesign from '../models/SavedDesign.js'
import { reportDetails } from '../../src/data/reportDetails.js'
import { createMockSite } from '../../src/utils/mockSite.js'
import { getRedesign } from '../../src/data/redesigns.js'
import * as data from './seedData.js'
import { currentMonthKey } from '../services/usage.js'

dotenv.config({ quiet: true })

const DAY = 24 * 60 * 60 * 1000
const daysAgo = days => new Date(Date.now() - days * DAY - 60 * 60 * 1000) // an hour earlier, so "0 days ago" is in the past
const average = scores => Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 5)

export async function seed() {
  // 1. Start from an empty database.
  await Promise.all([
    User.deleteMany({}), Report.deleteMany({}), Message.deleteMany({}),
    Notification.deleteMany({}), Payment.deleteMany({}), SavedDesign.deleteMany({}),
  ])

  // 2. Users. Passwords are stored as bcrypt hashes, never as plain text.
  const adminHash = await bcrypt.hash(data.ADMIN_PASSWORD, 10)
  const userHash = await bcrypt.hash(data.USER_PASSWORD, 10)
  const byKey = {}

  for (const person of data.users) {
    const user = await User.create({
      firstName: person.firstName,
      lastName: person.lastName,
      email: person.email,
      passwordHash: person.role === 'admin' ? adminHash : userHash,
      role: person.role ?? 'user',
      status: person.status ?? 'active',
      company: person.company ?? '',
      plan: person.plan,
      billingCycle: person.billingCycle ?? 'monthly',
      renewsOn: person.renewsInDays ? new Date(Date.now() + person.renewsInDays * DAY) : null,
      cancelAtPeriodEnd: person.cancelAtPeriodEnd ?? false,
      card: person.plan !== 'free' ? { brand: 'Visa', last4: '4242', expiry: '12/29' } : undefined,
      createdAt: daysAgo(person.joinedDaysAgo),
      lastActiveAt: daysAgo(Math.min(person.joinedDaysAgo, 2)),
    })
    byKey[person.key] = user
  }

  // 3. Reports.
  const reports = []
  for (const item of data.sampleReports) {
    const details = reportDetails[item.sampleId]
    reports.push(await Report.create({
      user: byKey[item.owner]._id,
      site: item.site,
      url: item.url,
      source: 'sample',
      sampleId: item.sampleId,
      scores: details.scores,
      overallScore: average(details.scores),
      issues: details.issues,
      analyzedBy: 'sample',
      createdAt: daysAgo(item.daysAgo),
    }))
  }
  for (const item of data.uploadedReports) {
    const image = createMockSite({ name: item.site, ...item.theme })
    reports.push(await Report.create({
      user: byKey[item.owner]._id,
      site: item.site,
      source: 'upload',
      scores: item.scores,
      overallScore: average(item.scores),
      summary: item.summary,
      issues: item.issues.map((issue, index) => ({ id: index + 1, ...issue })),
      colorPairs: item.colorPairs.map((pair, index) => ({ id: `pair-${index + 1}`, ...pair })),
      image,
      thumbnail: image,
      analyzedBy: 'gemini',
      model: 'gemini-3.8-flash',
      createdAt: daysAgo(item.daysAgo),
    }))
  }

  // Each user's "analyses used this month" = their reports from this month.
  const month = currentMonthKey()
  for (const user of Object.values(byKey)) {
    const count = reports.filter(report => report.user.equals(user._id) && currentMonthKey(report.createdAt) === month).length
    user.usage = { month, count }
    await user.save()
  }

  // 4. Payments.
  let invoice = 1001
  for (const item of data.payments) {
    await Payment.create({
      user: byKey[item.owner]._id,
      plan: item.plan,
      billingCycle: item.billingCycle,
      amount: item.amount,
      status: item.status ?? 'paid',
      invoiceNumber: `INV-${invoice++}`,
      createdAt: daysAgo(item.daysAgo),
    })
  }

  // 5. Messages, and the notifications they would have created.
  const admin = byKey.admin
  const notifications = []
  for (const item of data.messages) {
    const owner = byKey[item.owner]
    const report = item.report ? reports.find(r => r.site === item.report) : null
    const lastReply = item.replies.at(-1)
    const lastActivity = daysAgo(lastReply?.daysAgo ?? item.daysAgo)
    // timestamps: false keeps our own createdAt/updatedAt ("3 days ago")
    // instead of Mongoose setting them to the moment the seed runs.
    const message = new Message({
      user: owner._id,
      type: item.type,
      subject: item.subject,
      body: item.body,
      reportId: report ? report._id.toString() : null,
      reportSite: report ? report.site : null,
      status: item.status ?? (lastReply?.from === 'admin' ? 'answered' : 'open'),
      replies: item.replies.map(reply => ({ ...reply, createdAt: daysAgo(reply.daysAgo), updatedAt: daysAgo(reply.daysAgo) })),
      createdAt: daysAgo(item.daysAgo),
      updatedAt: lastActivity,
    })
    await message.save({ timestamps: false })

    const what = item.type === 'comment' ? `commented on ${item.report}` : `sent a question: "${item.subject}"`
    notifications.push({ user: admin._id, text: `${owner.firstName} ${what}`, link: '/admin/messages', read: message.status === 'answered', createdAt: daysAgo(item.daysAgo) })
    if (item.replies.some(reply => reply.from === 'admin')) {
      notifications.push({ user: owner._id, text: `Support replied to "${item.subject}"`, link: '/messages', read: false, createdAt: daysAgo(item.replies[0].daysAgo) })
    }
  }

  // A few more notifications so every bell has something in it.
  for (const report of reports) {
    notifications.push({ user: report.user, text: `Your report for ${report.site} is ready.`, link: `/reports/${report.sampleId ?? report._id}`, read: true, createdAt: report.createdAt })
  }
  notifications.push({ user: admin._id, text: 'New sign-up: Omar Farooq (omar@example.com)', link: '/admin/users', read: true, createdAt: daysAgo(10) })
  notifications.push({ user: admin._id, text: 'Hina cancelled their Pro plan', link: '/admin/users', read: false, createdAt: daysAgo(22) })
  await Notification.insertMany(notifications)

  // 6. Saved designs: the improved "after" images of sample reports.
  for (const item of data.savedDesigns) {
    const image = getRedesign(item.report).after
    await SavedDesign.create({
      user: byKey[item.owner]._id,
      reportId: item.report,
      site: reportDetails[item.report].site,
      name: item.name,
      kind: 'redesign',
      image,
      thumbnail: image,
      fixes: reportDetails[item.report].issues.map(issue => ({
        issueId: issue.id, title: issue.title, category: issue.category, mode: 'redesigned', fix: issue.fix,
      })),
      createdAt: daysAgo(item.daysAgo),
    })
  }

  return {
    users: data.users.length,
    reports: reports.length,
    payments: data.payments.length,
    messages: data.messages.length,
    notifications: notifications.length,
    savedDesigns: data.savedDesigns.length,
  }
}

// Only run when called with "npm run seed" (not when imported by tests).
if (process.argv[1]?.endsWith('seed.js')) {
  connectDB()
    .then(seed)
    .then(counts => {
      console.log('Dummy data added:', counts)
      console.log(`Admin login:  admin@pixeljudge.com / ${data.ADMIN_PASSWORD}`)
      console.log(`User login:   sara@example.com / ${data.USER_PASSWORD}  (all users share this password)`)
    })
    .catch(error => console.error('Seeding failed:', error.message))
    .finally(() => mongoose.disconnect())
}
