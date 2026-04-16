const ForeignAccount = require('../models/foreignAccount');

exports.getAccounts = async (req, res) => {
  try {
    const accounts = await ForeignAccount.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(accounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createAccount = async (req, res) => {
  try {
    const { bankName, accountNumber, swiftCode, ibanNumber, currency, country, notes } = req.body;
    const account = new ForeignAccount({ userId: req.user.id, bankName, accountNumber, swiftCode, ibanNumber, currency, country, notes, verificationStatus: 'pending' });
    await account.save();
    res.status(201).json(account);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.uploadVerification = async (req, res) => {
  try {
    const account = await ForeignAccount.findOne({ _id: req.params.id, userId: req.user.id });
    if (!account) return res.status(404).json({ message: 'Account not found' });
    account.verificationDocument = req.body.documentData;
    account.verificationDocumentName = req.body.documentName;
    account.verificationStatus = 'pending';
    await account.save();
    res.json(account);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateVerificationStatus = async (req, res) => {
  try {
    const account = await ForeignAccount.findOne({ _id: req.params.id, userId: req.user.id });
    if (!account) return res.status(404).json({ message: 'Account not found' });
    account.verificationStatus = req.body.status;
    await account.save();
    res.json(account);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    await ForeignAccount.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Account deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
