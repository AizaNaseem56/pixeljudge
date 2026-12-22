import mongoose from 'mongoose'

// One document per person who can log in (normal users and admins).
const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, default: '', trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Never the real password: a bcrypt hash of it.
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    company: { type: String, default: '' },

    // Subscription
    plan: { type: String, enum: ['free', 'pro', 'agency'], default: 'free' },
    billingCycle: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    renewsOn: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    card: {
      brand: String,
      last4: String,
      expiry: String,
    },

    // How many analyses were run in the current month ("2026-12").
    usage: {
      month: { type: String, default: '' },
      count: { type: Number, default: 0 },
    },

    notificationSettings: {
      reportReady: { type: Boolean, default: true },
      usageAlerts: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: false },
      productNews: { type: Boolean, default: true },
    },

    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true } // adds createdAt (sign-up date) and updatedAt
)

// What the frontend receives: everything except the password hash.
userSchema.methods.toPublic = function () {
  return {
    id: this._id.toString(),
    firstName: this.firstName,
    lastName: this.lastName,
    name: `${this.firstName} ${this.lastName}`.trim(),
    email: this.email,
    role: this.role,
    status: this.status,
    company: this.company,
    plan: this.plan,
    billingCycle: this.billingCycle,
    renewsOn: this.renewsOn,
    cancelAtPeriodEnd: this.cancelAtPeriodEnd,
    card: this.card?.last4 ? this.card : null,
    usage: { month: this.usage.month, count: this.usage.count },
    notifications: this.notificationSettings,
    createdAt: this.createdAt,
  }
}

export default mongoose.model('User', userSchema)
