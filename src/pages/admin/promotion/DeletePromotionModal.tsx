import React from 'react';

function DeletePromotionModal() {
    return (
        <div className="modal fade" id="deletePromotionModal" tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Delete Promotion</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <p>Are you sure you want to delete this promotion?</p>
                        <div className="alert alert-warning mb-0">
                            <strong>Welcome Discount</strong>
                            <br />
                            Coupon Code: WELCOME10
                            <br />
                            Discount: 10%
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button className="btn btn-danger" data-bs-dismiss="modal">Delete Promotion</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeletePromotionModal;
