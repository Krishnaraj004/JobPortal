import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJob, applyJob } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiSend, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';

const JobDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [showApplyForm, setShowApplyForm] = useState(false);
    const [resume, setResume] = useState(null);
    const [coverLetter, setCoverLetter] = useState('');
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const { data } = await getJob(id);
                setJob(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    const handleApply = async (e) => {
        e.preventDefault();
        if (!resume) {
            setError('Please upload your resume');
            return;
        }

        setApplying(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('jobId', id);
            formData.append('resume', resume);
            formData.append('coverLetter', coverLetter);

            await applyJob(formData);
            setSuccess('Application submitted successfully!');
            setShowApplyForm(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to apply');
        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    if (!job) {
        return (
            <div className="page-container">
                <div className="empty-state">
                    <h3>Job not found</h3>
                    <button className="btn btn-primary" onClick={() => navigate('/')}>Browse Jobs</button>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <button className="btn-back" onClick={() => navigate(-1)}>
                <FiArrowLeft /> Back
            </button>

            <div className="job-detail-layout">
                <div className="job-detail-main">
                    <div className="job-detail-header">
                        <div className="company-avatar large">
                            {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
                        </div>
                        <div>
                            <h1>{job.title}</h1>
                            <p className="company-name">{job.companyName}</p>
                            <div className="job-meta">
                                <span><FiMapPin /> {job.location}</span>
                                <span><FiBriefcase /> {job.experienceMin}-{job.experienceMax} yrs</span>
                                <span><FiDollarSign /> ₹{job.salaryMin?.toLocaleString()} - ₹{job.salaryMax?.toLocaleString()}</span>
                                <span className={`job-type-badge ${job.jobType}`}>{job.jobType}</span>
                            </div>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Job Description</h3>
                        <div className="description-content">
                            {job.description?.split('\n').map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Required Skills</h3>
                        <div className="skills-list">
                            {job.requirements?.map((skill, i) => (
                                <span key={i} className="skill-tag large">{skill}</span>
                            ))}
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Experience</h3>
                        <p>{job.experienceMin} - {job.experienceMax} years of experience</p>
                    </div>
                </div>

                <div className="job-detail-sidebar">
                    <div className="sidebar-card">
                        <h3>Job Summary</h3>
                        <div className="summary-item">
                            <FiClock />
                            <div>
                                <span className="label">Posted</span>
                                <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div className="summary-item">
                            <FiBriefcase />
                            <div>
                                <span className="label">Job Type</span>
                                <span className="capitalize">{job.jobType}</span>
                            </div>
                        </div>
                        <div className="summary-item">
                            <FiMapPin />
                            <div>
                                <span className="label">Location</span>
                                <span>{job.location}</span>
                            </div>
                        </div>

                        {user?.role === 'candidate' && !success && (
                            <button
                                className="btn btn-primary btn-block"
                                onClick={() => setShowApplyForm(!showApplyForm)}
                            >
                                <FiSend /> Apply Now
                            </button>
                        )}

                        {success && (
                            <div className="alert alert-success">
                                <FiCheckCircle /> {success}
                            </div>
                        )}

                        {!user && (
                            <button className="btn btn-primary btn-block" onClick={() => navigate('/login')}>
                                Login to Apply
                            </button>
                        )}
                    </div>

                    {showApplyForm && (
                        <div className="sidebar-card apply-form-card">
                            <h3>Apply for this position</h3>
                            {error && <div className="alert alert-error">{error}</div>}
                            <form onSubmit={handleApply}>
                                <div className="form-group">
                                    <label>Resume (PDF)</label>
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={(e) => setResume(e.target.files[0])}
                                        className="file-input"
                                    />
                                </div>
                                {/* <div className="form-group">
                                    <label>Cover Letter (Optional)</label>
                                    <textarea
                                        placeholder="Tell us why you're a great fit..."
                                        value={coverLetter}
                                        onChange={(e) => setCoverLetter(e.target.value)}
                                        rows={4}
                                    />
                                </div> */}
                                <button type="submit" className="btn btn-primary btn-block" disabled={applying}>
                                    {applying ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default JobDetail;
