import React, { useState, useEffect } from 'react';
import { reportAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ReportForm = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        faculty_name: user?.faculty || '',
        class_name: '',
        week_of_reporting: '',
        date_of_lecture: new Date().toISOString().split('T')[0],
        course_name: '',
        course_code: '',
        actual_students_present: '',
        total_registered_students: '',
        venue: '',
        scheduled_lecture_time: '',
        topic_taught: '',
        learning_outcomes: '',
        lecturer_recommendations: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (user?.faculty) {
            setFormData(prev => ({
                ...prev,
                faculty_name: user.faculty
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        const requiredFields = [
            'faculty_name', 'class_name', 'week_of_reporting', 'date_of_lecture',
            'course_name', 'course_code', 'actual_students_present',
            'total_registered_students', 'venue', 'scheduled_lecture_time',
            'topic_taught', 'learning_outcomes'
        ];

        requiredFields.forEach(field => {
            if (!formData[field] || formData[field].toString().trim() === '') {
                newErrors[field] = 'This field is required';
            }
        });

        // Validate numbers
        if (formData.actual_students_present && isNaN(formData.actual_students_present)) {
            newErrors.actual_students_present = 'Must be a valid number';
        }
        if (formData.total_registered_students && isNaN(formData.total_registered_students)) {
            newErrors.total_registered_students = 'Must be a valid number';
        }

        // Validate present students don't exceed total
        if (formData.actual_students_present && formData.total_registered_students) {
            const present = parseInt(formData.actual_students_present);
            const total = parseInt(formData.total_registered_students);
            if (present > total) {
                newErrors.actual_students_present = 'Present students cannot exceed total registered';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setErrors({});

        if (!validateForm()) {
            setMessage('❌ Please fix the errors above before submitting.');
            return;
        }

        setLoading(true);

        try {
            console.log('Submitting report data:', formData);

            // Prepare data for submission
            const reportData = {
                ...formData,
                actual_students_present: parseInt(formData.actual_students_present),
                total_registered_students: parseInt(formData.total_registered_students)
            };

            const response = await reportAPI.create(reportData);
            
            console.log('✅ Report submission response:', response.data);

            setMessage('✅ Report submitted successfully!');
            
            // Reset form but keep faculty and date
            setFormData({
                faculty_name: user?.faculty || '',
                class_name: '',
                week_of_reporting: '',
                date_of_lecture: new Date().toISOString().split('T')[0],
                course_name: '',
                course_code: '',
                actual_students_present: '',
                total_registered_students: '',
                venue: '',
                scheduled_lecture_time: '',
                topic_taught: '',
                learning_outcomes: '',
                lecturer_recommendations: ''
            });

            // Clear success message after 5 seconds
            setTimeout(() => {
                setMessage('');
            }, 5000);

        } catch (error) {
            console.error('❌ Error submitting report:', error);
            
            const errorMessage = error.response?.data?.error || 
                               error.response?.data?.details || 
                               error.message || 
                               'Failed to submit report. Please try again.';
            
            setMessage(`❌ ${errorMessage}`);

            // Set field-specific errors if available
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            }
        } finally {
            setLoading(false);
        }
    };

    const getCurrentWeek = () => {
        const today = new Date();
        const startOfYear = new Date(today.getFullYear(), 0, 1);
        const days = Math.floor((today - startOfYear) / (24 * 60 * 60 * 1000));
        const weekNumber = Math.ceil((days + 1) / 7);
        return `Week ${weekNumber}, Semester 1 ${today.getFullYear()}`;
    };

    return (
        <div className="container-fluid">
            <div className="row justify-content-center">
                <div className="col-md-10">
                    <div className="card">
                        <div className="card-header bg-primary text-white">
                            <h4 className="mb-0">📝 Create Lecture Report</h4>
                            <small>Fill in all the lecture details below</small>
                        </div>
                        <div className="card-body">
                            {message && (
                                <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-danger'}`}>
                                    {message}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="row">
                                    {/* Basic Information Column */}
                                    <div className="col-md-6">
                                        <h5 className="text-primary mb-3">📋 Basic Information</h5>
                                        
                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>🏛️ Faculty Name *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.faculty_name ? 'is-invalid' : ''}`}
                                                name="faculty_name"
                                                value={formData.faculty_name}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., Faculty of Computing"
                                                disabled={loading}
                                            />
                                            {errors.faculty_name && (
                                                <div className="invalid-feedback">{errors.faculty_name}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>👥 Class Name *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.class_name ? 'is-invalid' : ''}`}
                                                name="class_name"
                                                value={formData.class_name}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., BSCS Year 1 Group A"
                                                disabled={loading}
                                            />
                                            {errors.class_name && (
                                                <div className="invalid-feedback">{errors.class_name}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>📚 Course Name *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.course_name ? 'is-invalid' : ''}`}
                                                name="course_name"
                                                value={formData.course_name}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., Introduction to Programming"
                                                disabled={loading}
                                            />
                                            {errors.course_name && (
                                                <div className="invalid-feedback">{errors.course_name}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>🔢 Course Code *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.course_code ? 'is-invalid' : ''}`}
                                                name="course_code"
                                                value={formData.course_code}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., CS101"
                                                disabled={loading}
                                            />
                                            {errors.course_code && (
                                                <div className="invalid-feedback">{errors.course_code}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>📅 Week of Reporting *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.week_of_reporting ? 'is-invalid' : ''}`}
                                                name="week_of_reporting"
                                                value={formData.week_of_reporting}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., Week 5, Semester 1 2024"
                                                disabled={loading}
                                            />
                                            <small className="text-muted">
                                                Suggested: {getCurrentWeek()}
                                            </small>
                                            {errors.week_of_reporting && (
                                                <div className="invalid-feedback">{errors.week_of_reporting}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>🗓️ Date of Lecture *</strong>
                                            </label>
                                            <input
                                                type="date"
                                                className={`form-control ${errors.date_of_lecture ? 'is-invalid' : ''}`}
                                                name="date_of_lecture"
                                                value={formData.date_of_lecture}
                                                onChange={handleChange}
                                                required
                                                disabled={loading}
                                            />
                                            {errors.date_of_lecture && (
                                                <div className="invalid-feedback">{errors.date_of_lecture}</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Attendance & Details Column */}
                                    <div className="col-md-6">
                                        <h5 className="text-primary mb-3">📊 Attendance & Details</h5>
                                        
                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>👨‍🎓 Actual Students Present *</strong>
                                            </label>
                                            <input
                                                type="number"
                                                className={`form-control ${errors.actual_students_present ? 'is-invalid' : ''}`}
                                                name="actual_students_present"
                                                value={formData.actual_students_present}
                                                onChange={handleChange}
                                                required
                                                min="1"
                                                placeholder="e.g., 45"
                                                disabled={loading}
                                            />
                                            {errors.actual_students_present && (
                                                <div className="invalid-feedback">{errors.actual_students_present}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>📋 Total Registered Students *</strong>
                                            </label>
                                            <input
                                                type="number"
                                                className={`form-control ${errors.total_registered_students ? 'is-invalid' : ''}`}
                                                name="total_registered_students"
                                                value={formData.total_registered_students}
                                                onChange={handleChange}
                                                required
                                                min="1"
                                                placeholder="e.g., 50"
                                                disabled={loading}
                                            />
                                            {errors.total_registered_students && (
                                                <div className="invalid-feedback">{errors.total_registered_students}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>🏢 Venue of Class *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.venue ? 'is-invalid' : ''}`}
                                                name="venue"
                                                value={formData.venue}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., Room 101, Main Building"
                                                disabled={loading}
                                            />
                                            {errors.venue && (
                                                <div className="invalid-feedback">{errors.venue}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>⏰ Scheduled Lecture Time *</strong>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${errors.scheduled_lecture_time ? 'is-invalid' : ''}`}
                                                name="scheduled_lecture_time"
                                                value={formData.scheduled_lecture_time}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g., 08:30-10:30 AM"
                                                disabled={loading}
                                            />
                                            <small className="text-muted">
                                                Use time ranges like "08:30-10:30 AM" or "14:00-16:00"
                                            </small>
                                            {errors.scheduled_lecture_time && (
                                                <div className="invalid-feedback">{errors.scheduled_lecture_time}</div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Teaching Content */}
                                <div className="row mt-4">
                                    <div className="col-12">
                                        <h5 className="text-primary mb-3">📖 Teaching Content</h5>
                                        
                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>📝 Topic Taught *</strong>
                                            </label>
                                            <textarea
                                                className={`form-control ${errors.topic_taught ? 'is-invalid' : ''}`}
                                                name="topic_taught"
                                                value={formData.topic_taught}
                                                onChange={handleChange}
                                                required
                                                rows="3"
                                                placeholder="Describe the main topic covered in this lecture..."
                                                disabled={loading}
                                            />
                                            {errors.topic_taught && (
                                                <div className="invalid-feedback">{errors.topic_taught}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>🎯 Learning Outcomes *</strong>
                                            </label>
                                            <textarea
                                                className={`form-control ${errors.learning_outcomes ? 'is-invalid' : ''}`}
                                                name="learning_outcomes"
                                                value={formData.learning_outcomes}
                                                onChange={handleChange}
                                                required
                                                rows="3"
                                                placeholder="What should students be able to do after this lecture?..."
                                                disabled={loading}
                                            />
                                            {errors.learning_outcomes && (
                                                <div className="invalid-feedback">{errors.learning_outcomes}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                <strong>💡 Lecturer's Recommendations</strong>
                                            </label>
                                            <textarea
                                                className="form-control"
                                                name="lecturer_recommendations"
                                                value={formData.lecturer_recommendations}
                                                onChange={handleChange}
                                                rows="3"
                                                placeholder="Any recommendations for improvement, follow-up actions, or notes..."
                                                disabled={loading}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="row mt-4">
                                    <div className="col-12">
                                        <div className="d-grid">
                                            <button 
                                                type="submit" 
                                                className="btn btn-primary btn-lg"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                        Submitting Report...
                                                    </>
                                                ) : (
                                                    '📤 Submit Lecture Report'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportForm;