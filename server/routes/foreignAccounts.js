const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAccounts,
  createAccount,
  uploadVerification,
  updateVerificationStatus,
  deleteAccount,
} = require('../controllers/foreignAccountController');

router.get('/', protect, getAccounts);
router.post('/', protect, createAccount);
router.put('/:id/upload-verification', protect, uploadVerification);
router.put('/:id/verify', protect, updateVerificationStatus);
router.delete('/:id', protect, deleteAccount);

module.exports = router;
