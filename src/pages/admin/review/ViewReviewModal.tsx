import React from 'react';

function ViewReviewModal() {
    return (
        <div className="modal fade" id="viewReviewModal" tabIndex={-1}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Review Details - RV001</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Customer</label>
                                <p>Nguyen Van An</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Product</label>
                                <p>Handmade Bracelet</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Rating</label>
                                <p className="text-warning">★★★★★ (5/5)</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Review Date</label>
                                <p>20/11/2026</p>
                            </div>
                            <div className="col-12 mb-3">
                                <label className="text-muted small">Comment</label>
                                <div className="border rounded p-3">
                                    Beautiful product and good quality. The handmade details are excellent.
                                </div>
                            </div>
                            <div className="col-12">
                                <label className="text-muted small">Review Status</label>
                                <p><span className="badge bg-success">Published</span></p>
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ViewReviewModal;
