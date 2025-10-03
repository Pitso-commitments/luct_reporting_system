import React, { useState, useEffect } from 'react';
import { courseAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const CourseEnrollment = () => {
    const { user } = useAuth();
    const [availableCourses, setAvailableCourses] = useState([]);
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState({});
    const [activeTab, setActiveTab] = useState('available');

    useEffect(() => {
        fetchCourses();
    }, []);

// In CourseEnrollment.js - update fetchCourses function
const fetchCourses = async () => {
    try {
        setLoading(true);
        console.log('📚 Fetching courses for student...');
        
        const [availableRes, enrolledRes] = await Promise.all([
            courseAPI.getAvailableCourses(),
            courseAPI.getMyEnrolledCourses()
        ]);
        
        // Handle different response structures
        const availableCoursesData = Array.isArray(availableRes.data) ? availableRes.data : [];
        const enrolledCoursesData = Array.isArray(enrolledRes.data) ? enrolledRes.data : [];
        
        setAvailableCourses(availableCoursesData);
        setEnrolledCourses(enrolledCoursesData);
        
        console.log('✅ Available courses:', availableCoursesData.length);
        console.log('✅ Enrolled courses:', enrolledCoursesData.length);
        
    } catch (error) {
        console.error('❌ Error fetching courses:', error);
        alert('Failed to load courses. Please try again.');
    } finally {
        setLoading(false);
    }
};

    const enrollInCourse = async (courseId) => {
        try {
            setEnrolling(prev => ({ ...prev, [courseId]: true }));
            console.log('🎓 Enrolling in course:', courseId);
            
            const response = await courseAPI.enrollInCourse(courseId);
            
            console.log('✅ Enrollment successful:', response.data);
            alert(`✅ ${response.data.message}`);
            
            // Refresh the course lists
            fetchCourses();
            
        } catch (error) {
            console.error('❌ Enrollment error:', error);
            const errorMessage = error.response?.data?.error || 'Failed to enroll. Please try again.';
            alert(`❌ ${errorMessage}`);
        } finally {
            setEnrolling(prev => ({ ...prev, [courseId]: false }));
        }
    };

    const getCourseCardClass = (course) => {
        const colors = {
            'Computing': 'border-primary',
            'Business': 'border-success', 
            'Engineering': 'border-warning',
            'default': 'border-info'
        };
        return colors[course.faculty] || colors.default;
    };

    if (loading) return <LoadingSpinner text="Loading courses..." />;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <h2 className="mb-4">📚 Course Enrollment</h2>

                    {/* Navigation Tabs */}
                    <div className="card mb-4">
                        <div className="card-header">
                            <ul className="nav nav-tabs card-header-tabs">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'available' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('available')}
                                    >
                                        📋 Available Courses 
                                        {availableCourses.length > 0 && (
                                            <span className="badge bg-primary ms-2">{availableCourses.length}</span>
                                        )}
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'enrolled' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('enrolled')}
                                    >
                                        🎓 My Enrolled Courses
                                        {enrolledCourses.length > 0 && (
                                            <span className="badge bg-success ms-2">{enrolledCourses.length}</span>
                                        )}
                                    </button>
                                </li>
                            </ul>
                        </div>
                        
                        <div className="card-body">
                            {/* Available Courses Tab */}
                            {activeTab === 'available' && (
                                <div>
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <div>
                                            <h4 className="mb-1">Available Courses in Your Faculty</h4>
                                            <p className="text-muted mb-0">
                                                Enroll in courses from {user.faculty}
                                            </p>
                                        </div>
                                        <button 
                                            className="btn btn-primary"
                                            onClick={fetchCourses}
                                            disabled={loading}
                                        >
                                            🔄 Refresh
                                        </button>
                                    </div>

                                    {availableCourses.length > 0 ? (
                                        <div className="row">
                                            {availableCourses.map(course => (
                                                <div key={course.id} className="col-md-6 col-lg-4 mb-4">
                                                    <div className={`card h-100 ${getCourseCardClass(course)}`}>
                                                        <div className="card-header">
                                                            <h5 className="card-title mb-1">{course.course_name}</h5>
                                                            <h6 className="card-subtitle text-muted">{course.course_code}</h6>
                                                        </div>
                                                        <div className="card-body">
                                                            <p className="card-text">
                                                                <strong>🏛️ Faculty:</strong> {course.faculty}<br/>
                                                                <strong>📊 Stream:</strong> {course.stream}<br/>
                                                                <strong>👨‍🏫 Lecturer:</strong> {course.lecturer_name || 'Not assigned'}<br/>
                                                                <strong>👥 Students:</strong> {course.total_registered_students} registered
                                                            </p>
                                                            <button
                                                                className={`btn w-100 ${enrolling[course.id] ? 'btn-secondary' : 'btn-success'}`}
                                                                onClick={() => enrollInCourse(course.id)}
                                                                disabled={enrolling[course.id]}
                                                            >
                                                                {enrolling[course.id] ? (
                                                                    <>
                                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                                        Enrolling...
                                                                    </>
                                                                ) : (
                                                                    '🎓 Enroll Now'
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-5">
                                            <div className="alert alert-success">
                                                <h5>🎉 All Caught Up!</h5>
                                                <p className="mb-0">
                                                    You've enrolled in all available courses in your faculty.
                                                    Check your enrolled courses tab to see what you're taking.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Enrolled Courses Tab */}
                            {activeTab === 'enrolled' && (
                                <div>
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <div>
                                            <h4 className="mb-1">My Enrolled Courses</h4>
                                            <p className="text-muted mb-0">
                                                Courses you're currently enrolled in
                                            </p>
                                        </div>
                                        <button 
                                            className="btn btn-primary"
                                            onClick={fetchCourses}
                                            disabled={loading}
                                        >
                                            🔄 Refresh
                                        </button>
                                    </div>

                                    {enrolledCourses.length > 0 ? (
                                        <div className="row">
                                            {enrolledCourses.map(course => (
                                                <div key={course.id} className="col-md-6 col-lg-4 mb-4">
                                                    <div className="card h-100 border-success">
                                                        <div className="card-header bg-success text-white">
                                                            <h5 className="card-title mb-1">{course.course_name}</h5>
                                                            <h6 className="card-subtitle">{course.course_code}</h6>
                                                        </div>
                                                        <div className="card-body">
                                                            <p className="card-text">
                                                                <strong>👨‍🏫 Lecturer:</strong> {course.lecturer_name || 'Not assigned'}<br/>
                                                                <strong>🏛️ Faculty:</strong> {course.faculty}<br/>
                                                                <strong>📊 Stream:</strong> {course.stream}<br/>
                                                                <strong>👥 Students:</strong> {course.total_registered_students} registered<br/>
                                                                <strong>📅 Enrolled:</strong> {new Date(course.enrolled_at).toLocaleDateString()}
                                                            </p>
                                                            <div className="text-center">
                                                                <span className="badge bg-success p-2">
                                                                    ✅ Enrolled
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-5">
                                            <div className="alert alert-info">
                                                <h5>📚 No Enrolled Courses</h5>
                                                <p className="mb-3">
                                                    You haven't enrolled in any courses yet.
                                                </p>
                                                <button 
                                                    className="btn btn-primary"
                                                    onClick={() => setActiveTab('available')}
                                                >
                                                    Browse Available Courses
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Enrollment Statistics */}
                                    {enrolledCourses.length > 0 && (
                                        <div className="row mt-4">
                                            <div className="col-md-3">
                                                <div className="card text-white bg-primary">
                                                    <div className="card-body text-center">
                                                        <h5>Total Courses</h5>
                                                        <h3>{enrolledCourses.length}</h3>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-3">
                                                <div className="card text-white bg-success">
                                                    <div className="card-body text-center">
                                                        <h5>Faculties</h5>
                                                        <h3>{new Set(enrolledCourses.map(c => c.faculty)).size}</h3>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-3">
                                                <div className="card text-white bg-info">
                                                    <div className="card-body text-center">
                                                        <h5>Lecturers</h5>
                                                        <h3>{new Set(enrolledCourses.map(c => c.lecturer_name)).size}</h3>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-3">
                                                <div className="card text-white bg-warning">
                                                    <div className="card-body text-center">
                                                        <h5>Total Students</h5>
                                                        <h3>{enrolledCourses.reduce((sum, course) => sum + course.total_registered_students, 0)}</h3>
                                                    </div>
                                                </div>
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

export default CourseEnrollment;