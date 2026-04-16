const mongoose = require('mongoose');

const featureSchema = new mongoose.Schema({
  epic:        { type: mongoose.Schema.Types.ObjectId, ref: 'Epic', required: true },
  project:     { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  status:      { type: String, enum: ['planned', 'in-progress', 'done'], default: 'planned' },
  priority:    { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
}, { timestamps: true });

module.exports = mongoose.model('Feature', featureSchema);