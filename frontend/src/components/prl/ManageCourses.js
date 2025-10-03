import React from 'react';

const ManageCourses = ({ courses, onCoursesUpdate }) => {
    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4>Courses in Your Stream</h4>
                <button className="btn btn-primary" onClick={onCoursesUpdate}>
                    🔄 Refresh
                </button>
            </div>
            
            {courses.length > 0 ? (
                <div className="row">
                    {courses.map(course => (
                        <div key={course.id} className="col-md-6 mb-4">
                            <div className="card h-100">
                                <div className="card-header">
                                    <h5 className="mb-0">{course.course_name} ({course.course_code})</h5>
                                </div>
                                <div className="card-body">
                                    <p><strong>🏛️ Faculty:</strong> {course.faculty}</p>
                                    <p><strong>📊 Stream:</strong> {course.stream}</p>
                                    <p><strong>👨‍🏫 Assigned Lecturer:</strong> 
                                        <span className={course.lecturer_name ? 'text-success' : 'text-warning'}>
                                            {course.lecturer_name || 'Not Assigned'}
                                        </span>
                                    </p>
                                    <p><strong>👥 Total Students:</strong> {course.total_registered_students}</p>
                                    <p><strong>📝 Course Code:</strong> {course.course_code}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="alert alert-info">
                    No courses found in your stream.
                </div>
            )}
        </div>
    );
};

export default ManageCourses;