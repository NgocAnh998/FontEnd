import React from 'react';

function RefundPaymentModal() {
    return (
        <div className="modal fade" id="refundPaymentModal" tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Confirm Refund</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <p>Are you sure you want to refund this payment?</p>

                        <div className="alert alert-warning">
                            <strong>Transaction:</strong> TXN003
                            <br />
                            <strong>Order:</strong> #ORD003
                            <br />
                            <strong>Customer:</strong> Le Van Cuong
                            <br />
                            <strong>Refund Amount:</strong> 750.000đ
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Refund Reason</label>
                            <select className="form-select">
                                <option>Customer requested refund</option>
                                <option>Product damaged</option>
                                <option>Order cancelled</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Additional Note</label>
                            <textarea className="form-control" rows={3} placeholder="Enter note" />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button className="btn btn-danger" data-bs-dismiss="modal">Confirm Refund</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RefundPaymentModal;
