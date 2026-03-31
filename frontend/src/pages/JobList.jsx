import { useState, useEffect } from 'react';
import { getJobs } from '../services/api';
import JobCard from '../components/JobCard';
import { FiSearch, FiMapPin, FiFilter, FiBriefcase, FiUsers, FiTrendingUp } from 'react-icons/fi';

const JobList = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');
    const [jobType, setJobType] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = { page, limit: 9 };
            if (search) params.search = search;
            if (location) params.location = location;
            if (jobType) params.jobType = jobType;

            const { data } = await getJobs(params);
            setJobs(data.jobs);
            setTotalPages(data.pages);
            setTotal(data.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, [page, jobType]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchJobs();
    };

    return (
        <div className="page-container">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1>Find Your <span className="gradient-text">Dream Job</span></h1>
                    <p>Discover thousands of job opportunities from top companies worldwide</p>

                    <form className="search-bar" onSubmit={handleSearch}>
                        <div className="search-input-group">
                            <FiSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder="Job title, skill, or company..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="search-input-group">
                            <FiMapPin className="search-icon" />
                            <input
                                type="text"
                                placeholder="Location..."
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary search-btn">
                            Search Jobs
                        </button>
                    </form>

                    <div className="hero-stats">
                        <div className="stat">
                            <FiBriefcase />
                            <span><strong>{total}</strong> Active Jobs</span>
                        </div>
                        <div className="stat">
                            <FiUsers />
                            <span><strong>5K+</strong> Companies</span>
                        </div>
                        <div className="stat">
                            <FiTrendingUp />
                            <span><strong>10K+</strong> Placed</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Filters */}
            <section className="filters-section">
                <div className="filter-label">
                    <FiFilter /> Filter by type:
                </div>
                <div className="filter-tags">
                    {['', 'full-time', 'part-time', 'contract', 'internship', 'remote'].map(type => (
                        <button
                            key={type}
                            className={`filter-tag ${jobType === type ? 'active' : ''}`}
                            onClick={() => { setJobType(type); setPage(1); }}
                        >
                            {type || 'All'}
                        </button>
                    ))}
                </div>
            </section>

            {/* Job Listings */}
            <section className="jobs-section">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading jobs...</p>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="empty-state">
                        <FiBriefcase className="empty-icon" />
                        <h3>No jobs found</h3>
                        <p>Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <>
                        <div className="jobs-grid">
                            {jobs.map(job => (
                                <JobCard key={job._id} job={job} />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    className="btn btn-outline"
                                    disabled={page === 1}
                                    onClick={() => setPage(p => p - 1)}
                                >
                                    Previous
                                </button>
                                <span className="page-info">Page {page} of {totalPages}</span>
                                <button
                                    className="btn btn-outline"
                                    disabled={page === totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    );
};

export default JobList;
