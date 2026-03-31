const Job = require('../models/Job');

// @desc   Create a new job
// @route  POST /api/jobs
const createJob = async (req, res) => {
    try {
        const { title, domain, description, requirements, experienceMin, experienceMax, location, salaryMin, salaryMax, jobType } = req.body;

        const job = await Job.create({
            title,
            domain,
            description,
            requirements: typeof requirements === 'string' ? requirements.split(',').map(s => s.trim()) : requirements,
            experienceMin,
            experienceMax,
            location,
            salaryMin,
            salaryMax,
            jobType,
            company: req.user._id,
            companyName: req.user.companyName || req.user.name
        });

        res.status(201).json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get all jobs (with search & filters)
// @route  GET /api/jobs
const getJobs = async (req, res) => {
    try {
        const { search, location, jobType, page = 1, limit = 10 } = req.query;

        let query = { status: 'active' };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { companyName: { $regex: search, $options: 'i' } }
            ];
        }

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (jobType) {
            query.jobType = jobType;
        }

        const total = await Job.countDocuments(query);
        const jobs = await Job.find(query)
            .populate('company', 'name companyName email')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit));

        res.json({
            jobs,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit))
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get single job
// @route  GET /api/jobs/:id
const getJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('company', 'name companyName email location');
        if (job) {
            res.json(job);
        } else {
            res.status(404).json({ message: 'Job not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get jobs posted by the logged-in company
// @route  GET /api/jobs/company/me
const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ company: req.user._id }).sort({ createdAt: -1 });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Update job
// @route  PUT /api/jobs/:id
const updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this job' });
        }

        const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedJob);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Delete job
// @route  DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.company.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this job' });
        }

        await Job.findByIdAndDelete(req.params.id);
        res.json({ message: 'Job removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createJob, getJobs, getJob, getMyJobs, updateJob, deleteJob };
