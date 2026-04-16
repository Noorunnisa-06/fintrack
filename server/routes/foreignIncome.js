const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getIncome, createIncome, deleteIncome } = require('../controllers/foreignIncomeController');

router.get('/', protect, getIncome);
router.post('/', protect, createIncome);
router.delete('/:id', protect, deleteIncome);

module.exports = router;
