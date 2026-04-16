const mongoose = require('mongoose');

const foreignAccountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bankName: { type: String, required: true },
  accountNumber: { type: String, required: true },
  swiftCode: { type: String },
  ibanNumber: { type: String },
  currency: { type: String, required: true },
  country: { type: String, required: true },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  verificationDocument: { type: String },
  verificationDocumentName: { type: String },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('ForeignAccount', foreignAccountSchema);
