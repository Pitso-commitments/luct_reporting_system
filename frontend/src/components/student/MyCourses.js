import React, { useState, useEffect } from 'react';
import { courseAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const MyCourses = () => {
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all', 'current', 'past'

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const fetchMyCourses = async () => {
        try {
            const response = await courseAPI.getMyCourses();
            setCourses(response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
            alert('Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    const filteredCourses = courses.filter(course => {
        if (filter === 'all') return true;
        // You can add logic for current/past courses based on semester dates
        return true;
    });

    const getCourseCardClass = (course) => {
        // Different colors based on course type or stream
        const colors = {
            'Computing': 'border-primary',
            'Business': 'border-success', 
            'Engineering': 'border-warning',
            'default': 'border-info'
        };
        return colors[course.faculty] || colors.default;
    };

    if (loading) return <LoadingSpinner text="Loading your courses..." />;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4>📚 My Courses</h4>
                        <select 
                            className="form-select w-auto"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="all">All Courses</option>
                            <option value="current">Current Semester</option>
                            <option value="past">Previous Semesters</option>
                        </select>
                    </div>

                    <div className="row">
                        {filteredCourses.map(course => (
                            <div key={course.id} className="col-md-6 col-lg-4 mb-4">
                                <div className={`card h-100 border ${getCourseCardClass(course)}`}>
                                    <div className="card-header bg-transparent">
                                        <h5 className="card-title mb-1">{course.course_code}</h5>
                                        <h6 className="card-subtitle text-muted">{course.course_name}</h6>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-2">
                                            <strong>👨‍🏫 Lecturer:</strong> 
                                            <span className={course.lecturer_name ? '' : 'text-muted'}>
                                                {course.lecturer_name || 'Not assigned'}
                                            </span>
                                        </div>
                                        <div className="mb-2">
                                            <strong>🏛️ Faculty:</strong> {course.faculty}
                                        </div>
                                        <div className="mb-2">
                                            <strong>📊 Stream:</strong> {course.stream}
                                        </div>
                                        <div className="mb-2">
                                            <strong>👥 Students:</strong> {course.total_registered_students} registered
                                        </div>
                                        <div className="mb-2">
                                            <strong>📍 Typical Venue:</strong> 
                                            <span className="text-muted"> Check timetable</span>
                                        </div>
                                    </div>
                                    <div className="card-footer bg-transparent">
                                        <div className="d-flex justify-content-between">
                                            <small className="text-muted">
                                                {course.assigned_lecturer_id ? 'Active' : 'Pending'}
                                            </small>
                                            <button className="btn btn-outline-primary btn-sm">
                                                View Schedule
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredCourses.length === 0 && (
                        <div className="text-center py-4">
                            <div className="alert alert-info">
                                {courses.length === 0 
                                    ? "You are not enrolled in any courses yet." 
                                    : "No courses match the selected filter."
                                }
                            </div>
                        </div>
                    )}

                    {/* Course Statistics */}
                    {courses.length > 0 && (
                        <div className="row mt-4">
                            <div className="col-md-3">
                                <div className="card text-white bg-primary">
                                    <div className="card-body text-center">
                                        <h5>Total Courses</h5>
                                        <h3>{courses.length}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-success">
                                    <div className="card-body text-center">
                                        <h5>Active</h5>
                                        <h3>{courses.filter(c => c.assigned_lecturer_id).length}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-info">
                                    <div className="card-body text-center">
                                        <h5>Faculties</h5>
                                        <h3>{new Set(courses.map(c => c.faculty)).size}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-warning">
                                    <div className="card-body text-center">
                                        <h5>Total Students</h5>
                                        <h3>{courses.reduce((sum, course) => sum + course.total_registered_students, 0)}</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyCourses;