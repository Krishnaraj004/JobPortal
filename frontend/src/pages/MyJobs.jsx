import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyJobs, deleteJob } from '../services/api';
import { FiBriefcase, FiMapPin, FiUsers, FiEdit, FiTrash2, FiPlus, FiEye } from 'react-icons/fi';

const MyJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const { data } = await getMyJobs();
                setJobs(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this job?')) {
            try {
                await deleteJob(id);
                setJobs(jobs.filter(j => j._id !== id));
            } catch (err) {
                console.error(err);
            }
        }
    };

    if (loading) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h2>My Posted Jobs</h2>
                    <p>Manage your job listings</p>
                </div>
                <Link to="/post-job" className="btn btn-primary">
                    <FiPlus /> Post New Job
                </Link>
            </div>

            {jobs.length === 0 ? (
                <div className="empty-state">
                    <FiBriefcase className="empty-icon" />
                    <h3>No jobs posted yet</h3>
                    <p>Start by posting your first job listing</p>
                    <Link to="/post-job" className="btn btn-primary">Post a Job</Link>
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Job Title</th>
                                <th>Location</th>
                                <th>Type</th>
                                <th>Applicants</th>
                                <th>Status</th>
                                <th>Posted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map(job => (
                                <tr key={job._id}>
                                    <td>
                                        <div className="table-title">
                                            <strong>{job.title}</strong>
                                            <span className="table-subtitle">{job.requirements?.slice(0, 3).join(', ')}</span>
                                        </div>
                                    </td>
                                    <td><FiMapPin /> {job.location}</td>
                                    <td><span className={`job-type-badge small ${job.jobType}`}>{job.jobType}</span></td>
                                    <td><FiUsers /> {job.applicantCount || 0}</td>
                                    <td>
                                        <span className={`status-badge ${job.status}`}>{job.status}</span>
                                    </td>
                                    <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <Link to={`/applicants/${job._id}`} className="btn-icon" title="View Applicants">
                                                <FiEye />
                                            </Link>
                                            <button className="btn-icon danger" onClick={() => handleDelete(job._id)} title="Delete">
                                                <FiTrash2 />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default MyJobs;
