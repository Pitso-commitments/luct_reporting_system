import React, { useState } from 'react';

const StreamReports = ({ reports }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredReports = reports.filter(report =>
        report.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.topic_taught.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>Stream Reports</h4>
                <input
                    type="text"
                    className="form-control w-25"
                    placeholder="Search reports..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {filteredReports.map(report => (
                <div key={report.id} className="card mb-3">
                    <div className="card-body">
                        <div className="d-flex justify-content-between">
                            <h5>{report.course_name} ({report.course_code})</h5>
                            <span className="badge bg-primary">{report.class_name}</span>
                        </div>
                        <p><strong>Lecturer:</strong> {report.lecturer_name}</p>
                        <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                        <p><strong>Week:</strong> {report.week_of_reporting}</p>
                        <p><strong>Attendance:</strong> 
                            <span className={report.actual_students_present / report.total_registered_students < 0.5 ? 'text-danger' : 'text-success'}>
                                {report.actual_students_present}/{report.total_registered_students} 
                                ({((report.actual_students_present / report.total_registered_students) * 100).toFixed(1)}%)
                            </span>
                        </p>
                        <p><strong>Topic:</strong> {report.topic_taught}</p>
                        <p><strong>Learning Outcomes:</strong> {report.learning_outcomes}</p>
                        <p><strong>Recommendations:</strong> {report.lecturer_recommendations || 'None'}</p>
                        
                        {report.prl_feedback ? (
                            <div className="alert alert-info">
                                <strong>Your Feedback:</strong> {report.prl_feedback}
                            </div>
                        ) : (
                            <div className="alert alert-warning">
                                <strong>No feedback provided yet</strong>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StreamReports;