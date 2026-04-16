const ForeignIncome = require('../models/foreignIncome');

exports.getIncome = async (req, res) => {
  try {
    const income = await ForeignIncome.find({ userId: req.user.id })
      .populate('foreignAccountId', 'bankName currency country')
      .sort({ date: -1 });
    res.json(income);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createIncome = async (req, res) => {
  try {
    const { foreignAccountId, source, amountForeign, currency, exchangeRateUsed, date, budgetId, notes } = req.body;
    const convertedAmountINR = amountForeign * exchangeRateUsed;
    const income = new ForeignIncome({ userId: req.user.id, foreignAccountId, source, amountForeign, currency, exchangeRateUsed, convertedAmountINR, date: date || Date.now(), budgetId: budgetId || null, notes });
    await income.save();
    res.status(201).json(income);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteIncome = async (req, res) => {
  try {
    await ForeignIncome.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Income entry deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
