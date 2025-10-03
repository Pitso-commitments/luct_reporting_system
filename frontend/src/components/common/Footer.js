import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-dark text-light mt-5 py-3">
            <div className="container">
                <div className="row">
                    <div className="col-md-6">
                        <h5>LUCT Reporting System</h5>
                        <p className="mb-0">Faculty Reporting and Monitoring Application</p>
                    </div>
                    <div className="col-md-6 text-md-end">
                        <p className="mb-0">
                            &copy; {new Date().getFullYear()} Limkokwing University of Creative Technology
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;