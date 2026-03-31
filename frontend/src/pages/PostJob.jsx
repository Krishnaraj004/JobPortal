import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob } from '../services/api';
import { FiBriefcase, FiMapPin, FiDollarSign, FiPlus, FiX } from 'react-icons/fi';

const PostJob = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        domain: '',
        description: '',
        requirements: [],
        experienceMin: 0,
        experienceMax: 5,
        location: '',
        salaryMin: '',
        salaryMax: '',
        jobType: 'full-time'
    });

    const addSkill = () => {
        if (skillInput.trim() && !formData.requirements.includes(skillInput.trim())) {
            setFormData({
                ...formData,
                requirements: [...formData.requirements, skillInput.trim()]
            });
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setFormData({
            ...formData,
            requirements: formData.requirements.filter(s => s !== skill)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.requirements.length === 0) {
            setError('Please add at least one skill/requirement');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await createJob(formData);
            navigate('/my-jobs');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="form-page">
                <div className="form-header">
                    <FiBriefcase className="form-icon" />
                    <h2>Post a New Job</h2>
                    <p>Fill in the details to create a new job listing</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit} className="post-job-form">
                    <div className="form-group">
                        <label>Job Title</label>
                        <input
                            type="text"
                            placeholder="e.g. Senior React Developer"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Job Domain</label>
                        <input
                            type="text"
                            placeholder="e.g. IT, Healthcare, Finance"
                            value={formData.domain}
                            onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Job Description</label>
                        <textarea
                            placeholder="Describe the role, responsibilities, and what a typical day looks like..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={6}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Required Skills</label>
                        <div className="skill-input-group">
                            <input
                                type="text"
                                placeholder="Add a skill (e.g. React, Node.js)"
                                value={skillInput}
                                onChange={(e) => setSkillInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                            />
                            <button type="button" className="btn btn-outline" onClick={addSkill}>
                                <FiPlus /> Add
                            </button>
                        </div>
                        <div className="skills-list">
                            {formData.requirements.map((skill, i) => (
                                <span key={i} className="skill-tag removable">
                                    {skill}
                                    <button type="button" onClick={() => removeSkill(skill)}><FiX /></button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label><FiBriefcase /> Min Experience (years)</label>
                            <input
                                type="number"
                                min="0"
                                value={formData.experienceMin}
                                onChange={(e) => setFormData({ ...formData, experienceMin: Number(e.target.value) })}
                            />
                        </div>
                        <div className="form-group">
                            <label><FiBriefcase /> Max Experience (years)</label>
                            <input
                                type="number"
                                min="0"
                                value={formData.experienceMax}
                                onChange={(e) => setFormData({ ...formData, experienceMax: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label><FiMapPin /> Location</label>
                        <input
                            type="text"
                            placeholder="e.g. Bangalore, India"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            required
                        />
                    </div>              

                    <div className="form-row">
                        <div className="form-group">
                            <label><FiDollarSign /> Min Salary (₹)</label>
                            <input
                                type="number"
                                placeholder="e.g. 500000"
                                value={formData.salaryMin}
                                onChange={(e) => setFormData({ ...formData, salaryMin: Number(e.target.value) })}
                            />
                        </div>
                        <div className="form-group">
                            <label><FiDollarSign /> Max Salary (₹)</label>
                            <input
                                type="number"
                                placeholder="e.g. 1500000"
                                value={formData.salaryMax}
                                onChange={(e) => setFormData({ ...formData, salaryMax: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Job Type</label>
                        <select
                            value={formData.jobType}
                            onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                        >
                            <option value="full-time">Full Time</option>
                            <option value="part-time">Part Time</option>
                            <option value="contract">Contract</option>
                            <option value="internship">Internship</option>
                            <option value="remote">Remote</option>
                        </select>
                    </div>

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? 'Publishing...' : 'Publish Job'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PostJob;
