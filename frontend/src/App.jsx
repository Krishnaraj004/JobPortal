import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import JobList from './pages/JobList';
import JobDetail from './pages/JobDetail';
import PostJob from './pages/PostJob';
import MyJobs from './pages/MyJobs';
import Applicants from './pages/Applicants';
import MyApplications from './pages/MyApplications';
import Messages from './pages/Messages';
import './App.css';

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="app">
                    <Navbar />
                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<JobList />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/jobs/:id" element={<JobDetail />} />

                            {/* Company Routes */}
                            <Route path="/post-job" element={
                                <ProtectedRoute role="company"><PostJob /></ProtectedRoute>
                            } />
                            <Route path="/my-jobs" element={
                                <ProtectedRoute role="company"><MyJobs /></ProtectedRoute>
                            } />
                            <Route path="/applicants/:jobId" element={
                                <ProtectedRoute role="company"><Applicants /></ProtectedRoute>
                            } />

                            {/* Candidate Routes */}
                            <Route path="/my-applications" element={
                                <ProtectedRoute role="candidate"><MyApplications /></ProtectedRoute>
                            } />

                            {/* Shared Routes */}
                            <Route path="/messages" element={
                                <ProtectedRoute><Messages /></ProtectedRoute>
                            } />
                        </Routes>
                    </main>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
