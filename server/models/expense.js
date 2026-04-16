const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true, trim: true },
  amount:   { type: Number, required: true },
  category: { type: String, required: true, enum: [
    'Food', 'Transport', 'Shopping', 'Entertainment',
    'Health', 'Utilities', 'Rent', 'Education', 'Subscriptions', 'Other'
  ]},
  type:     { type: String, enum: ['debit', 'credit'], default: 'debit' },
  date:     { type: Date, default: Date.now },
  merchant: { type: String, trim: true },
  notes:    { type: String, trim: true },
  tags:     [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema); 