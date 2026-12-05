import React from 'react';

function ShipmentDetailsModal() {
    return (
        <div className="modal fade" id="shipmentDetailsModal" tabIndex={-1}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Shipment Details - SHP001</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <h6 className="fw-bold mb-3">Order Information</h6>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Shipment ID</label>
                                <p>SHP001</p>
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
                                <label className="text-muted small">Phone</label>
                                <p>0901234567</p>
                            </div>
                            <div className="col-md-12 mb-3">
                                <label className="text-muted small">Delivery Address</label>
                                <p>123 Nguyen Trai, District 1, Ho Chi Minh City</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Shipping Provider</label>
                                <p>Giao Hàng Nhanh</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Tracking Number</label>
                                <p>GHN2026001</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Shipping Fee</label>
                                <p>25.000đ</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Expected Delivery</label>
                                <p>25/11/2026</p>
                            </div>
                            <div className="col-md-12">
                                <label className="text-muted small">Shipping Status</label>
                                <p><span className="badge bg-primary">In Transit</span></p>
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

export default ShipmentDetailsModal;
