import React, { useState, useEffect } from 'react';
import { reportAPI, ratingAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const RateLecture = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('rate');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('Fetching data for student rating...');

            // Try multiple endpoints to get reports
            let reportsData = [];
            let ratingsData = [];

            try {
                // First try student-specific reports
                console.log('Trying student reports endpoint...');
                const studentReportsResponse = await reportAPI.getStudentReports();
                reportsData = studentReportsResponse.data || [];
                console.log('Student reports loaded:', reportsData.length);
            } catch (studentError) {
                console.log('Student reports failed, trying all reports...');
                try {
                    // Fallback to all reports
                    const allReportsResponse = await reportAPI.getAllReports();
                    reportsData = allReportsResponse.data || [];
                    console.log('All reports loaded:', reportsData.length);
                } catch (allError) {
                    console.log('All reports also failed');
                    reportsData = [];
                }
            }

            // Get user's ratings
            try {
                console.log('Fetching user ratings...');
                const ratingsResponse = await ratingAPI.getMyRatings();
                ratingsData = ratingsResponse.data || [];
                console.log('User ratings loaded:', ratingsData.length);
            } catch (ratingsError) {
                console.log('Failed to load ratings:', ratingsError);
                ratingsData = [];
            }

            setReports(reportsData);
            setRatings(ratingsData);

            if (reportsData.length === 0) {
                setError('No lectures available for rating. This might be because no reports have been created in your faculty yet.');
            }
            
        } catch (error) {
            console.error('Error in fetchData:', error);
            setError(`Failed to load data: ${error.message}. Please try refreshing the page.`);
        } finally {
            setLoading(false);
        }
    };

    const handleRateLecture = async (reportId, rating, comment = '') => {
        try {
            await ratingAPI.add({ reportId, rating, comment });
            alert('✅ Rating submitted successfully!');
            fetchData(); // Refresh data
        } catch (error) {
            const errorMessage = error.response?.data?.error || 'Please try again';
            alert(`❌ Error submitting rating: ${errorMessage}`);
        }
    };

    // Filter out reports that user has already rated
    const unratedReports = reports.filter(report => 
        !ratings.some(r => r.report_id === report.id)
    );

    if (loading) {
        return (
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <LoadingSpinner text="Loading lectures and ratings..." />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <h2 className="mb-3">⭐ Rate Lectures</h2>
                    <p className="text-muted mb-4">
                        Provide feedback on lectures you've attended. Your ratings help improve teaching quality.
                    </p>

                    {error && (
                        <div className="alert alert-warning">
                            <strong>⚠️ Notice:</strong> {error}
                            <div className="mt-2">
                                <button 
                                    className="btn btn-sm btn-outline-primary me-2"
                                    onClick={fetchData}
                                >
                                    🔄 Retry
                                </button>
                                <button 
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => window.location.reload()}
                                >
                                    🔃 Refresh Page
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Navigation Tabs */}
                    <div className="card mb-4">
                        <div className="card-header">
                            <ul className="nav nav-tabs card-header-tabs">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'rate' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('rate')}
                                    >
                                        📝 Rate Lectures 
                                        {unratedReports.length > 0 && (
                                            <span className="badge bg-primary ms-2">{unratedReports.length}</span>
                                        )}
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'myRatings' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('myRatings')}
                                    >
                                        📊 My Ratings 
                                        {ratings.length > 0 && (
                                            <span className="badge bg-success ms-2">{ratings.length}</span>
                                        )}
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div className="card-body">
                            {/* Rate Lectures Tab */}
                            {activeTab === 'rate' && (
                                <div>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="mb-0">Lectures Available for Rating</h5>
                                        <span className="badge bg-info">
                                            {unratedReports.length} available
                                        </span>
                                    </div>
                                    
                                    {unratedReports.length > 0 ? (
                                        unratedReports.map(report => (
                                            <RateLectureCard 
                                                key={report.id} 
                                                report={report} 
                                                onRate={handleRateLecture}
                                            />
                                        ))
                                    ) : reports.length > 0 ? (
                                        <div className="alert alert-success text-center">
                                            <h5>🎉 All Caught Up!</h5>
                                            <p className="mb-0">You've rated all available lectures. Thank you for your feedback!</p>
                                        </div>
                                    ) : (
                                        <div className="alert alert-info text-center">
                                            <h5>📝 No Lectures Available</h5>
                                            <p className="mb-2">There are no lectures available for rating right now.</p>
                                            <small>This could be because:</small>
                                            <ul className="text-start mt-2">
                                                <li>No lecture reports have been created in your faculty</li>
                                                <li>Lecturers haven't submitted reports yet</li>
                                                <li>There might be a temporary system issue</li>
                                            </ul>
                                            <button 
                                                className="btn btn-primary mt-2"
                                                onClick={fetchData}
                                            >
                                                Check Again
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* My Ratings Tab */}
                            {activeTab === 'myRatings' && (
                                <div>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="mb-0">My Given Ratings</h5>
                                        <span className="badge bg-success">
                                            {ratings.length} total
                                        </span>
                                    </div>
                                    
                                    {ratings.length > 0 ? (
                                        <div>
                                            {ratings.map(rating => (
                                                <RatingCard 
                                                    key={rating.id} 
                                                    rating={rating} 
                                                />
                                            ))}
                                            
                                            {/* Ratings Statistics */}
                                            <div className="card mt-4">
                                                <div className="card-header bg-light">
                                                    <h6 className="mb-0">📈 Rating Statistics</h6>
                                                </div>
                                                <div className="card-body">
                                                    <div className="row text-center">
                                                        <div className="col-md-3">
                                                            <h4 className="text-primary">{ratings.length}</h4>
                                                            <small>Total Ratings</small>
                                                        </div>
                                                        <div className="col-md-3">
                                                            <h4 className="text-success">
                                                                {(ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)}
                                                            </h4>
                                                            <small>Average Rating</small>
                                                        </div>
                                                        <div className="col-md-3">
                                                            <h4 className="text-info">
                                                                {[...new Set(ratings.map(r => r.course_code))].length}
                                                            </h4>
                                                            <small>Courses Rated</small>
                                                        </div>
                                                        <div className="col-md-3">
                                                            <h4 className="text-warning">
                                                                {[...new Set(ratings.map(r => r.lecturer_name))].length}
                                                            </h4>
                                                            <small>Lecturers Rated</small>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="alert alert-info text-center">
                                            <h5>📊 No Ratings Yet</h5>
                                            <p className="mb-0">
                                                You haven't rated any lectures yet. 
                                                Switch to the "Rate Lectures" tab to start providing feedback!
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Debug Info - Remove in production */}
                    {process.env.NODE_ENV === 'development' && (
                        <div className="card mt-4 border-warning">
                            <div className="card-header bg-warning text-dark">
                                <h6 className="mb-0">🛠️ Debug Information</h6>
                            </div>
                            <div className="card-body">
                                <small>
                                    <strong>Reports loaded:</strong> {reports.length}<br />
                                    <strong>Ratings loaded:</strong> {ratings.length}<br />
                                    <strong>Unrated reports:</strong> {unratedReports.length}<br />
                                    <strong>User faculty:</strong> {user.faculty}
                                </small>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Component for rating a single lecture
const RateLectureCard = ({ report, onRate }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) {
            alert('Please select a rating before submitting.');
            return;
        }

        setSubmitting(true);
        try {
            await onRate(report.id, rating, comment);
            setRating(0);
            setComment('');
        } finally {
            setSubmitting(false);
        }
    };

    const getRatingText = (rating) => {
        const ratings = {
            1: '⭐ - Poor',
            2: '⭐⭐ - Fair', 
            3: '⭐⭐⭐ - Good',
            4: '⭐⭐⭐⭐ - Very Good',
            5: '⭐⭐⭐⭐⭐ - Excellent'
        };
        return ratings[rating] || 'Select rating';
    };

    return (
        <div className="card mb-4">
            <div className="card-header bg-light d-flex justify-content-between align-items-center">
                <div>
                    <h5 className="mb-1">{report.course_name} ({report.course_code})</h5>
                    <small className="text-muted">
                        👨‍🏫 {report.lecturer_name} | 🏫 {report.class_name} | 📍 {report.venue}
                    </small>
                </div>
                <span className="badge bg-primary">Week {report.week_of_reporting}</span>
            </div>
            <div className="card-body">
                <div className="row">
                    <div className="col-md-8">
                        <div className="mb-3">
                            <strong>📅 Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}
                        </div>
                        <div className="mb-3">
                            <strong>⏰ Time:</strong> {report.scheduled_lecture_time}
                        </div>
                        <div className="mb-3">
                            <strong>📚 Topic:</strong> {report.topic_taught}
                        </div>
                        <div className="mb-3">
                            <strong>🎯 Learning Outcomes:</strong> {report.learning_outcomes}
                        </div>
                        <div className="mb-3">
                            <strong>👥 Attendance:</strong> {report.actual_students_present} / {report.total_registered_students} students
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="mb-3">
                            <label className="form-label"><strong>Your Rating:</strong></label>
                            <div className="d-flex flex-wrap gap-2 mb-3">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`btn ${rating >= star ? 'btn-warning' : 'btn-outline-warning'} btn-star`}
                                        onClick={() => setRating(star)}
                                        disabled={submitting}
                                        style={{ width: '45px', height: '45px' }}
                                    >
                                        ⭐
                                    </button>
                                ))}
                            </div>
                            <div className="text-center">
                                <div className="fw-bold text-warning">{getRatingText(rating)}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-3">
                    <label className="form-label"><strong>💬 Your Comments (Optional):</strong></label>
                    <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Share your thoughts about this lecture. What did you like? What could be improved?"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        disabled={submitting}
                    />
                    <small className="text-muted">
                        Your feedback helps improve the learning experience for everyone.
                    </small>
                </div>

                <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                        Report ID: {report.id} • Created: {new Date(report.created_at).toLocaleDateString()}
                    </small>
                    <button
                        className="btn btn-success"
                        onClick={handleSubmit}
                        disabled={submitting || rating === 0}
                    >
                        {submitting ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Submitting...
                            </>
                        ) : (
                            '📤 Submit Rating'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Component for displaying a rating
const RatingCard = ({ rating }) => {
    return (
        <div className="card mb-3">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                        <h6 className="mb-1">{rating.course_name} ({rating.course_code})</h6>
                        <p className="mb-1 text-muted">
                            <strong>👨‍🏫 Lecturer:</strong> {rating.lecturer_name || 'Not specified'}
                        </p>
                        {rating.topic_taught && (
                            <p className="mb-1">
                                <strong>📚 Topic:</strong> {rating.topic_taught}
                            </p>
                        )}
                        <p className="mb-0">
                            <strong>📅 Rated on:</strong> {new Date(rating.created_at).toLocaleDateString()}
                        </p>
                    </div>
                    <div className="text-end ms-3">
                        <div className="rating-display mb-2">
                            {[1, 2, 3, 4, 5].map(star => (
                                <span 
                                    key={star}
                                    className={`h4 ${star <= rating.rating ? 'text-warning' : 'text-muted'}`}
                                >
                                    ⭐
                                </span>
                            ))}
                        </div>
                        <div className="fw-bold text-warning">
                            {rating.rating}/5
                        </div>
                    </div>
                </div>
                {rating.comment && (
                    <div className="mt-3 p-3 bg-light rounded">
                        <strong>💬 My Comment:</strong> {rating.comment}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RateLecture;