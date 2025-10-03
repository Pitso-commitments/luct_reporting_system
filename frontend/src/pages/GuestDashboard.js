import React, { useState, useEffect } from 'react'; // Fixed: Import from React, not axios
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/authService';
import LoadingSpinner from '../components/common/LoadingSpinner';

const GuestDashboard = () => {
    const [reports, setReports] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchGuestData();
    }, []);

    const fetchGuestData = async () => {
        try {
            setLoading(true);
            const response = await dashboardService.getGuest();
            setReports(response.data.reports);
            setStats(response.data.stats);
        } catch (error) {
            setError('Failed to load data. Please try again later.');
            console.error('Error fetching guest data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner text="Loading public reports..." />;
    if (error) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="container mt-4">
            <div className="jumbotron bg-light p-5 rounded mb-4">
                <h1 className="display-4">LUCT Faculty Reporting System</h1>
                <p className="lead">Track lecture reports, attendance, and academic performance across all faculties.</p>
                <hr className="my-4" />
                <p>Login to access your personalized dashboard and contribute to the academic reporting system.</p>
                <div className="mt-4">
                    <Link to="/login" className="btn btn-primary btn-lg me-2">Login</Link>
                    <Link to="/register" className="btn btn-outline-primary btn-lg">Register</Link>
                </div>
            </div>

            {/* Statistics */}
            <div className="row mb-5">
                <div className="col-md-3">
                    <div className="card text-center">
                        <div className="card-body">
                            <h3 className="text-primary">{stats.total_reports || 0}</h3>
                            <p className="card-text">Total Reports</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center">
                        <div className="card-body">
                            <h3 className="text-success">{stats.avg_attendance ? Math.round(stats.avg_attendance) : 0}</h3>
                            <p className="card-text">Avg Attendance</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center">
                        <div className="card-body">
                            <h3 className="text-info">{stats.total_courses || 0}</h3>
                            <p className="card-text">Active Courses</p>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-center">
                        <div className="card-body">
                            <h3 className="text-warning">{stats.total_lecturers || 0}</h3>
                            <p className="card-text">Lecturers</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Reports */}
            <div className="row">
                <div className="col-12">
                    <h2>Recent Lecture Reports</h2>
                    <div className="row">
                        {reports.length > 0 ? (
                            reports.map(report => (
                                <div key={report.id} className="col-md-6 col-lg-4 mb-4">
                                    <div className="card h-100">
                                        <div className="card-body">
                                            <h5 className="card-title">{report.course_name}</h5>
                                            <h6 className="card-subtitle mb-2 text-muted">{report.course_code}</h6>
                                            <p className="card-text">
                                                <strong>Lecturer:</strong> {report.lecturer_name}<br/>
                                                <strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}<br/>
                                                <strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students}<br/>
                                                <strong>Topic:</strong> {report.topic_taught.substring(0, 100)}...
                                            </p>
                                        </div>
                                        <div className="card-footer bg-transparent">
                                            <small className="text-muted">
                                                Week {report.week_of_reporting} • {report.venue}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12">
                                <div className="alert alert-info">
                                    No reports available yet. Check back later!
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GuestDashboard;