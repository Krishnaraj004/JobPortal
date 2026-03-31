const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { applyJob, getJobApplications, getMyApplications, updateApplicationStatus, scoreResume } = require('../controllers/applicationController');
const { protect, companyOnly, candidateOnly } = require('../middleware/auth');

// Multer config for resume uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

router.post('/', protect, candidateOnly, upload.single('resume'), applyJob);
router.get('/me', protect, candidateOnly, getMyApplications);
router.get('/job/:jobId', protect, companyOnly, getJobApplications);
router.put('/:id/status', protect, companyOnly, updateApplicationStatus);
router.post('/:id/score', protect, companyOnly, scoreResume);

module.exports = router;
