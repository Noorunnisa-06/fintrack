const Epic = require('../models/Epic');

exports.getEpics = async (req, res) => {
  try {
    const epics = await Epic.find({ project: req.params.projectId })
      .populate('owner', 'name email');
    res.json(epics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createEpic = async (req, res) => {
  try {
    const epic = await Epic.create({ ...req.body, project: req.params.projectId });
    res.status(201).json(epic);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateEpic = async (req, res) => {
  try {
    const epic = await Epic.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!epic) return res.status(404).json({ message: 'Not found' });
    res.json(epic);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteEpic = async (req, res) => {
  try {
    await Epic.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};