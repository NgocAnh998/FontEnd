import React from 'react';

function UpdateShipmentModal() {
    return (
        <div className="modal fade" id="updateShipmentModal" tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Update Shipment</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <div className="mb-3">
                            <label className="form-label">Shipment ID</label>
                            <input className="form-control" defaultValue="SHP001" readOnly />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Shipping Provider</label>
                            <select className="form-select" defaultValue="Giao Hàng Nhanh">
                                <option>Giao Hàng Nhanh</option>
                                <option>Viettel Post</option>
                                <option>Giao Hàng Tiết Kiệm</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Tracking Number</label>
                            <input className="form-control" defaultValue="GHN2026001" />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Shipping Status</label>
                            <select className="form-select" defaultValue="In Transit">
                                <option>Preparing</option>
                                <option>In Transit</option>
                                <option>Delivered</option>
                                <option>Failed</option>
                                <option>Returned</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Expected Delivery</label>
                            <input type="date" className="form-control" defaultValue="2026-11-25" />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Note</label>
                            <textarea className="form-control" rows={3} placeholder="Enter note" />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button className="btn btn-primary" data-bs-dismiss="modal">Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UpdateShipmentModal;
