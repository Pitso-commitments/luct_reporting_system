import React, { useState } from 'react';
import { courseAPI } from '../../services/api';

const AssignLecturer = ({ courses, lecturers, onAssignmentUpdate }) => {
    const [assignments, setAssignments] = useState({});
    const [loading, setLoading] = useState({});

    const handleAssign = async (courseId) => {
        if (!assignments[courseId]) {
            alert('Please select a lecturer first.');
            return;
        }

        try {
            setLoading(prev => ({ ...prev, [courseId]: true }));
            
            await courseAPI.assignLecturer(courseId, assignments[courseId]);
            
            alert('✅ Lecturer assigned successfully!');
            setAssignments(prev => ({ ...prev, [courseId]: '' }));
            onAssignmentUpdate();
            
        } catch (error) {
            console.error('❌ Assignment error:', error);
            alert('Failed to assign lecturer. Please try again.');
        } finally {
            setLoading(prev => ({ ...prev, [courseId]: false }));
        }
    };

    const unassignedCourses = courses.filter(course => !course.assigned_lecturer_id);
    const assignedCourses = courses.filter(course => course.assigned_lecturer_id);

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="mb-1">👨‍🏫 Assign Lecturers to Courses</h4>
                    <p className="text-muted mb-0">
                        Assign lecturers to unassigned courses and manage existing assignments
                    </p>
                </div>
                <div className="text-end">
                    <span className="badge bg-success me-2">
                        {assignedCourses.length} Assigned
                    </span>
                    <span className="badge bg-warning">
                        {unassignedCourses.length} Unassigned
                    </span>
                </div>
            </div>

            {/* Unassigned Courses */}
            <div className="card mb-4">
                <div className="card-header bg-warning text-dark">
                    <h5 className="mb-0">
                        ⏳ Unassigned Courses 
                        <span className="badge bg-dark ms-2">{unassignedCourses.length}</span>
                    </h5>
                </div>
                <div className="card-body">
                    {unassignedCourses.length > 0 ? (
                        <div className="row">
                            {unassignedCourses.map(course => (
                                <div key={course.id} className="col-md-6 mb-3">
                                    <div className="card border-warning">
                                        <div className="card-body">
                                            <h6>{course.course_name} ({course.course_code})</h6>
                                            <p className="mb-2">
                                                <strong>📊 Stream:</strong> {course.stream}<br/>
                                                <strong>👥 Students:</strong> {course.total_registered_students}
                                            </p>
                                            
                                            <div className="mb-3">
                                                <label className="form-label">
                                                    <strong>Assign Lecturer:</strong>
                                                </label>
                                                <select
                                                    className="form-select"
                                                    value={assignments[course.id] || ''}
                                                    onChange={(e) => setAssignments({
                                                        ...assignments,
                                                        [course.id]: e.target.value
                                                    })}
                                                >
                                                    <option value="">Select Lecturer</option>
                                                    {lecturers.map(lecturer => (
                                                        <option key={lecturer.id} value={lecturer.id}>
                                                            {lecturer.name} ({lecturer.email})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            
                                            <button
                                                className="btn btn-success w-100"
                                                onClick={() => handleAssign(course.id)}
                                                disabled={!assignments[course.id] || loading[course.id]}
                                            >
                                                {loading[course.id] ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Assigning...
                                                    </>
                                                ) : (
                                                    '✅ Assign Lecturer'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <div className="alert alert-success">
                                <h5>🎉 All Courses Assigned!</h5>
                                <p className="mb-0">All courses have been assigned to lecturers.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Assigned Courses */}
            <div className="card">
                <div className="card-header bg-success text-white">
                    <h5 className="mb-0">
                        ✅ Currently Assigned Courses
                        <span className="badge bg-light text-dark ms-2">{assignedCourses.length}</span>
                    </h5>
                </div>
                <div className="card-body">
                    {assignedCourses.length > 0 ? (
                        <div className="row">
                            {assignedCourses.map(course => (
                                <div key={course.id} className="col-md-6 col-lg-4 mb-3">
                                    <div className="card border-success">
                                        <div className="card-body">
                                            <h6>{course.course_name} ({course.course_code})</h6>
                                            <p className="mb-1">
                                                <strong>👨‍🏫 Lecturer:</strong> {course.lecturer_name}
                                            </p>
                                            <p className="mb-1">
                                                <strong>📧 Email:</strong> {course.lecturer_email || 'N/A'}
                                            </p>
                                            <p className="mb-2">
                                                <strong>👥 Students:</strong> {course.total_registered_students}
                                            </p>
                                            <div className="text-center">
                                                <span className="badge bg-success">Assigned</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <div className="alert alert-info">
                                No courses have been assigned yet.
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Lecturers Summary */}
            <div className="card mt-4">
                <div className="card-header bg-info text-white">
                    <h5 className="mb-0">👨‍🏫 Available Lecturers</h5>
                </div>
                <div className="card-body">
                    <div className="row">
                        {lecturers.map(lecturer => (
                            <div key={lecturer.id} className="col-md-4 mb-2">
                                <div className="card bg-light">
                                    <div className="card-body py-2">
                                        <h6 className="mb-1">{lecturer.name}</h6>
                                        <small className="text-muted">{lecturer.email}</small>
                                        <br/>
                                        <small>
                                            <strong>Faculty:</strong> {lecturer.faculty} • 
                                            <strong> Stream:</strong> {lecturer.stream}
                                        </small>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssignLecturer;