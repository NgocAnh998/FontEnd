import React from 'react';

function ApproveReviewModal() {
    return (
        <div className="modal fade" id="approveReviewModal" tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Approve Review</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <p>Are you sure you want to approve this review?</p>
                        <div className="alert alert-warning mb-0">
                            <strong>Review ID:</strong> RV002
                            <br />
                            <strong>Customer:</strong> Tran Thi Binh
                            <br />
                            <strong>Product:</strong> Knitted Teddy Bear
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button className="btn btn-success" data-bs-dismiss="modal">Approve</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ApproveReviewModal;
