const express = require('express');
const router = express.Router();
const { getProjects, createProject, getProject, updateProject, addMember } = require('../controllers/projectController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getProjects).post(createProject);
router.route('/:id').get(getProject).put(updateProject);
router.post('/:id/members', addMember);

module.exports = router;