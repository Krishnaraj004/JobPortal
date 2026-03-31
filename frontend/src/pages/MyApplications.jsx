import { useState, useEffect } from 'react';
import { getMyApplications } from '../services/api';
import { FiBriefcase, FiMapPin, FiClock, FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi';

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const { data } = await getMyApplications();
                setApplications(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const getStatusIcon = (status) => {
        switch (status) {
            case 'shortlisted': return <FiCheckCircle className="status-icon success" />;
            case 'rejected': return <FiXCircle className="status-icon danger" />;
            case 'reviewed': return <FiLoader className="status-icon warning" />;
            default: return <FiClock className="status-icon pending" />;
        }
    };

    if (loading) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h2>My Applications</h2>
                    <p>Track the status of your job applications</p>
                </div>
            </div>

            {applications.length === 0 ? (
                <div className="empty-state">
                    <FiBriefcase className="empty-icon" />
                    <h3>No applications yet</h3>
                    <p>Start applying to jobs to see your applications here</p>
                </div>
            ) : (
                <div className="applications-list">
                    {applications.map(app => (
                        <div key={app._id} className="application-card">
                            <div className="application-status-indicator">
                                {getStatusIcon(app.status)}
                            </div>
                            <div className="application-info">
                                <h3>{app.job?.title || 'Job Unavailable'}</h3>
                                <p className="company-name">{app.job?.companyName}</p>
                                <div className="application-meta">
                                    {app.job?.location && <span><FiMapPin /> {app.job.location}</span>}
                                    {app.job?.jobType && <span className={`job-type-badge small ${app.job.jobType}`}>{app.job.jobType}</span>}
                                </div>
                            </div>
                            <div className="application-right">
                                <span className={`status-badge large ${app.status}`}>{app.status}</span>
                                <span className="applied-date">Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                                {/* {app.resumeScore !== null && app.resumeScore !== undefined && (
                                    <div className="mini-score">
                                        <span className="score-label">Resume Score</span>
                                        <span className={`score-value ${app.resumeScore >= 70 ? 'good' : app.resumeScore >= 40 ? 'avg' : 'low'}`}>
                                            {app.resumeScore}/100
                                        </span>
                                    </div>
                                )} */}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyApplications;
