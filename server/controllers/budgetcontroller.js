const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

exports.getBudgets = async (req, res) => {
  try {
    const { month, year } = req.query;
    const budgets = await Budget.find({ user: req.user._id, month: Number(month), year: Number(year) });

    const budgetsWithSpend = await Promise.all(budgets.map(async (b) => {
      const start = new Date(year, month - 1, 1);
      const end   = new Date(year, month, 0, 23, 59, 59);
      const spent = await Expense.aggregate([
        { $match: { user: req.user._id, category: b.category, date: { $gte: start, $lte: end }, type: 'debit' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      return { ...b.toObject(), spent: spent[0]?.total || 0 };
    }));

    res.json(budgetsWithSpend);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createBudget = async (req, res) => {
  try {
    const budget = await Budget.create({ ...req.body, user: req.user._id });
    res.status(201).json(budget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!budget) return res.status(404).json({ message: 'Not found' });
    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};