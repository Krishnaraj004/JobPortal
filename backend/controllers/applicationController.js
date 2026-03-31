const Application = require('../models/Application');
const Job = require('../models/Job');
const { execFile } = require('child_process');
const path = require('path');

// @desc   Apply for a job (candidate)
// @route  POST /api/applications
const applyJob = async (req, res) => {
    try {
        const { jobId, coverLetter } = req.body;

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.status === 'closed') {
            return res.status(400).json({ message: 'This job is no longer accepting applications' });
        }

        const alreadyApplied = await Application.findOne({
            job: jobId,
            candidate: req.user._id
        });

        if (alreadyApplied) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a resume' });
        }

        const application = await Application.create({
            job: jobId,
            candidate: req.user._id,
            resume: `uploads/${req.file.filename}`,
            coverLetter: coverLetter || ''
        });

        // Increment applicant count
        await Job.findByIdAndUpdate(jobId, { $inc: { applicantCount: 1 } });

        // Trigger AI scoring in background
        const resumePath = path.resolve(__dirname, '..', application.resume);
        const requirements = job.requirements.join(',');
        const expMin = String(job.experienceMin);
        const expMax = String(job.experienceMax);
        const jobTitle = job.title;
        const jobDomain = job.domain;

        const pythonScript = path.join(__dirname, '..', 'python', 'resume_scorer.py');

        execFile('python', [pythonScript, resumePath, requirements, expMin, expMax, jobTitle, jobDomain], async (error, stdout, stderr) => {
            if (error) {
                console.error('Background scoring error:', stderr);
                return;
            }

            try {
                const scoreResult = JSON.parse(stdout);
                await Application.findByIdAndUpdate(application._id, {
                    resumeScore: scoreResult.totalScore,
                    status: 'reviewed'
                });
            } catch (parseErr) {
                console.error('Failed to parse score result:', stdout);
            }
        });

        res.status(201).json(application);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get applications for a specific job (company)
// @route  GET /api/applications/job/:jobId
const getJobApplications = async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const applications = await Application.find({ job: req.params.jobId })
            .populate('candidate', 'name email phone skills experience location')
            .sort({ createdAt: -1 });

        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get my applications (candidate)
// @route  GET /api/applications/me
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ candidate: req.user._id })
            .populate({
                path: 'job',
                select: 'title companyName location jobType status',
                populate: { path: 'company', select: 'companyName' }
            })
            .sort({ createdAt: -1 });

        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Update application status (company: shortlist/reject)
// @route  PUT /api/applications/:id/status
const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const application = await Application.findById(req.params.id).populate('job');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (application.job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        application.status = status;
        await application.save();

        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Score a resume against a job (company)
// @route  POST /api/applications/:id/score
const scoreResume = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id).populate('job');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (application.job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const resumePath = path.resolve(application.resume);
        const requirements = application.job.requirements.join(',');
        const expMin = String(application.job.experienceMin);
        const expMax = String(application.job.experienceMax);
        const jobTitle = application.job.title;
        const jobDomain = application.job.domain;

        // Call Python resume scorer
        const pythonScript = path.join(__dirname, '..', 'python', 'resume_scorer.py');

        execFile('python', [pythonScript, resumePath, requirements, expMin, expMax, jobTitle, jobDomain], (error, stdout, stderr) => {
            if (error) {
                console.error('Python scorer error:', stderr);
                return res.status(500).json({ message: 'Resume scoring failed', error: stderr });
            }

            try {
                const scoreResult = JSON.parse(stdout);

                // Update application with score
                Application.findByIdAndUpdate(req.params.id, {
                    resumeScore: scoreResult.totalScore,
                    status: 'reviewed'
                }, { new: true })
                    .populate('candidate', 'name email phone skills experience location')
                    .then(updated => res.json(updated))
                    .catch(err => res.status(500).json({ message: err.message }));
            } catch (parseErr) {
                res.status(500).json({ message: 'Failed to parse score result', raw: stdout });
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { applyJob, getJobApplications, getMyApplications, updateApplicationStatus, scoreResume };
