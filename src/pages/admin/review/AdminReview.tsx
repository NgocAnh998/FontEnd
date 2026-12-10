import { useRef, useState } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { approveReview, hideReview, type Review } from '../../../store/slice/ReviewSlice';

DataTable.use(DT);

export default function AdminReview() {
    const rows = useAppSelector(state => state.review);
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
                <h3 className="fw-bold mb-0">Quản lý đánh giá</h3>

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
                            <h6 className="text-muted">Đã đăng</h6>
                            <h3 className="text-success mb-0">{rows.filter(item => item.status === 'Published').length}</h3>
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
                            <h6 className="text-muted">Bị báo cáo</h6>
                            <h3 className="text-danger mb-0">{rows.filter(item => item.status === 'Reported').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đã ẩn</h6>
                            <h3 className="text-secondary mb-0">{rows.filter(item => item.status === 'Hidden').length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: "Mã", render: DT.render.text() },
                    { data: 'customer', title: "Khách hàng", render: DT.render.text() },
                    { data: 'product', title: "Sản phẩm", render: DT.render.text() },
                    { data: 'rating', title: "Số sao", render: DT.render.text() },
                    { data: 'comment', title: "Nội dung", render: DT.render.text() },
                    { data: 'date', title: "Ngày đánh giá", render: DT.render.text() },
                    { data: 'status', title: "Trạng thái", render: DT.render.text() },
                    { data: 'id', title: 'Thao tác', className: 'no-export', searchable: false, orderable: false }
                ]} slots={{
                    7: (id: string, type: string, item: Review) => type === 'display' ? (
                        <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-primary" onClick={() => open(id, false)}>Xem</button>
                            {(item.status === 'Pending') && <button className="btn btn-sm btn-warning" onClick={() => { askConfirmation("Duyệt", id, () => dispatch(approveReview(id))); }}>Duyệt</button>}
                            {(item.status !== 'Hidden') && <button className="btn btn-sm btn-warning" onClick={() => { askConfirmation("Ẩn", id, () => dispatch(hideReview(id))); }}>Ẩn</button>}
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
                        <p><strong>Khách hàng: </strong>{selected?.customer}</p>
                        <p><strong>Sản phẩm: </strong>{selected?.product}</p>
                        <p><strong>Số sao: </strong>{selected?.rating}</p>
                        <p><strong>Nội dung: </strong>{selected?.comment}</p>
                        <p><strong>Ngày đánh giá: </strong>{selected?.date}</p>
                        <p><strong>Trạng thái: </strong>{selected?.status}</p>
                        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Đóng</button>
                    </div>
                )}
            </dialog>
        </div>
    );
}
