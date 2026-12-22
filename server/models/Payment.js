import mongoose from 'mongoose'

// One payment for a subscription. Used for invoices and the admin revenue page.
const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: String, enum: ['pro', 'agency'], required: true },
    billingCycle: { type: String, enum: ['monthly', 'yearly'], required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['paid', 'refunded', 'failed'], default: 'paid' },
    invoiceNumber: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.model('Payment', paymentSchema)
