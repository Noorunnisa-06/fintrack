const express = require('express');
const router = express.Router();
const { getStories, createStory, updateStory, deleteStory } = require('../controllers/storyController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/feature/:featureId').get(getStories).post(createStory);
router.route('/:id').put(updateStory).delete(deleteStory);
router.get('/', getStories);

module.exports = router;