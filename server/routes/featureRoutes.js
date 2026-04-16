const express = require('express');
const router = express.Router();
const { getFeatures, createFeature, updateFeature, deleteFeature } = require('../controllers/featureController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/epic/:epicId').get(getFeatures).post(createFeature);
router.route('/:id').put(updateFeature).delete(deleteFeature);

module.exports = router;