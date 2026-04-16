const UserStory = require('../models/UserStory');

exports.getStories = async (req, res) => {
  try {
    const filter = req.params.featureId
      ? { feature: req.params.featureId }
      : { project: req.query.projectId };
    const stories = await UserStory.find(filter)
      .populate('assignee', 'name email');
    res.json(stories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStory = async (req, res) => {
  try {
    const story = await UserStory.create({ ...req.body, feature: req.params.featureId });
    res.status(201).json(story);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStory = async (req, res) => {
  try {
    const story = await UserStory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!story) return res.status(404).json({ message: 'Not found' });
    res.json(story);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStory = async (req, res) => {
  try {
    await UserStory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};