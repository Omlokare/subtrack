const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
      validate: {
        validator: Number.isFinite,
        message: 'Amount must be finite'
      }
    },
    currency: {
      type: String,
      enum: ['INR', 'USD', 'EUR'],
      required: true,
      default: 'INR'
    },
    billingCycle: {
      type: String,
      enum: ['Monthly', 'Yearly'],
      required: true
    },
    category: {
      type: String,
      enum: ['Entertainment', 'Fitness', 'Education', 'Productivity', 'Other'],
      required: true
    },
    nextRenewalDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['Active', 'Paused'],
      required: true,
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
