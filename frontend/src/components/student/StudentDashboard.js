import React, { useState } from 'react';
import MyAttendance from './MyAttendance';
import RateLecture from './RateLecture';
import MyCourses from './MyCourses';
import CourseEnrollment from './CourseEnrollment';

const StudentDashboard = () => {
    const [activeTab, setActiveTab] = useState('enroll'); // 'enroll', 'attendance', 'rate', 'courses'

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    {/* Welcome Header */}
                    <div className="card bg-light mb-4">
                        <div className="card-body">
                            <div className="row align-items-center">
                                <div className="col-md-8">
                                    <h2 className="mb-1">🎓 Student Dashboard</h2>
                                    <p className="text-muted mb-0">
                                        Enroll in courses, view attendance, rate lectures, and manage your classes
                                    </p>
                                </div>
                                <div className="col-md-4 text-end">
                                    <div className="alert alert-info mb-0">
                                        <strong>Quick Access:</strong> Enroll → Check attendance → Rate lectures
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="card">
                        <div className="card-header">
                            <ul className="nav nav-tabs card-header-tabs">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'enroll' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('enroll')}
                                    >
                                        📚 Enroll in Courses
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'attendance' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('attendance')}
                                    >
                                        📊 My Attendance
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'rate' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('rate')}
                                    >
                                        ⭐ Rate Lectures
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'courses' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('courses')}
                                    >
                                        🎓 My Courses
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div className="card-body">
                            {activeTab === 'enroll' && <CourseEnrollment />}
                            {activeTab === 'attendance' && <MyAttendance />}
                            {activeTab === 'rate' && <RateLecture />}
                            {activeTab === 'courses' && <MyCourses />}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;