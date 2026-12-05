import React from 'react';

function HideReviewModal() {
    return (
        <div className="modal fade" id="hideReviewModal" tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Hide Review</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <p>Are you sure you want to hide this review?</p>
                        <div className="alert alert-warning mb-0">
                            <strong>Review ID:</strong> RV001
                            <br />
                            <strong>Customer:</strong> Nguyen Van An
                            <br />
                            <strong>Product:</strong> Handmade Bracelet
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button className="btn btn-danger" data-bs-dismiss="modal">Hide Review</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HideReviewModal;
