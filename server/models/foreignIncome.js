const mongoose = require('mongoose');

const foreignIncomeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foreignAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForeignAccount', required: true },
  source: { type: String, required: true },
  amountForeign: { type: Number, required: true },
  currency: { type: String, required: true },
  exchangeRateUsed: { type: Number, required: true },
  convertedAmountINR: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  budgetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Budget', default: null },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('ForeignIncome', foreignIncomeSchema);
