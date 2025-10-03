import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { reportAPI, courseAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';

const MyAttendance = () => {
    const { user } = useAuth();
    const [attendance, setAttendance] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState('all');
    const [stats, setStats] = useState({});
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAttendanceData();
    }, []);

    const fetchAttendanceData = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('Fetching attendance data for student:', user.id);
            
            // Try different report endpoints with fallbacks
            let reportsResponse;
            try {
                // First try student-specific reports
                reportsResponse = await reportAPI.getStudentReports();
                console.log('Student reports loaded successfully');
            } catch (studentError) {
                console.log('Student reports failed, trying all reports:', studentError);
                // Fallback to all reports filtered by faculty
                reportsResponse = await reportAPI.getAllReports();
            }

            // Get student's enrolled courses
            let coursesResponse;
            try {
                coursesResponse = await courseAPI.getMyCourses();
                console.log('Student courses:', coursesResponse.data);
            } catch (courseError) {
                console.log('Error fetching courses:', courseError);
                coursesResponse = { data: [] };
            }

            const studentReports = reportsResponse.data || [];
            const studentCourses = coursesResponse.data || [];

            console.log('Available reports:', studentReports.length);
            console.log('Enrolled courses:', studentCourses.length);

            setCourses(studentCourses);

            if (studentReports.length === 0) {
                setAttendance([]);
                calculateStats([]);
                setError('No attendance records found. This could be because no reports have been created for your faculty yet.');
                return;
            }

            // Calculate attendance for each report
            const attendanceData = studentReports.map(report => {
                const attendanceRate = report.total_registered_students > 0 
                    ? (report.actual_students_present / report.total_registered_students) * 100 
                    : 0;
                
                let status = 'No Data';
                if (report.total_registered_students > 0) {
                    if (attendanceRate >= 75) status = 'Good';
                    else if (attendanceRate >= 50) status = 'Fair';
                    else status = 'Poor';
                }
                
                return {
                    id: report.id,
                    course_code: report.course_code,
                    course_name: report.course_name,
                    lecturer_name: report.lecturer_name,
                    date: new Date(report.date_of_lecture),
                    week: report.week_of_reporting,
                    present: report.actual_students_present,
                    total: report.total_registered_students,
                    attendance_rate: attendanceRate,
                    status: status,
                    venue: report.venue,
                    topic: report.topic_taught
                };
            });

            console.log('Processed attendance data:', attendanceData);
            setAttendance(attendanceData);
            calculateStats(attendanceData);
            
        } catch (error) {
            console.error('Error in fetchAttendanceData:', error);
            setError(`Unable to load attendance data. Please try again later. Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (attendanceData) => {
        if (attendanceData.length === 0) {
            setStats({
                totalClasses: 0,
                averageAttendance: 0,
                goodAttendance: 0,
                overallStatus: 'No Data'
            });
            return;
        }

        const validRecords = attendanceData.filter(record => record.total > 0);
        const totalClasses = validRecords.length;
        
        let averageAttendance = 0;
        let goodAttendance = 0;

        if (totalClasses > 0) {
            averageAttendance = validRecords.reduce((sum, record) => sum + record.attendance_rate, 0) / totalClasses;
            goodAttendance = validRecords.filter(record => record.status === 'Good').length;
        }

        let overallStatus = 'No Data';
        if (totalClasses > 0) {
            if (averageAttendance >= 75) overallStatus = 'Excellent';
            else if (averageAttendance >= 50) overallStatus = 'Good';
            else if (averageAttendance >= 25) overallStatus = 'Needs Improvement';
            else overallStatus = 'Poor';
        }

        setStats({
            totalClasses,
            averageAttendance: averageAttendance.toFixed(1),
            goodAttendance,
            goodAttendancePercentage: totalClasses > 0 ? ((goodAttendance / totalClasses) * 100).toFixed(1) : 0,
            overallStatus
        });
    };

    const filteredAttendance = selectedCourse === 'all' 
        ? attendance 
        : attendance.filter(record => record.course_code === selectedCourse);

    const getStatusBadge = (status) => {
        const statusConfig = {
            'Good': 'bg-success',
            'Fair': 'bg-warning',
            'Poor': 'bg-danger',
            'Excellent': 'bg-primary',
            'Needs Improvement': 'bg-warning',
            'No Data': 'bg-secondary'
        };
        return <span className={`badge ${statusConfig[status] || 'bg-secondary'}`}>{status}</span>;
    };

    if (loading) return <LoadingSpinner text="Loading your attendance records..." />;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <h2 className="mb-4">📊 My Attendance Tracking</h2>
                    
                    {error && (
                        <div className="alert alert-warning">
                            <strong>Note:</strong> {error}
                            <div className="mt-2">
                                <button 
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={fetchAttendanceData}
                                >
                                    🔄 Try Again
                                </button>
                                {user.role === 'student' && (
                                    <button 
                                        className="btn btn-sm btn-outline-success"
                                        onClick={() => window.location.href = '/student/dashboard?tab=enroll'}
                                    >
                                        📚 Enroll in Courses
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Statistics Cards - Only show if we have data */}
                    {attendance.length > 0 && (
                        <div className="row mb-4">
                            <div className="col-md-3">
                                <div className="card text-white bg-primary">
                                    <div className="card-body">
                                        <h5 className="card-title">Total Classes</h5>
                                        <h3>{stats.totalClasses}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-success">
                                    <div className="card-body">
                                        <h5 className="card-title">Avg Attendance</h5>
                                        <h3>{stats.averageAttendance}%</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-info">
                                    <div className="card-body">
                                        <h5 className="card-title">Good Attendance</h5>
                                        <h3>{stats.goodAttendance} ({stats.goodAttendancePercentage}%)</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-warning">
                                    <div className="card-body">
                                        <h5 className="card-title">Overall Status</h5>
                                        <h3>{getStatusBadge(stats.overallStatus)}</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Show helpful message if no data */}
                    {attendance.length === 0 && !error && (
                        <div className="alert alert-info">
                            <h5>No Attendance Data Available</h5>
                            <p>This could be because:</p>
                            <ul>
                                <li>📝 No lecture reports have been created for your faculty yet</li>
                                <li>🎓 You are not enrolled in any courses</li>
                                <li>👨‍🏫 Lecturers haven't submitted reports for your classes</li>
                                <li>🏫 Your faculty information might need to be updated</li>
                            </ul>
                            <div className="mt-3">
                                <strong>Your current information:</strong><br />
                                Faculty: <span className="badge bg-primary">{user.faculty || 'Not set'}</span><br />
                                Stream: <span className="badge bg-secondary">{user.stream || 'Not set'}</span>
                            </div>
                            <div className="mt-3">
                                <button 
                                    className="btn btn-primary me-2"
                                    onClick={fetchAttendanceData}
                                >
                                    🔄 Refresh Data
                                </button>
                                {user.role === 'student' && (
                                    <button 
                                        className="btn btn-success"
                                        onClick={() => window.location.href = '/student/dashboard?tab=enroll'}
                                    >
                                        📚 Enroll in Courses
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Attendance Table - Only show if we have data */}
                    {attendance.length > 0 && (
                        <>
                            {/* Filters */}
                            <div className="row mb-4">
                                <div className="col-md-6">
                                    <div className="card">
                                        <div className="card-body">
                                            <h5 className="card-title">Filter by Course</h5>
                                            <select 
                                                className="form-select"
                                                value={selectedCourse}
                                                onChange={(e) => setSelectedCourse(e.target.value)}
                                            >
                                                <option value="all">All Courses</option>
                                                {courses.map(course => (
                                                    <option key={course.course_code} value={course.course_code}>
                                                        {course.course_name} ({course.course_code})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="card">
                                        <div className="card-body">
                                            <h5 className="card-title">Attendance Summary</h5>
                                            <p className="mb-1">
                                                Showing {filteredAttendance.length} of {attendance.length} classes
                                            </p>
                                            {selectedCourse !== 'all' && filteredAttendance.length > 0 && (
                                                <p className="mb-0">
                                                    Course Average: {(
                                                        filteredAttendance.reduce((sum, record) => sum + record.attendance_rate, 0) / 
                                                        filteredAttendance.length
                                                    ).toFixed(1)}%
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Attendance Table */}
                            <div className="card">
                                <div className="card-header">
                                    <h5 className="mb-0">Detailed Attendance Records</h5>
                                </div>
                                <div className="card-body">
                                    {filteredAttendance.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table table-striped table-hover">
                                                <thead className="table-dark">
                                                    <tr>
                                                        <th>Course</th>
                                                        <th>Lecturer</th>
                                                        <th>Date</th>
                                                        <th>Week</th>
                                                        <th>Attendance</th>
                                                        <th>Rate</th>
                                                        <th>Status</th>
                                                        <th>Venue</th>
                                                        <th>Topic</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredAttendance.map(record => (
                                                        <tr key={record.id}>
                                                            <td>
                                                                <strong>{record.course_code}</strong>
                                                                <br />
                                                                <small className="text-muted">{record.course_name}</small>
                                                            </td>
                                                            <td>{record.lecturer_name}</td>
                                                            <td>{record.date.toLocaleDateString()}</td>
                                                            <td>{record.week}</td>
                                                            <td>
                                                                {record.present} / {record.total}
                                                            </td>
                                                            <td>
                                                                {record.total > 0 ? (
                                                                    <div className="progress" style={{ height: '20px' }}>
                                                                        <div 
                                                                            className={`progress-bar ${
                                                                                record.attendance_rate >= 75 ? 'bg-success' : 
                                                                                record.attendance_rate >= 50 ? 'bg-warning' : 'bg-danger'
                                                                            }`}
                                                                            style={{ width: `${record.attendance_rate}%` }}
                                                                        >
                                                                            {record.attendance_rate.toFixed(1)}%
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted">No data</span>
                                                                )}
                                                            </td>
                                                            <td>{getStatusBadge(record.status)}</td>
                                                            <td>{record.venue}</td>
                                                            <td>
                                                                <small>
                                                                    {record.topic && record.topic.length > 50 
                                                                        ? `${record.topic.substring(0, 50)}...` 
                                                                        : record.topic || 'No topic'
                                                                    }
                                                                </small>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-4">
                                            <div className="alert alert-info">
                                                No attendance records match the selected filter.
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyAttendance;