import React from 'react';

function ViewTicketModal() {
    return (
        <div className="modal fade" id="viewTicketModal" tabIndex={-1}>
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Support Ticket - TKT001</h5>
                        <button className="btn-close" data-bs-dismiss="modal" />
                    </div>

                    <div className="modal-body">
                        <div className="row mb-3">
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Ticket ID</label>
                                <p>TKT001</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Customer</label>
                                <p>Nguyen Van An</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Category</label>
                                <p>Shipping</p>
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="text-muted small">Priority</label>
                                <p><span className="badge bg-danger">High</span></p>
                            </div>
                            <div className="col-12 mb-3">
                                <label className="text-muted small">Subject</label>
                                <p className="fw-bold">Order delivery inquiry</p>
                            </div>
                        </div>

                        <hr />

                        <h6 className="fw-bold mb-3">Conversation</h6>

                        <div className="border rounded p-3 mb-3">
                            <div className="d-flex justify-content-between">
                                <strong>Nguyen Van An</strong>
                                <small className="text-muted">20/11/2026 09:30</small>
                            </div>
                            <p className="mb-0 mt-2">
                                Hello, I would like to know when my handmade order will arrive.
                            </p>
                        </div>

                        <div className="border rounded p-3 mb-3 bg-light">
                            <div className="d-flex justify-content-between">
                                <strong>Support Team</strong>
                                <small className="text-muted">20/11/2026 10:15</small>
                            </div>
                            <p className="mb-0 mt-2">
                                Thank you for contacting us. We are checking the shipment information.
                            </p>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Reply to Customer</label>
                            <textarea className="form-control" rows={4} placeholder="Enter your reply..." />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Ticket Status</label>
                            <select className="form-select">
                                <option>Open</option>
                                <option>In Progress</option>
                                <option>Resolved</option>
                            </select>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button className="btn btn-primary" data-bs-dismiss="modal">Send Reply</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ViewTicketModal;
