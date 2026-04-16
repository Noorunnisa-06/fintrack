const mongoose = require('mongoose');

const epicSchema = new mongoose.Schema({
  project:     { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status:      { type: String, enum: ['planned', 'in-progress', 'done'], default: 'planned' },
  priority:    { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  startDate:   { type: Date },
  dueDate:     { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Epic', epicSchema);
