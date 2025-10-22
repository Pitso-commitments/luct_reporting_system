import React, { useState, useEffect } from 'react';
import { reportAPI, courseAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ManageCourses from './ManageCourses';
import AssignLecturer from './AssignLecturer';

const PLDashboard = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [courses, setCourses] = useState([]);
    const [lecturers, setLecturers] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [searchTerm, setSearchTerm] = useState('');
    const [exportLoading, setExportLoading] = useState(false);
    const [feedbackMap, setFeedbackMap] = useState({});
    const [submittingFeedback, setSubmittingFeedback] = useState({});

    useEffect(() => {
        fetchPLData();
    }, []);

    const fetchPLData = async () => {
        try {
            setLoading(true);
            console.log(' Fetching PL dashboard data...');

            const [reportsRes, coursesRes, lecturersRes] = await Promise.all([
                reportAPI.getAllReports(),
                courseAPI.getMyCourses(), 
                courseAPI.getLecturers()
            ]);

            console.log(' Data loaded:', {
                reports: reportsRes.data?.length || 0,
                courses: coursesRes.data?.length || 0,
                lecturers: lecturersRes.data?.length || 0
            });

            setReports(reportsRes.data || []);
            setCourses(coursesRes.data || []);
            setLecturers(lecturersRes.data || []);
            calculateStats(reportsRes.data || [], coursesRes.data || [], lecturersRes.data || []);
            
        } catch (error) {
            console.error(' Error fetching PL data:', error);
            alert('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (reportsData, coursesData, lecturersData) => {
        const totalReports = reportsData.length;
        const totalCourses = coursesData.length;
        const totalLecturers = lecturersData.length;
        
        let avgAttendance = 0;
        if (totalReports > 0) {
            const validReports = reportsData.filter(report => 
                report.total_registered_students > 0
            );
            if (validReports.length > 0) {
                const totalAttendance = validReports.reduce((sum, report) => {
                    return sum + (report.actual_students_present / report.total_registered_students);
                }, 0);
                avgAttendance = (totalAttendance / validReports.length) * 100;
            }
        }

        const assignedCourses = coursesData.filter(course => course.assigned_lecturer_id).length;

        setStats({
            totalReports,
            totalCourses,
            totalLecturers,
            avgAttendance: avgAttendance.toFixed(1),
            assignedCourses,
            assignmentRate: totalCourses > 0 ? ((assignedCourses / totalCourses) * 100).toFixed(1) : 0
        });
    };

    // COMPLETE EXPORT FUNCTION
    const exportReportsToExcel = async () => {
        try {
            setExportLoading(true);
            console.log(' Exporting reports to Excel...');

            const response = await reportAPI.exportReports();
            
            // Create blob from response
            const blob = new Blob([response.data], { 
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
            });
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // Get filename from response headers or use default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `luct-reports-${new Date().toISOString().split('T')[0]}.xlsx`;
            
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }
            
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            
            // Clean up URL
            window.URL.revokeObjectURL(url);
            
            console.log(' Reports exported successfully');
            
            // Show success message
            setTimeout(() => {
                alert(` Reports exported successfully!\n\nFile: ${filename}\nTotal Reports: ${reports.length}`);
            }, 100);
            
        } catch (error) {
            console.error(' Export error:', error);
            
            let errorMessage = 'Failed to export reports. ';
            if (error.response?.status === 404) {
                errorMessage += 'No reports found to export.';
            } else if (error.response?.data?.error) {
                errorMessage += error.response.data.error;
            } else if (error.code === 'ECONNABORTED') {
                errorMessage += 'Request timeout. Please try again.';
            } else {
                errorMessage += 'Please try again.';
            }
            
            alert(errorMessage);
        } finally {
            setExportLoading(false);
        }
    };

    const filteredReports = reports.filter(report =>
        report.course_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.course_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.lecturer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.topic_taught?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const recentReports = reports.slice(0, 10);

    if (loading) return <LoadingSpinner text="Loading Program Leader Dashboard..." />;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    {/* Welcome Header */}
                    <div className="card bg-primary text-white mb-4">
                        <div className="card-body">
                            <div className="row align-items-center">
                                <div className="col-md-8">
                                    <h2 className="mb-1"> Program Leader Dashboard</h2>
                                    <p className="mb-0 opacity-75">
                                        Welcome back, {user?.name}! Manage courses, lecturers, and monitor faculty performance.
                                    </p>
                                </div>
                                <div className="col-md-4 text-end">
                                    <div className="alert alert-light mb-0">
                                        <strong>Faculty:</strong> {user?.faculty}<br/>
                                        <strong>Stream:</strong> {user?.stream}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="row mb-4">
                        <div className="col-xl-2 col-md-4 col-6 mb-3">
                            <div className="card text-white bg-primary h-100">
                                <div className="card-body text-center">
                                    <h5 className="card-title">Total Reports</h5>
                                    <h2>{stats.totalReports || 0}</h2>
                                    <small>All Time</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-md-4 col-6 mb-3">
                            <div className="card text-white bg-success h-100">
                                <div className="card-body text-center">
                                    <h5 className="card-title">Total Courses</h5>
                                    <h2>{stats.totalCourses || 0}</h2>
                                    <small>Active</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-md-4 col-6 mb-3">
                            <div className="card text-white bg-info h-100">
                                <div className="card-body text-center">
                                    <h5 className="card-title">Lecturers</h5>
                                    <h2>{stats.totalLecturers || 0}</h2>
                                    <small>In Faculty</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-md-4 col-6 mb-3">
                            <div className="card text-white bg-warning h-100">
                                <div className="card-body text-center">
                                    <h5 className="card-title">Avg Attendance</h5>
                                    <h2>{stats.avgAttendance || 0}%</h2>
                                    <small>Overall</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-md-4 col-6 mb-3">
                            <div className="card text-white bg-dark h-100">
                                <div className="card-body text-center">
                                    <h5 className="card-title">Assigned</h5>
                                    <h2>{stats.assignedCourses || 0}/{stats.totalCourses || 0}</h2>
                                    <small>Courses</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-2 col-md-4 col-6 mb-3">
                            <div className="card text-white bg-secondary h-100">
                                <div className="card-body text-center">
                                    <h5 className="card-title">Assignment Rate</h5>
                                    <h2>{stats.assignmentRate || 0}%</h2>
                                    <small>Completed</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Export Button */}
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <button 
                                className="btn btn-success"
                                onClick={exportReportsToExcel}
                                disabled={exportLoading || reports.length === 0}
                            >
                                {exportLoading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Exporting...
                                    </>
                                ) : (
                                    ' Export Reports to Excel'
                                )}
                            </button>
                            {reports.length === 0 && (
                                <small className="text-muted ms-2">(No reports available)</small>
                            )}
                        </div>
                        <div>
                            <button 
                                className="btn btn-primary"
                                onClick={fetchPLData}
                                disabled={loading}
                            >
                                 Refresh Data
                            </button>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="card">
                        <div className="card-header">
                            <ul className="nav nav-tabs card-header-tabs">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('overview')}
                                    >
                                         Overview
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'courses' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('courses')}
                                    >
                                         Manage Courses
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'assign' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('assign')}
                                    >
                                         Assign Lecturers
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('reports')}
                                    >
                                         All Reports ({reports.length})
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div className="card-body">
                            {/* Overview Tab */}
                            {activeTab === 'overview' && (
                                <div>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="card">
                                                <div className="card-header bg-primary text-white">
                                                    <h5 className="mb-0"> Recent Reports</h5>
                                                </div>
                                                <div className="card-body">
                                                    {recentReports.length > 0 ? (
                                                        <div className="list-group list-group-flush">
                                                            {recentReports.map(report => (
                                                                <div key={report.id} className="list-group-item">
                                                                    <div className="d-flex justify-content-between align-items-start">
                                                                        <div>
                                                                            <h6 className="mb-1">{report.course_name}</h6>
                                                                            <small className="text-muted">
                                                                                 {report.lecturer_name} •  {new Date(report.date_of_lecture).toLocaleDateString()}
                                                                            </small>
                                                                            <br/>
                                                                            <small>
                                                                                 {report.actual_students_present}/{report.total_registered_students} students • 
                                                                                 {report.total_registered_students > 0 ? 
                                                                                    Math.round((report.actual_students_present / report.total_registered_students) * 100) : 0}%
                                                                            </small>
                                                                        </div>
                                                                        <span className="badge bg-primary">
                                                                            {report.course_code}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-4">
                                                            <div className="alert alert-info">
                                                                No reports available yet.
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="card">
                                                <div className="card-header bg-success text-white">
                                                    <h5 className="mb-0"> Course Summary</h5>
                                                </div>
                                                <div className="card-body">
                                                    {courses.length > 0 ? (
                                                        <div className="list-group list-group-flush">
                                                            {courses.slice(0, 8).map(course => (
                                                                <div key={course.id} className="list-group-item">
                                                                    <div className="d-flex justify-content-between align-items-start">
                                                                        <div>
                                                                            <h6 className="mb-1">{course.course_name}</h6>
                                                                            <small className="text-muted">
                                                                                {course.course_code} • {course.stream}
                                                                            </small>
                                                                            <br/>
                                                                            <small>
                                                                                 {course.total_registered_students} students • 
                                                                                {course.assigned_lecturer_id ? (
                                                                                    <span className="text-success">  Assigned</span>
                                                                                ) : (
                                                                                    <span className="text-warning">  Pending</span>
                                                                                )}
                                                                            </small>
                                                                        </div>
                                                                        <span className={`badge ${course.assigned_lecturer_id ? 'bg-success' : 'bg-warning'}`}>
                                                                            {course.assigned_lecturer_id ? 'Active' : 'Unassigned'}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-4">
                                                            <div className="alert alert-info">
                                                                No courses available yet.
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Manage Courses Tab */}
                            {activeTab === 'courses' && (
                                <ManageCourses 
                                    courses={courses} 
                                    onCoursesUpdate={fetchPLData} 
                                />
                            )}

                            {/* Assign Lecturers Tab */}
                            {activeTab === 'assign' && (
                                <AssignLecturer 
                                    courses={courses} 
                                    lecturers={lecturers}
                                    onAssignmentUpdate={fetchPLData} 
                                />
                            )}

                            {/* All Reports Tab */}
                            {activeTab === 'reports' && (
                                <div>
                                    <div className="row mb-4">
                                        <div className="col-md-6">
                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Search reports by course, lecturer, or topic..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                />
                                                <span className="input-group-text"></span>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="d-flex justify-content-end align-items-center h-100">
                                                <span className="text-muted">
                                                    Showing {filteredReports.length} of {reports.length} reports
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {filteredReports.length > 0 ? (
                                        <div className="row">
                                            {filteredReports.map(report => (
                                                <div key={report.id} className="col-12 mb-4">
                                                    <div className="card">
                                                        <div className="card-header d-flex justify-content-between align-items-center">
                                                            <div>
                                                                <h5 className="mb-1">
                                                                    {report.course_name} ({report.course_code})
                                                                </h5>
                                                                <p className="mb-0 text-muted">
                                                                    <strong>Class:</strong> {report.class_name} • 
                                                                    <strong> Lecturer:</strong> {report.lecturer_name} • 
                                                                    <strong> Week:</strong> {report.week_of_reporting}
                                                                </p>
                                                            </div>
                                                            <div className="text-end">
                                                                <span className="badge bg-primary me-2">
                                                                    {new Date(report.date_of_lecture).toLocaleDateString()}
                                                                </span>
                                                                <span className="badge bg-secondary">
                                                                    {report.scheduled_lecture_time}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="card-body">
                                                            <div className="row">
                                                                <div className="col-md-6">
                                                                    <p><strong> Topic:</strong> {report.topic_taught}</p>
                                                                    <p><strong> Learning Outcomes:</strong> {report.learning_outcomes}</p>
                                                                    {report.lecturer_recommendations && (
                                                                        <p><strong> Recommendations:</strong> {report.lecturer_recommendations}</p>
                                                                    )}
                                                                </div>
                                                                <div className="col-md-6">
                                                                    <div className="mb-3">
                                                                        <strong> Attendance:</strong>
                                                                        <div className="mt-2">
                                                                            <div className="d-flex justify-content-between">
                                                                                <span>
                                                                                    {report.actual_students_present} / {report.total_registered_students} students
                                                                                </span>
                                                                                <span className="text-success">
                                                                                    {report.total_registered_students > 0 ? 
                                                                                        Math.round((report.actual_students_present / report.total_registered_students) * 100) : 0}%
                                                                                </span>
                                                                            </div>
                                                                            <div className="progress mt-1" style={{ height: '8px' }}>
                                                                                <div 
                                                                                    className="progress-bar bg-success"
                                                                                    style={{ 
                                                                                        width: `${report.total_registered_students > 0 ? 
                                                                                            (report.actual_students_present / report.total_registered_students) * 100 : 0}%` 
                                                                                    }}
                                                                                ></div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <p><strong> Faculty:</strong> {report.faculty_name}</p>
                                                                    <p><strong> Venue:</strong> {report.venue}</p>
                                                                </div>
                                                            </div>

                                                            {report.prl_feedback ? (
                                                                <div className="alert alert-info mt-3">
                                                                    <strong> PRL Feedback:</strong> {report.prl_feedback}
                                                                </div>
                                                            ) : (
                                                                <div className="mt-3">
                                                                    <label className="form-label"><strong>Add Feedback:</strong></label>
                                                                    <textarea
                                                                        className="form-control mb-2"
                                                                        rows={3}
                                                                        placeholder="Provide your feedback or reflection for this report..."
                                                                        value={feedbackMap[report.id] || ''}
                                                                        onChange={(e) => setFeedbackMap({ ...feedbackMap, [report.id]: e.target.value })}
                                                                    />
                                                                    <div className="d-flex justify-content-end">
                                                                        <button
                                                                            className="btn btn-sm btn-primary"
                                                                            disabled={!feedbackMap[report.id] || submittingFeedback[report.id]}
                                                                            onClick={async () => {
                                                                                try {
                                                                                    setSubmittingFeedback({ ...submittingFeedback, [report.id]: true });
                                                                                    await reportAPI.addFeedback(report.id, feedbackMap[report.id]);
                                                                                    alert('Feedback submitted successfully');
                                                                                    // clear and refresh
                                                                                    setFeedbackMap({ ...feedbackMap, [report.id]: '' });
                                                                                    fetchPLData();
                                                                                } catch (error) {
                                                                                    console.error('Error submitting feedback:', error);
                                                                                    alert('Failed to submit feedback. ' + (error.response?.data?.error || ''));
                                                                                } finally {
                                                                                    setSubmittingFeedback({ ...submittingFeedback, [report.id]: false });
                                                                                }
                                                                            }}
                                                                        >
                                                                            {submittingFeedback[report.id] ? 'Submitting...' : 'Submit Feedback'}
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            <div className="mt-3 pt-3 border-top">
                                                                <small className="text-muted">
                                                                    Report ID: {report.id} • 
                                                                    Created: {new Date(report.created_at).toLocaleString()}
                                                                </small>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-5">
                                            <div className="alert alert-info">
                                                <h5> No Reports Found</h5>
                                                <p className="mb-3">
                                                    {reports.length === 0 
                                                        ? "No reports have been created yet." 
                                                        : "No reports match your search criteria."
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PLDashboard;