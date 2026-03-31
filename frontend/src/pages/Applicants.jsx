import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJobApplications, updateApplicationStatus, scoreResume } from '../services/api';
import ResumeScoreCard from '../components/ResumeScoreCard';
import { FiArrowLeft, FiUser, FiMail, FiPhone, FiFileText, FiCheck, FiX, FiCpu, FiDownload, FiMessageSquare } from 'react-icons/fi';

const Applicants = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scoring, setScoring] = useState({});
    const [selectedApp, setSelectedApp] = useState(null);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const { data } = await getJobApplications(jobId);
                const sortedData = data.sort((a, b) => (b.resumeScore || 0) - (a.resumeScore || 0));
                setApplications(sortedData);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, [jobId]);

    const handleStatusUpdate = async (appId, status) => {
        try {
            const { data } = await updateApplicationStatus(appId, status);
            setApplications(applications.map(app =>
                app._id === appId ? { ...app, status: data.status } : app
            ));
        } catch (err) {
            console.error(err);
        }
    };

    const handleScore = async (appId) => {
        setScoring({ ...scoring, [appId]: true });
        try {
            const { data } = await scoreResume(appId);
            setApplications(applications.map(app =>
                app._id === appId ? { ...app, ...data } : app
            ));
        } catch (err) {
            console.error(err);
        } finally {
            setScoring({ ...scoring, [appId]: false });
        }
    };

    if (loading) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    return (
        <div className="page-container">
            <button className="btn-back" onClick={() => navigate('/my-jobs')}>
                <FiArrowLeft /> Back to My Jobs
            </button>

            <div className="page-header">
                <div>
                    <h2>Applicants</h2>
                    <p>{applications.length} application(s) received</p>
                </div>
            </div>

            {applications.length === 0 ? (
                <div className="empty-state">
                    <FiUser className="empty-icon" />
                    <h3>No applications yet</h3>
                    <p>Applications will appear here when candidates apply</p>
                </div>
            ) : (
                <div className="applicants-grid">
                    {applications.map(app => (
                        <div key={app._id} className="applicant-card">
                            <div className="applicant-header">
                                <div className="applicant-avatar">
                                    {app.candidate?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div className="applicant-info">
                                    <h3>{app.candidate?.name}</h3>
                                    <p><FiMail /> {app.candidate?.email}</p>
                                    {app.candidate?.phone && <p><FiPhone /> {app.candidate?.phone}</p>}
                                </div>
                                <span className={`status-badge ${app.status}`}>{app.status}</span>
                            </div>

                            {app.candidate?.skills?.length > 0 && (
                                <div className="applicant-skills">
                                    {app.candidate.skills.map((skill, i) => (
                                        <span key={i} className="skill-tag small">{skill}</span>
                                    ))}
                                </div>
                            )}

                            {app.candidate?.experience > 0 && (
                                <p className="applicant-exp">{app.candidate.experience} years experience</p>
                            )}

                            {app.coverLetter && (
                                <div className="cover-letter">
                                    <strong>Cover Letter:</strong>
                                    <p>{app.coverLetter}</p>
                                </div>
                            )}

                            <div className="score-section">
                                <div className="total-score-display">
                                    <span className="score-num">{app.resumeScore || 0}%</span>
                                    <span className="score-text">Match Score</span>
                                </div>
                            </div>

                            <div className="applicant-actions">
                                <a
                                    href={`http://localhost:5000/${app.resume?.replace(/\\/g, '/')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-outline btn-sm"
                                >
                                    <FiDownload /> Resume
                                </a>
                                {app.status !== 'shortlisted' && (
                                    <button
                                        className="btn btn-success btn-sm"
                                        onClick={() => handleStatusUpdate(app._id, 'shortlisted')}
                                    >
                                        <FiCheck /> Shortlist
                                    </button>
                                )}
                                {app.status !== 'rejected' && (
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleStatusUpdate(app._id, 'rejected')}
                                    >
                                        <FiX /> Reject
                                    </button>
                                )}
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => navigate(`/messages?user=${app.candidate?._id}`)}
                                >
                                    <FiMessageSquare /> Message
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Applicants;
