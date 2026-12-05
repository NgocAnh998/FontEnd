import React from 'react';

function AddPromotionModal() {
    return (
        <div className="modal fade" id="addPromotionModal" tabIndex={-1}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Create Promotion</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Promotion Name</label>
                                <input className="form-control" placeholder="Enter promotion name" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Coupon Code</label>
                                <input className="form-control" placeholder="Enter coupon code" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Discount Type</label>
                                <select className="form-select">
                                    <option>Percentage Discount</option>
                                    <option>Fixed Amount</option>
                                    <option>Free Shipping</option>
                                </select>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Discount Value</label>
                                <input type="number" className="form-control" placeholder="Enter discount value" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Minimum Order Value</label>
                                <input type="number" className="form-control" placeholder="Enter minimum order" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Usage Limit</label>
                                <input type="number" className="form-control" placeholder="Enter usage limit" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Start Date</label>
                                <input type="date" className="form-control" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">End Date</label>
                                <input type="date" className="form-control" />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Status</label>
                                <select className="form-select">
                                    <option>Active</option>
                                    <option>Scheduled</option>
                                    <option>Inactive</option>
                                </select>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Description</label>
                                <input className="form-control" placeholder="Enter description" />
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button className="btn btn-primary" data-bs-dismiss="modal">Create Promotion</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddPromotionModal;
