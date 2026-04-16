const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  story:    { type: mongoose.Schema.Types.ObjectId, ref: 'UserStory', required: true },
  project:  { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title:    { type: String, required: true, trim: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status:   { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  dueDate:  { type: Date },
  notes:    { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);