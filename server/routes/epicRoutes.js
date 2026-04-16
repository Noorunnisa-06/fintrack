const express = require('express');
const router = express.Router();
const { getEpics, createEpic, updateEpic, deleteEpic } = require('../controllers/epicController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/project/:projectId').get(getEpics).post(createEpic);
router.route('/:id').put(updateEpic).delete(deleteEpic);

module.exports = router;