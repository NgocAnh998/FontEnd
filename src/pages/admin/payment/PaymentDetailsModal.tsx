import React from 'react';

function PaymentDetailsModal() {
    return (
        <div className="modal fade" id="paymentDetailsModal" tabIndex={-1}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Payment Details - TXN001</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <h6 className="fw-bold">Transaction Information</h6>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Transaction ID</label>
                                <p>TXN001</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Order ID</label>
                                <p>#ORD001</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Customer</label>
                                <p>Nguyen Van An</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Payment Method</label>
                                <p>Bank Transfer</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Amount</label>
                                <p className="fw-bold text-primary">550.000đ</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Payment Date</label>
                                <p>20/11/2026</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Status</label>
                                <p><span className="badge bg-success">Paid</span></p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Reference Number</label>
                                <p>REF2026001</p>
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

export default PaymentDetailsModal;
