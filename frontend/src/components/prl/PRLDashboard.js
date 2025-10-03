import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import StreamReports from './StreamReports';
import AddFeedback from './AddFeedback';

const PRLDashboard = () => {
    const [reports, setReports] = useState([]);
    const [courses, setCourses] = useState([]);
    const [stats, setStats] = useState({});
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchPRLData();
    }, []);

    const fetchPRLData = async () => {
        try {
            const [reportsRes, coursesRes] = await Promise.all([
                API.get('/reports/all'),
                API.get('/courses/my-courses')
            ]);
            setReports(reportsRes.data);
            setCourses(coursesRes.data);
            calculateStats(reportsRes.data);
        } catch (error) {
            console.error('Error fetching PRL data:', error);
        }
    };

    const calculateStats = (reportsData) => {
        const totalReports = reportsData.length;
        const avgAttendance = reportsData.reduce((sum, report) => 
            sum + (report.actual_students_present / report.total_registered_students), 0) / totalReports;
        const coursesWithReports = new Set(reportsData.map(r => r.course_code)).size;

        setStats({
            totalReports,
            avgAttendance: (avgAttendance * 100).toFixed(1),
            coursesWithReports
        });
    };

    return (
        <div>
            <h2>Principal Lecturer Dashboard</h2>
            
            {/* Statistics Cards */}
            <div className="row mb-4">
                <div className="col-md-4">
                    <div className="card text-white bg-primary">
                        <div className="card-body">
                            <h5 className="card-title">Total Reports</h5>
                            <h3>{stats.totalReports}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card text-white bg-success">
                        <div className="card-body">
                            <h5 className="card-title">Avg Attendance</h5>
                            <h3>{stats.avgAttendance}%</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card text-white bg-info">
                        <div className="card-body">
                            <h5 className="card-title">Active Courses</h5>
                            <h3>{stats.coursesWithReports}</h3>
                        </div>
                    </div>
                </div>
            </div>

            <ul className="nav nav-tabs">
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`} 
                            onClick={() => setActiveTab('overview')}>
                        Overview
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'reports' ? 'active' : ''}`} 
                            onClick={() => setActiveTab('reports')}>
                        Stream Reports
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'feedback' ? 'active' : ''}`} 
                            onClick={() => setActiveTab('feedback')}>
                        Add Feedback
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'courses' ? 'active' : ''}`} 
                            onClick={() => setActiveTab('courses')}>
                        Stream Courses
                    </button>
                </li>
            </ul>

            <div className="mt-3">
                {activeTab === 'overview' && (
                    <div>
                        <h4>Recent Activity</h4>
                        {reports.slice(0, 5).map(report => (
                            <div key={report.id} className="card mb-2">
                                <div className="card-body py-2">
                                    <strong>{report.course_code}</strong> - {report.lecturer_name} - 
                                    Attendance: {report.actual_students_present}/{report.total_registered_students}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'reports' && <StreamReports reports={reports} />}
                {activeTab === 'feedback' && <AddFeedback reports={reports} onFeedbackAdded={fetchPRLData} />}
                
                {activeTab === 'courses' && (
                    <div>
                        <h4>Courses in Your Stream</h4>
                        {courses.map(course => (
                            <div key={course.id} className="card mb-3">
                                <div className="card-body">
                                    <h5>{course.course_name} ({course.course_code})</h5>
                                    <p><strong>Assigned Lecturer:</strong> {course.assigned_lecturer_id ? 'Assigned' : 'Not Assigned'}</p>
                                    <p><strong>Total Students:</strong> {course.total_registered_students}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PRLDashboard;