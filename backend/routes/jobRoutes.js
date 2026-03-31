const express = require('express');
const router = express.Router();
const { createJob, getJobs, getJob, getMyJobs, updateJob, deleteJob } = require('../controllers/jobController');
const { protect, companyOnly } = require('../middleware/auth');

router.get('/', getJobs);
router.get('/company/me', protect, companyOnly, getMyJobs);
router.get('/:id', getJob);
router.post('/', protect, companyOnly, createJob);
router.put('/:id', protect, companyOnly, updateJob);
router.delete('/:id', protect, companyOnly, deleteJob);

module.exports = router;
