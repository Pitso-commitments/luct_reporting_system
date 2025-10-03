import React, { useState } from 'react';
import ReportForm from './ReportForm';
import MyReports from './MyReports';
import LecturerRatings from './LecturerRatings';

const LecturerDashboard = () => {
    const [activeTab, setActiveTab] = useState('create');

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    {/* Welcome Header */}
                    <div className="card bg-light mb-4">
                        <div className="card-body">
                            <div className="row align-items-center">
                                <div className="col-md-8">
                                    <h2 className="mb-1">👨‍🏫 Lecturer Dashboard</h2>
                                    <p className="text-muted mb-0">
                                        Create reports, manage your lectures, and view student feedback
                                    </p>
                                </div>
                                <div className="col-md-4 text-end">
                                    <div className="alert alert-info mb-0">
                                        <strong>Quick Actions:</strong> Fill report → Submit → View feedback
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="card">
                        <div className="card-header">
                            <ul className="nav nav-tabs card-header-tabs">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'create' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('create')}
                                    >
                                        📝 Create New Report
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'view' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('view')}
                                    >
                                        📋 View My Reports
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'ratings' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('ratings')}
                                    >
                                        ⭐ Student Ratings & Feedback
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div className="card-body">
                            {activeTab === 'create' && <ReportForm />}
                            {activeTab === 'view' && <MyReports />}
                            {activeTab === 'ratings' && <LecturerRatings />}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LecturerDashboard;