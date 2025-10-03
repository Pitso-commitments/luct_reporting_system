import React, { useState, useEffect } from 'react';
import { reportAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';

const MyReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchMyReports();
    }, []);

    const fetchMyReports = async () => {
        try {
            setLoading(true);
            setError('');
            console.log('📋 Fetching lecturer reports...');
            
            const response = await reportAPI.getMyReports();
            console.log('✅ Reports API Response:', response);
            console.log('✅ Reports Data:', response.data);
            
            // Handle different response structures
            let reportsData = [];
            
            if (response.data && Array.isArray(response.data)) {
                // Case 1: Direct array response
                reportsData = response.data;
            } else if (response.data && response.data.reports) {
                // Case 2: { success: true, reports: [...] }
                reportsData = response.data.reports;
            } else if (response.data && Array.isArray(response.data.data)) {
                // Case 3: { data: [...] }
                reportsData = response.data.data;
            } else if (response.data && response.data.success && response.data.reports) {
                // Case 4: Our expected structure
                reportsData = response.data.reports;
            } else {
                console.warn('⚠️ Unexpected response structure:', response.data);
                reportsData = [];
            }

            // Ensure reportsData is an array
            if (!Array.isArray(reportsData)) {
                console.error('❌ reportsData is not an array:', reportsData);
                reportsData = [];
            }

            console.log('📊 Processed reports:', reportsData);
            setReports(reportsData);

        } catch (error) {
            console.error('❌ Error fetching reports:', error);
            setError('Failed to load reports. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Ensure filteredReports is always an array
    const filteredReports = Array.isArray(reports) ? reports.filter(report =>
        report &&
        report.course_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.course_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.class_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.topic_taught?.toLowerCase().includes(searchTerm.toLowerCase())
    ) : [];

    const formatDate = (dateString) => {
        if (!dateString) return 'No date';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'Invalid date';
        }
    };

    const getAttendancePercentage = (present, total) => {
        if (!total || total === 0) return 0;
        return Math.round((present / total) * 100);
    };

    const getAttendanceColor = (percentage) => {
        if (percentage >= 80) return 'success';
        if (percentage >= 60) return 'warning';
        return 'danger';
    };

    if (loading) return <LoadingSpinner text="Loading your reports..." />;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h4>📋 My Lecture Reports</h4>
                            <p className="text-muted mb-0">
                                View and manage all your submitted lecture reports
                            </p>
                        </div>
                        <button 
                            className="btn btn-primary"
                            onClick={fetchMyReports}
                            disabled={loading}
                        >
                            🔄 Refresh
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            <strong>Error:</strong> {error}
                            <button 
                                className="btn btn-sm btn-outline-danger ms-2"
                                onClick={fetchMyReports}
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* Search and Stats */}
                    <div className="row mb-4">
                        <div className="col-md-6">
                            <div className="input-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search reports by course, class, or topic..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <span className="input-group-text">🔍</span>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="card bg-light">
                                <div className="card-body py-2">
                                    <div className="row text-center">
                                        <div className="col-4">
                                            <h5 className="mb-0 text-primary">
                                                {Array.isArray(reports) ? reports.length : 0}
                                            </h5>
                                            <small>Total Reports</small>
                                        </div>
                                        <div className="col-4">
                                            <h5 className="mb-0 text-success">
                                                {Array.isArray(reports) ? reports.filter(r => r?.prl_feedback).length : 0}
                                            </h5>
                                            <small>With Feedback</small>
                                        </div>
                                        <div className="col-4">
                                            <h5 className="mb-0 text-info">
                                                {Array.isArray(reports) ? new Set(reports.map(r => r?.course_code)).size : 0}
                                            </h5>
                                            <small>Courses</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Reports List */}
                    {Array.isArray(filteredReports) && filteredReports.length > 0 ? (
                        <div className="row">
                            {filteredReports.map((report, index) => (
                                <div key={report?.id || index} className="col-12 mb-4">
                                    <div className="card">
                                        <div className="card-header d-flex justify-content-between align-items-center">
                                            <div>
                                                <h5 className="mb-1">
                                                    {report?.course_name || 'No Course Name'} ({report?.course_code || 'No Code'})
                                                </h5>
                                                <p className="mb-0 text-muted">
                                                    <strong>Class:</strong> {report?.class_name || 'No Class'} | 
                                                    <strong> Venue:</strong> {report?.venue || 'No Venue'} |
                                                    <strong> Week:</strong> {report?.week_of_reporting || 'No Week'}
                                                </p>
                                            </div>
                                            <div className="text-end">
                                                <span className="badge bg-primary me-2">
                                                    {formatDate(report?.date_of_lecture)}
                                                </span>
                                                <span className="badge bg-secondary">
                                                    {report?.scheduled_lecture_time || 'No Time'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <p><strong>📚 Topic:</strong> {report?.topic_taught || 'No Topic'}</p>
                                                    <p><strong>🎯 Learning Outcomes:</strong> {report?.learning_outcomes || 'No Outcomes'}</p>
                                                    {report?.lecturer_recommendations && (
                                                        <p><strong>💡 Recommendations:</strong> {report.lecturer_recommendations}</p>
                                                    )}
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="mb-3">
                                                        <strong>👥 Attendance:</strong>
                                                        <div className="mt-2">
                                                            <div className="d-flex justify-content-between">
                                                                <span>
                                                                    {report?.actual_students_present || 0} / {report?.total_registered_students || 0} students
                                                                </span>
                                                                <span className={`text-${getAttendanceColor(getAttendancePercentage(report?.actual_students_present, report?.total_registered_students))}`}>
                                                                    {getAttendancePercentage(report?.actual_students_present, report?.total_registered_students)}%
                                                                </span>
                                                            </div>
                                                            <div className="progress mt-1" style={{ height: '8px' }}>
                                                                <div 
                                                                    className={`progress-bar bg-${getAttendanceColor(getAttendancePercentage(report?.actual_students_present, report?.total_registered_students))}`}
                                                                    style={{ 
                                                                        width: `${getAttendancePercentage(report?.actual_students_present, report?.total_registered_students)}%` 
                                                                    }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <p><strong>🏛️ Faculty:</strong> {report?.faculty_name || 'No Faculty'}</p>
                                                    <p><strong>👨‍🏫 Lecturer:</strong> {report?.lecturer_name || 'No Lecturer'}</p>
                                                </div>
                                            </div>

                                            {/* PRL Feedback Section */}
                                            {report?.prl_feedback && (
                                                <div className="alert alert-info mt-3">
                                                    <strong>💬 PRL Feedback:</strong> {report.prl_feedback}
                                                </div>
                                            )}

                                            {/* No Feedback Notice */}
                                            {!report?.prl_feedback && (
                                                <div className="alert alert-light mt-3">
                                                    <small className="text-muted">
                                                        ⏳ Waiting for PRL feedback...
                                                    </small>
                                                </div>
                                            )}

                                            <div className="mt-3 pt-3 border-top">
                                                <small className="text-muted">
                                                    Report ID: {report?.id || 'No ID'} • 
                                                    Created: {report?.created_at ? new Date(report.created_at).toLocaleString() : 'Unknown'}
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : Array.isArray(reports) && reports.length === 0 ? (
                        <div className="text-center py-5">
                            <div className="alert alert-info">
                                <h5>📝 No Reports Yet</h5>
                                <p className="mb-3">You haven't submitted any lecture reports yet.</p>
                                <button 
                                    className="btn btn-primary"
                                    onClick={() => window.location.href = '/lecturer/dashboard?tab=create'}
                                >
                                    Create Your First Report
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <div className="alert alert-warning">
                                {Array.isArray(reports) && reports.length > 0 
                                    ? 'No reports match your search criteria.'
                                    : 'No reports available.'
                                }
                            </div>
                        </div>
                    )}

                    {/* Debug Info - Always show for now to help debugging */}
                    <div className="card mt-4 border-warning">
                        <div className="card-header bg-warning text-dark">
                            <h6 className="mb-0">🛠️ Debug Information</h6>
                        </div>
                        <div className="card-body">
                            <small>
                                <strong>Reports Type:</strong> {typeof reports}<br />
                                <strong>Is Array:</strong> {Array.isArray(reports).toString()}<br />
                                <strong>Total Reports:</strong> {Array.isArray(reports) ? reports.length : 'N/A'}<br />
                                <strong>Filtered Reports:</strong> {Array.isArray(filteredReports) ? filteredReports.length : 'N/A'}<br />
                                <strong>Search Term:</strong> "{searchTerm}"<br />
                                <strong>API Response Sample:</strong><br />
                                <pre style={{ fontSize: '10px', maxHeight: '200px', overflow: 'auto' }}>
                                    {JSON.stringify(reports, null, 2)}
                                </pre>
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyReports;