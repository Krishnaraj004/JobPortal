import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBriefcase, FiLogOut, FiUser, FiMenu, FiX, FiMessageSquare } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { getConversations } from '../services/api';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [hasMessages, setHasMessages] = useState(false);

    useEffect(() => {
        const checkMessages = async () => {
            if (user) {
                try {
                    const { data } = await getConversations();
                    setHasMessages(data.length > 0);
                } catch (err) {
                    console.error('Failed to fetch messages status', err);
                }
            }
        };
        checkMessages();
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="nav-container">
                <Link to="/" className="nav-brand">
                    <FiBriefcase className="brand-icon" />
                    <span>JobNest</span>
                </Link>

                <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <FiX /> : <FiMenu />}
                </button>

                <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
                    <Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>Jobs</Link>

                    {!user ? (
                        <>
                            <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>Login</Link>
                            <Link to="/register" className="nav-link btn-nav" onClick={() => setMenuOpen(false)}>Register</Link>
                        </>
                    ) : (
                        <>
                            {user.role === 'candidate' && (
                                <Link to="/my-applications" className="nav-link" onClick={() => setMenuOpen(false)}>My Applications</Link>
                            )}
                            {user.role === 'company' && (
                                <>
                                    <Link to="/post-job" className="nav-link" onClick={() => setMenuOpen(false)}>Post Job</Link>
                                    <Link to="/my-jobs" className="nav-link" onClick={() => setMenuOpen(false)}>My Jobs</Link>
                                </>
                            )}
                            {(user.role === 'company' || hasMessages) && (
                                <Link to="/messages" className="nav-link nav-icon-link" title="Messages" onClick={() => setMenuOpen(false)}>
                                    <FiMessageSquare />
                                </Link>
                            )}
                            <div className="nav-user">
                                <FiUser />
                                <span>{user.name}</span>
                                <span className="role-badge">{user.role}</span>
                            </div>
                            <button className="nav-link logout-btn" onClick={handleLogout}>
                                <FiLogOut /> Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
