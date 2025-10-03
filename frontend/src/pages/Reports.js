import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { reportService } from '../services/authService';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Reports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStream, setFilterStream] = useState('');

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            setLoading(true);
            let response;
            if (user.role === 'lecturer') {
                response = await reportService.getMyReports();
            } else {
                response = await reportService.getAllReports();
            }
            setReports(response.data);
        } catch (error) {
            console.error('Error fetching reports:', error);
            alert('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    const filteredReports = reports.filter(report => {
        const matchesSearch = 
            report.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.topic_taught.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStream = !filterStream || report.course_code.includes(filterStream);

        return matchesSearch && matchesStream;
    });

    if (loading) return <LoadingSpinner text="Loading reports..." />;

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Lecture Reports</h2>
                <div>
                    {user.role === 'lecturer' && (
                        <button 
                            className="btn btn-primary"
                            onClick={() => window.location.href = '/dashboard?tab=create'}
                        >
                            Create New Report
                        </button>
                    )}
                </div>
            </div>

            {/* Search and Filter */}
            <div className="row mb-4">
                <div className="col-md-6">
                    <div className="input-group">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search reports by course, topic, or lecturer..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button className="btn btn-outline-secondary" type="button">
                            🔍
                        </button>
                    </div>
                </div>
                <div className="col-md-3">
                    <select 
                        className="form-select"
                        value={filterStream}
                        onChange={(e) => setFilterStream(e.target.value)}
                    >
                        <option value="">All Streams</option>
                        <option value="CS">Computer Science</option>
                        <option value="SE">Software Engineering</option>
                        <option value="DS">Data Science</option>
                    </select>
                </div>
                <div className="col-md-3">
                    <div className="form-text">
                        Showing {filteredReports.length} of {reports.length} reports
                    </div>
                </div>
            </div>

            {/* Reports List */}
            <div className="row">
                {filteredReports.length > 0 ? (
                    filteredReports.map(report => (
                        <div key={report.id} className="col-12 mb-4">
                            <div className="card">
                                <div className="card-header d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0">
                                        {report.course_name} ({report.course_code}) - {report.class_name}
                                    </h5>
                                    <div>
                                        <span className="badge bg-primary me-2">Week {report.week_of_reporting}</span>
                                        <span className="badge bg-secondary">{report.venue}</span>
                                    </div>
                                </div>
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-6">
                                            <p><strong>Lecturer:</strong> {report.lecturer_name}</p>
                                            <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                                            <p><strong>Time:</strong> {new Date(report.scheduled_lecture_time).toLocaleTimeString()}</p>
                                            <p>
                                                <strong>Attendance:</strong> 
                                                <span className={report.actual_students_present / report.total_registered_students < 0.5 ? 'text-danger fw-bold' : 'text-success fw-bold'}>
                                                    {report.actual_students_present} / {report.total_registered_students} 
                                                    ({((report.actual_students_present / report.total_registered_students) * 100).toFixed(1)}%)
                                                </span>
                                            </p>
                                        </div>
                                        <div className="col-md-6">
                                            <p><strong>Topic:</strong> {report.topic_taught}</p>
                                            <p><strong>Learning Outcomes:</strong> {report.learning_outcomes}</p>
                                            {report.lecturer_recommendations && (
                                                <p><strong>Recommendations:</strong> {report.lecturer_recommendations}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* PRL Feedback */}
                                    {report.prl_feedback && (
                                        <div className="alert alert-info mt-3">
                                            <strong>PRL Feedback:</strong> {report.prl_feedback}
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="mt-3">
                                        {user.role === 'student' && (
                                            <button 
                                                className="btn btn-outline-warning btn-sm"
                                                onClick={() => window.location.href = `/dashboard?tab=rate&report=${report.id}`}
                                            >
                                                Rate This Lecture
                                            </button>
                                        )}
                                        {user.role === 'prl' && !report.prl_feedback && (
                                            <button 
                                                className="btn btn-outline-primary btn-sm"
                                                onClick={() => window.location.href = `/dashboard?tab=feedback`}
                                            >
                                                Add Feedback
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="card-footer text-muted">
                                    Reported on {new Date(report.created_at).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-12">
                        <div className="alert alert-info text-center">
                            {reports.length === 0 ? 'No reports found.' : 'No reports match your search criteria.'}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;