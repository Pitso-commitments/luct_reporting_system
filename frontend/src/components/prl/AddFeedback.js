import React, { useState } from 'react';
import API from '../../services/api';

const AddFeedback = ({ reports, onFeedbackAdded }) => {
    const [feedback, setFeedback] = useState({});

    const handleSubmitFeedback = async (reportId) => {
        try {
            await API.put(`/reports/${reportId}/feedback`, {
                feedback: feedback[reportId]
            });
            alert('Feedback submitted successfully!');
            setFeedback({ ...feedback, [reportId]: '' });
            onFeedbackAdded();
        } catch (error) {
            alert('Error submitting feedback');
        }
    };

    const reportsWithoutFeedback = reports.filter(report => !report.prl_feedback);

    return (
        <div>
            <h4>Add Feedback to Reports</h4>
            <p className="text-muted">Reports waiting for your feedback: {reportsWithoutFeedback.length}</p>
            
            {reportsWithoutFeedback.map(report => (
                <div key={report.id} className="card mb-3">
                    <div className="card-body">
                        <h5>{report.course_name} - {report.lecturer_name}</h5>
                        <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                        <p><strong>Topic:</strong> {report.topic_taught}</p>
                        
                        <div className="mb-3">
                            <label className="form-label">Your Feedback:</label>
                            <textarea
                                className="form-control"
                                rows="3"
                                value={feedback[report.id] || ''}
                                onChange={(e) => setFeedback({
                                    ...feedback,
                                    [report.id]: e.target.value
                                })}
                                placeholder="Provide constructive feedback for this lecture report..."
                            />
                        </div>
                        
                        <button
                            className="btn btn-primary"
                            onClick={() => handleSubmitFeedback(report.id)}
                            disabled={!feedback[report.id]}
                        >
                            Submit Feedback
                        </button>
                    </div>
                </div>
            ))}

            {reportsWithoutFeedback.length === 0 && (
                <div className="alert alert-success">
                    All reports have been reviewed! Great work!
                </div>
            )}
        </div>
    );
};

export default AddFeedback;