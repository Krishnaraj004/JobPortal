const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a job title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    requirements: {
        type: [String],
        required: [true, 'Please add requirements/skills']
    },
    domain: {
        type: String,
        required: [true, 'Please add job domain (e.g. IT, Healthcare, Finance)'],
        trim: true
    },
    experienceMin: {
        type: Number,
        default: 0
    },
    experienceMax: {
        type: Number,
        default: 10
    },
    location: {
        type: String,
        required: [true, 'Please add a location']
    },
    salaryMin: {
        type: Number,
        default: 0
    },
    salaryMax: {
        type: Number,
        default: 0
    },
    jobType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
        default: 'full-time'
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    companyName: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'closed'],
        default: 'active'
    },
    applicantCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Job', jobSchema);
