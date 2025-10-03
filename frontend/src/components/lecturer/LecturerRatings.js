import React, { useState, useEffect } from 'react';
import { ratingAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const LecturerRatings = () => {
    const { user } = useAuth();
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [filterCourse, setFilterCourse] = useState('all');

    useEffect(() => {
        fetchLecturerRatings();
    }, []);

    const fetchLecturerRatings = async () => {
        try {
            setLoading(true);
            console.log('📊 Fetching ratings for lecturer:', user.id);
            
            // Use the existing endpoint
            const response = await ratingAPI.getLecturerRatings(user.id);
            console.log('✅ Lecturer ratings:', response.data);
            
            setRatings(response.data || []);
            calculateStats(response.data || []);
            
        } catch (error) {
            console.error('❌ Error fetching lecturer ratings:', error);
            alert('Failed to load your ratings. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (ratingsData) => {
        if (ratingsData.length === 0) {
            setStats({
                averageRating: 0,
                totalRatings: 0,
                ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
            });
            return;
        }

        const totalRatings = ratingsData.length;
        const averageRating = ratingsData.reduce((sum, rating) => sum + rating.rating, 0) / totalRatings;
        
        const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        ratingsData.forEach(rating => {
            ratingDistribution[rating.rating]++;
        });

        setStats({
            averageRating: averageRating.toFixed(1),
            totalRatings,
            ratingDistribution
        });
    };

    const getRatingColor = (rating) => {
        if (rating >= 4) return 'success';
        if (rating >= 3) return 'warning';
        return 'danger';
    };

    const renderStars = (rating) => {
        return (
            <div className="rating-stars">
                {[1, 2, 3, 4, 5].map(star => (
                    <span 
                        key={star}
                        className={`h5 ${star <= rating ? 'text-warning' : 'text-muted'}`}
                    >
                        ⭐
                    </span>
                ))}
            </div>
        );
    };

    const filteredRatings = filterCourse === 'all' 
        ? ratings 
        : ratings.filter(rating => rating.course_code === filterCourse);

    const uniqueCourses = [...new Set(ratings.map(rating => rating.course_code))];

    if (loading) return <LoadingSpinner text="Loading your ratings..." />;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>⭐ Student Feedback & Ratings</h2>
                        <button 
                            className="btn btn-primary"
                            onClick={fetchLecturerRatings}
                            disabled={loading}
                        >
                            🔄 Refresh
                        </button>
                    </div>

                    {/* Statistics Cards */}
                    {ratings.length > 0 && (
                        <div className="row mb-4">
                            <div className="col-md-4">
                                <div className="card text-white bg-primary">
                                    <div className="card-body text-center">
                                        <h5 className="card-title">Average Rating</h5>
                                        <h2>{stats.averageRating}/5</h2>
                                        <small>{renderStars(parseFloat(stats.averageRating))}</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card text-white bg-success">
                                    <div className="card-body text-center">
                                        <h5 className="card-title">Total Ratings</h5>
                                        <h2>{stats.totalRatings}</h2>
                                        <small>Student Feedback Received</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card text-white bg-info">
                                    <div className="card-body text-center">
                                        <h5 className="card-title">Rated Courses</h5>
                                        <h2>{uniqueCourses.length}</h2>
                                        <small>Different Courses</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Rating Distribution */}
                    {ratings.length > 0 && (
                        <div className="card mb-4">
                            <div className="card-header">
                                <h5 className="mb-0">📊 Rating Distribution</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    {[5, 4, 3, 2, 1].map(stars => (
                                        <div key={stars} className="col-md-2 mb-3">
                                            <div className="text-center">
                                                <div className="h4 mb-1">
                                                    {[...Array(stars)].map((_, i) => (
                                                        <span key={i} className="text-warning">⭐</span>
                                                    ))}
                                                </div>
                                                <div className="h5">{stats.ratingDistribution[stars] || 0}</div>
                                                <small className="text-muted">
                                                    {((stats.ratingDistribution[stars] / stats.totalRatings) * 100).toFixed(1)}%
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Filters */}
                    {ratings.length > 0 && (
                        <div className="card mb-4">
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-6">
                                        <label className="form-label"><strong>Filter by Course:</strong></label>
                                        <select 
                                            className="form-select"
                                            value={filterCourse}
                                            onChange={(e) => setFilterCourse(e.target.value)}
                                        >
                                            <option value="all">All Courses</option>
                                            {uniqueCourses.map(courseCode => (
                                                <option key={courseCode} value={courseCode}>
                                                    {courseCode}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="d-flex align-items-end h-100">
                                            <span className="text-muted">
                                                Showing {filteredRatings.length} of {ratings.length} ratings
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Ratings List */}
                    {filteredRatings.length > 0 ? (
                        <div className="card">
                            <div className="card-header">
                                <h5 className="mb-0">
                                    📝 Student Feedback 
                                    <span className="badge bg-primary ms-2">{filteredRatings.length}</span>
                                </h5>
                            </div>
                            <div className="card-body">
                                {filteredRatings.map((rating, index) => (
                                    <div key={rating.id || index} className="border-bottom pb-3 mb-3">
                                        <div className="row">
                                            <div className="col-md-8">
                                                <div className="d-flex align-items-center mb-2">
                                                    <div className="me-3">
                                                        {renderStars(rating.rating)}
                                                    </div>
                                                    <div>
                                                        <span className={`badge bg-${getRatingColor(rating.rating)}`}>
                                                            {rating.rating}/5
                                                        </span>
                                                    </div>
                                                </div>
                                                
                                                {rating.comment && (
                                                    <div className="mb-2">
                                                        <strong>💬 Student Comment:</strong>
                                                        <p className="mb-0 mt-1 p-3 bg-light rounded">
                                                            "{rating.comment}"
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="text-muted small">
                                                    <strong>👨‍🎓 Student:</strong> {rating.student_name} • 
                                                    <strong> 📅 Date:</strong> {new Date(rating.created_at).toLocaleDateString()} • 
                                                    <strong> ⏰ Time:</strong> {new Date(rating.created_at).toLocaleTimeString()}
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="card bg-light">
                                                    <div className="card-body">
                                                        <h6 className="card-title">Course Information</h6>
                                                        <p className="mb-1">
                                                            <strong>📚 Course:</strong> {rating.course_name}
                                                        </p>
                                                        <p className="mb-1">
                                                            <strong>🔢 Code:</strong> {rating.course_code}
                                                        </p>
                                                        <p className="mb-0">
                                                            <strong>📖 Topic:</strong> {rating.topic_taught}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : ratings.length === 0 ? (
                        <div className="text-center py-5">
                            <div className="alert alert-info">
                                <h5>📊 No Ratings Yet</h5>
                                <p className="mb-3">
                                    You haven't received any ratings from students yet.
                                </p>
                                <div className="mt-3">
                                    <p><strong>Tips to get ratings:</strong></p>
                                    <ul className="list-unstyled">
                                        <li>✅ Encourage students to rate your lectures</li>
                                        <li>✅ Submit detailed and timely reports</li>
                                        <li>✅ Engage students during lectures</li>
                                        <li>✅ Provide clear learning outcomes</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <div className="alert alert-warning">
                                No ratings match the selected filter.
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LecturerRatings;