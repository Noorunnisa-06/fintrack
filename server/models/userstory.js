const mongoose = require('mongoose');

const userStorySchema = new mongoose.Schema({
  feature:            { type: mongoose.Schema.Types.ObjectId, ref: 'Feature', required: true },
  project:            { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title:              { type: String, required: true, trim: true },
  description:        { type: String, trim: true },
  acceptanceCriteria: [{ type: String }],
  assignee:           { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status:             { type: String, enum: ['backlog', 'todo', 'in-progress', 'review', 'done'], default: 'backlog' },
  priority:           { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  storyPoints:        { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('UserStory', userStorySchema);