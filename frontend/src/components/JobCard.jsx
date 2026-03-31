import { FiMapPin, FiBriefcase, FiClock, FiDollarSign } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const JobCard = ({ job }) => {
    const formatSalary = (min, max) => {
        if (!min && !max) return 'Not Disclosed';
        if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`;
        if (min) return `₹${min.toLocaleString()}+`;
        return `Up to ₹${max.toLocaleString()}`;
    };

    const getTimeAgo = (date) => {
        const diff = Date.now() - new Date(date).getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Today';
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days} days ago`;
        if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
        return `${Math.floor(days / 30)} months ago`;
    };

    return (
        <Link to={`/jobs/${job._id}`} className="job-card">
            <div className="job-card-header">
                <div className="company-avatar">
                    {job.companyName?.charAt(0)?.toUpperCase() || 'C'}
                </div>
                <div className="job-card-title">
                    <h3>{job.title}</h3>
                    <p className="company-name">{job.companyName}</p>
                </div>
                <span className={`job-type-badge ${job.jobType}`}>{job.jobType}</span>
            </div>

            <div className="job-card-details">
                <span><FiMapPin /> {job.location}</span>
                <span><FiBriefcase /> {job.experienceMin}-{job.experienceMax} yrs</span>
                <span><FiDollarSign /> {formatSalary(job.salaryMin, job.salaryMax)}</span>
            </div>

            <div className="job-card-skills">
                {job.requirements?.slice(0, 4).map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                ))}
                {job.requirements?.length > 4 && (
                    <span className="skill-tag more">+{job.requirements.length - 4}</span>
                )}
            </div>

            <div className="job-card-footer">
                <span className="posted-time"><FiClock /> {getTimeAgo(job.createdAt)}</span>
                <span className="applicant-count">{job.applicantCount || 0} applicants</span>
            </div>
        </Link>
    );
};

export default JobCard;
