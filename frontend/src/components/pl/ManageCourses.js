import React, { useState } from 'react';
import { courseAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ManageCourses = ({ courses, onCoursesUpdate }) => {
    const { user } = useAuth();
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        course_code: '',
        course_name: '',
        faculty: user?.faculty || '',
        stream: user?.stream || '',
        total_registered_students: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await courseAPI.create(formData);
            alert('✅ Course created successfully!');
            setShowForm(false);
            setFormData({
                course_code: '',
                course_name: '',
                faculty: user?.faculty || '',
                stream: user?.stream || '',
                total_registered_students: ''
            });
            onCoursesUpdate();
        } catch (error) {
            console.error('❌ Error creating course:', error);
            alert('Failed to create course. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="mb-1">📚 Manage Courses</h4>
                    <p className="text-muted mb-0">Create and manage courses in your faculty</p>
                </div>
                <div>
                    <button 
                        className="btn btn-primary" 
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? '❌ Cancel' : '+ Add New Course'}
                    </button>
                </div>
            </div>

            {showForm && (
                <div className="card mb-4">
                    <div className="card-header bg-success text-white">
                        <h5 className="mb-0">➕ Create New Course</h5>
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleSubmit}>
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <strong>🔢 Course Code *</strong>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="course_code"
                                            value={formData.course_code}
                                            onChange={handleChange}
                                            required
                                            placeholder="e.g., CS101, MTH201"
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <strong>📖 Course Name *</strong>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="course_name"
                                            value={formData.course_name}
                                            onChange={handleChange}
                                            required
                                            placeholder="e.g., Introduction to Programming"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <strong>🏛️ Faculty *</strong>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="faculty"
                                            value={formData.faculty}
                                            onChange={handleChange}
                                            required
                                            placeholder="e.g., Faculty of Computing"
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="mb-3">
                                        <label className="form-label">
                                            <strong>📊 Stream</strong>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="stream"
                                            value={formData.stream}
                                            onChange={handleChange}
                                            placeholder="e.g., Computer Science, Software Engineering"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="mb-3">
                                <label className="form-label">
                                    <strong>👥 Total Registered Students *</strong>
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="total_registered_students"
                                    value={formData.total_registered_students}
                                    onChange={handleChange}
                                    required
                                    min="1"
                                    placeholder="e.g., 50"
                                />
                            </div>
                            <button 
                                type="submit" 
                                className="btn btn-success"
                                disabled={loading}
                            >
                                {loading ? 'Creating...' : '📝 Create Course'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <div className="row">
                {courses.map(course => (
                    <div key={course.id} className="col-md-6 col-lg-4 mb-4">
                        <div className="card h-100 border-primary">
                            <div className="card-header bg-primary text-white">
                                <h5 className="card-title mb-1">{course.course_code}</h5>
                                <h6 className="card-subtitle text-white-50">{course.course_name}</h6>
                            </div>
                            <div className="card-body">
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
                                    <strong>👨‍🏫 Lecturer:</strong> 
                                    <span className={course.lecturer_name ? 'text-success' : 'text-warning'}>
                                        {course.lecturer_name || 'Not assigned'}
                                    </span>
                                </div>
                            </div>
                            <div className="card-footer bg-transparent">
                                <small className="text-muted">
                                    {course.assigned_lecturer_id ? (
                                        <span className="text-success">✅ Active</span>
                                    ) : (
                                        <span className="text-warning">⏳ Needs assignment</span>
                                    )}
                                </small>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {courses.length === 0 && (
                <div className="text-center py-5">
                    <div className="alert alert-info">
                        <h5>📚 No Courses Yet</h5>
                        <p className="mb-3">You haven't created any courses yet.</p>
                        <button 
                            className="btn btn-primary"
                            onClick={() => setShowForm(true)}
                        >
                            Create Your First Course
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageCourses;