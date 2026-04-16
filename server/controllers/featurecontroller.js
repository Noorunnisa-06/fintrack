const Feature = require('../models/Feature');

exports.getFeatures = async (req, res) => {
  try {
    const features = await Feature.find({ epic: req.params.epicId });
    res.json(features);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createFeature = async (req, res) => {
  try {
    const feature = await Feature.create({ ...req.body, epic: req.params.epicId });
    res.status(201).json(feature);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateFeature = async (req, res) => {
  try {
    const feature = await Feature.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!feature) return res.status(404).json({ message: 'Not found' });
    res.json(feature);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteFeature = async (req, res) => {
  try {
    await Feature.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};