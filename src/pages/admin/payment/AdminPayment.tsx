import { useRef, useState } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { refundPayment, type Payment } from '../../../store/slice/PaymentSlice';

DataTable.use(DT);

export default function AdminPayment() {
    const rows = useAppSelector(state => state.payment);
    const dispatch = useAppDispatch();
    const dialog = useRef<HTMLDialogElement>(null);
    const confirmDialog = useRef<HTMLDialogElement>(null);
    const [confirmation, setConfirmation] = useState<{ title: string; id: string; save: () => void } | null>(null);
    function askConfirmation(title: string, id: string, save: () => void) {
        setConfirmation({ title, id, save });
        confirmDialog.current?.showModal();
    }

    const [selectedId, setSelectedId] = useState('');
    const [, setEditing] = useState(false);
    const selected = rows.find(item => item.id === selectedId);

    function open(id: string, edit: boolean) {
        setSelectedId(id);
        setEditing(edit);
        dialog.current?.showModal();
    }

    return (
        <div className="container-fluid p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h3 className="fw-bold mb-0">Quản lý thanh toán</h3>

            </div>
            <div className="row g-3 mb-4">
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Tổng</h6>
                            <h3 className=" mb-0">{rows.length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đã thanh toán</h6>
                            <h3 className="text-success mb-0">{rows.filter(item => item.status === 'Paid').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đang chờ</h6>
                            <h3 className="text-warning mb-0">{rows.filter(item => item.status === 'Pending').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Thất bại</h6>
                            <h3 className="text-danger mb-0">{rows.filter(item => item.status === 'Failed').length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: "Mã", render: DT.render.text() },
                    { data: 'orderId', title: "Mã đơn", render: DT.render.text() },
                    { data: 'customer', title: "Khách hàng", render: DT.render.text() },
                    { data: 'method', title: "Phương thức", render: DT.render.text() },
                    { data: 'amount', title: "Số tiền", render: DT.render.number('.', ',', 0, '', ' ₫') },
                    { data: 'date', title: "Ngày thanh toán", render: DT.render.text() },
                    { data: 'status', title: "Thanh toán", render: DT.render.text() },
                    { data: 'refund', title: "Hoàn tiền", render: DT.render.text() },
                    { data: 'id', title: 'Thao tác', className: 'no-export', searchable: false, orderable: false }
                ]} slots={{
                    8: (id: string, type: string, item: Payment) => type === 'display' ? (
                        <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-primary" onClick={() => open(id, false)}>Xem</button>
                            {(item.status === 'Paid' && item.refund === 'Requested') && <button className="btn btn-sm btn-warning" onClick={() => { askConfirmation("Hoàn tiền", id, () => dispatch(refundPayment(id))); }}>Hoàn tiền</button>}
                        </div>
                    ) : ''
                }} options={{ layout: { topStart: { buttons: [
                                { extend: 'copy', text: 'Sao chép', exportOptions: { columns: ':not(.no-export)' } },
                                { extend: 'csv', text: 'CSV', bom: true, exportOptions: { columns: ':not(.no-export)' } },
                                { extend: 'print', text: 'In', exportOptions: { columns: ':not(.no-export)' } }
                            ] } },
                    language: { search: 'Tìm kiếm:', emptyTable: 'Chưa có dữ liệu', zeroRecords: 'Không tìm thấy kết quả', info: 'Đang xem _START_ đến _END_ trong tổng _TOTAL_ mục', paginate: { next: 'Sau', previous: 'Trước' } }, paging: true, searching: true, ordering: true, order: [] }} />
            </div>
            <dialog ref={confirmDialog} aria-label="Xác nhận thao tác" className="rounded border-0 shadow p-4" style={{ width: 'min(480px, 92vw)' }} onClose={() => setConfirmation(null)}>
                <h5>{confirmation?.title}</h5>
                <p>Xác nhận thao tác cho bản ghi <strong>{confirmation?.id}</strong>?</p>
                <div className="d-flex justify-content-end gap-2">
                    <button className="btn btn-secondary" onClick={() => confirmDialog.current?.close()}>Hủy</button>
                    <button className="btn btn-primary" onClick={() => { confirmation?.save(); confirmDialog.current?.close(); }}>Xác nhận</button>
                </div>
            </dialog>
            <dialog ref={dialog} className="rounded border-0 shadow p-4" style={{ width: "min(640px, 92vw)", maxHeight: "90vh" }} onClose={() => { setSelectedId(''); setEditing(false); }}>
                {(
                    <div>
                        <h5 className="mb-3">Chi tiết {selectedId}</h5>
                        <p><strong>Mã đơn: </strong>{selected?.orderId}</p>
                        <p><strong>Khách hàng: </strong>{selected?.customer}</p>
                        <p><strong>Phương thức: </strong>{selected?.method}</p>
                        <p><strong>Số tiền: </strong>{selected?.amount}</p>
                        <p><strong>Ngày thanh toán: </strong>{selected?.date}</p>
                        <p><strong>Thanh toán: </strong>{selected?.status}</p>
                        <p><strong>Hoàn tiền: </strong>{selected?.refund}</p>
                        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Đóng</button>
                    </div>
                )}
            </dialog>
        </div>
    );
}
