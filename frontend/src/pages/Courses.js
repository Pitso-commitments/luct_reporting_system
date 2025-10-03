import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ratingService, reportService } from '../services/authService';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Ratings = () => {
    const { user } = useAuth();
    const [ratings, setRatings] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('myRatings');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            
            if (user.role === 'student') {
                // For students, get reports they can rate
                const reportsResponse = await reportService.getAllReports();
                setReports(reportsResponse.data);
                
                // Get ratings they've given
                const ratingsPromises = reportsResponse.data.map(async (report) => {
                    try {
                        const ratingsResponse = await ratingService.getByReport(report.id);
                        const myRating = ratingsResponse.data.find(r => r.student_id === user.id);
                        return myRating ? { ...myRating, report } : null;
                    } catch (error) {
                        return null;
                    }
                });
                
                const ratingsResults = await Promise.all(ratingsPromises);
                setRatings(ratingsResults.filter(r => r !== null));
            } else if (user.role === 'lecturer') {
                // For lecturers, get ratings on their reports
                const reportsResponse = await reportService.getMyReports();
                const ratingsPromises = reportsResponse.data.map(async (report) => {
                    try {
                        const ratingsResponse = await ratingService.getByReport(report.id);
                        return ratingsResponse.data.map(rating => ({ ...rating, report }));
                    } catch (error) {
                        return [];
                    }
                });
                
                const ratingsResults = await Promise.all(ratingsPromises);
                setRatings(ratingsResults.flat());
            }
        } catch (error) {
            console.error('Error fetching ratings data:', error);
            alert('Failed to load ratings data');
        } finally {
            setLoading(false);
        }
    };

    const handleRateLecture = async (reportId, rating, comment = '') => {
        try {
            await ratingService.add({ reportId, rating, comment });
            alert('Rating submitted successfully!');
            fetchData(); // Refresh data
        } catch (error) {
            alert('Error submitting rating: ' + (error.response?.data?.error || error.message));
        }
    };

    const unratedReports = reports.filter(report => 
        !ratings.some(r => r.report_id === report.id)
    );

    if (loading) return <LoadingSpinner text="Loading ratings..." />;

    return (
        <div className="container mt-4">
            <h2 className="mb-4">
                {user.role === 'student' ? 'Lecture Ratings' : 
                 user.role === 'lecturer' ? 'Student Feedback' : 'Rating Management'}
            </h2>

            {/* Tabs for Students */}
            {user.role === 'student' && (
                <ul className="nav nav-tabs mb-4">
                    <li className="nav-item">
                        <button 
                            className={`nav-link ${activeTab === 'rate' ? 'active' : ''}`}
                            onClick={() => setActiveTab('rate')}
                        >
                            Rate Lectures ({unratedReports.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button 
                            className={`nav-link ${activeTab === 'myRatings' ? 'active' : ''}`}
                            onClick={() => setActiveTab('myRatings')}
                        >
                            My Ratings ({ratings.length})
                        </button>
                    </li>
                </ul>
            )}

            {/* Student: Rate Lectures */}
            {user.role === 'student' && activeTab === 'rate' && (
                <div>
                    <h4>Lectures Available for Rating</h4>
                    {unratedReports.length > 0 ? (
                        unratedReports.map(report => (
                            <RateLectureCard 
                                key={report.id} 
                                report={report} 
                                onRate={handleRateLecture}
                            />
                        ))
                    ) : (
                        <div className="alert alert-success">
                            🎉 You've rated all available lectures! Great job providing feedback.
                        </div>
                    )}
                </div>
            )}

            {/* Student: My Ratings */}
            {user.role === 'student' && activeTab === 'myRatings' && (
                <div>
                    <h4>My Given Ratings</h4>
                    {ratings.length > 0 ? (
                        ratings.map(rating => (
                            <div key={rating.id} className="card mb-3">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <h5>{rating.report.course_name}</h5>
                                            <p className="mb-1">
                                                <strong>Lecturer:</strong> {rating.report.lecturer_name}<br/>
                                                <strong>Date:</strong> {new Date(rating.report.date_of_lecture).toLocaleDateString()}<br/>
                                                <strong>Topic:</strong> {rating.report.topic_taught}
                                            </p>
                                        </div>
                                        <div className="text-end">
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
                                            <small className="text-muted">
                                                Rated on {new Date(rating.created_at).toLocaleDateString()}
                                            </small>
                                        </div>
                                    </div>
                                    {rating.comment && (
                                        <div className="mt-3 p-3 bg-light rounded">
                                            <strong>My Comment:</strong> {rating.comment}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="alert alert-info">
                            You haven't rated any lectures yet. Check the "Rate Lectures" tab to get started!
                        </div>
                    )}
                </div>
            )}

            {/* Lecturer: Received Ratings */}
            {user.role === 'lecturer' && (
                <div>
                    <h4>Student Feedback on Your Lectures</h4>
                    {ratings.length > 0 ? (
                        <div>
                            {ratings.map(rating => (
                                <div key={rating.id} className="card mb-3">
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <div>
                                                <h5>{rating.report.course_name} - {rating.report.class_name}</h5>
                                                <p className="mb-1">
                                                    <strong>Student:</strong> {rating.student_name}<br/>
                                                    <strong>Date:</strong> {new Date(rating.report.date_of_lecture).toLocaleDateString()}<br/>
                                                    <strong>Topic:</strong> {rating.report.topic_taught}
                                                </p>
                                            </div>
                                            <div className="text-end">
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
                                                <small className="text-muted">
                                                    {new Date(rating.created_at).toLocaleDateString()}
                                                </small>
                                            </div>
                                        </div>
                                        {rating.comment && (
                                            <div className="mt-3 p-3 bg-light rounded">
                                                <strong>Student Comment:</strong> {rating.comment}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            
                            {/* Statistics */}
                            <div className="row mt-4">
                                <div className="col-md-3">
                                    <div className="card text-center">
                                        <div className="card-body">
                                            <h5 className="text-primary">{ratings.length}</h5>
                                            <p>Total Ratings</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="card text-center">
                                        <div className="card-body">
                                            <h5 className="text-success">
                                                {(ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)}
                                            </h5>
                                            <p>Average Rating</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="card text-center">
                                        <div className="card-body">
                                            <h5 className="text-info">
                                                {[...new Set(ratings.map(r => r.report.course_code))].length}
                                            </h5>
                                            <p>Rated Courses</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="card text-center">
                                        <div className="card-body">
                                            <h5 className="text-warning">
                                                {[...new Set(ratings.map(r => r.student_id))].length}
                                            </h5>
                                            <p>Rating Students</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="alert alert-info">
                            No student ratings yet. Student feedback will appear here once they rate your lectures.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Component for rating a lecture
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

    return (
        <div className="card mb-4">
            <div className="card-header">
                <h5 className="mb-0">{report.course_name} ({report.course_code})</h5>
            </div>
            <div className="card-body">
                <div className="row">
                    <div className="col-md-8">
                        <p><strong>Lecturer:</strong> {report.lecturer_name}</p>
                        <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                        <p><strong>Topic:</strong> {report.topic_taught}</p>
                        <p><strong>Learning Outcomes:</strong> {report.learning_outcomes}</p>
                    </div>
                    <div className="col-md-4">
                        <div className="mb-3">
                            <label className="form-label"><strong>Your Rating:</strong></label>
                            <div className="rating-stars">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`btn btn-star ${star <= rating ? 'btn-warning' : 'btn-outline-warning'}`}
                                        onClick={() => setRating(star)}
                                        disabled={submitting}
                                    >
                                        ⭐
                                    </button>
                                ))}
                            </div>
                            <small className="text-muted">Click stars to rate (1-5)</small>
                        </div>
                    </div>
                </div>

                <div className="mb-3">
                    <label className="form-label"><strong>Your Comment (optional):</strong></label>
                    <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Share your thoughts about this lecture..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        disabled={submitting}
                    />
                </div>

                <button
                    className="btn btn-success"
                    onClick={handleSubmit}
                    disabled={submitting || rating === 0}
                >
                    {submitting ? 'Submitting...' : 'Submit Rating'}
                </button>
            </div>
        </div>
    );
};

export default Ratings;