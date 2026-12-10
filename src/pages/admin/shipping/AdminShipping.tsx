import { useRef, useState, type FormEvent } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { updateShipping, type Shipping } from '../../../store/slice/ShippingSlice';

DataTable.use(DT);

export default function AdminShipping() {
    const rows = useAppSelector(state => state.shipping);
    const dispatch = useAppDispatch();
    const dialog = useRef<HTMLDialogElement>(null);
    const [selectedId, setSelectedId] = useState('');
    const [editing, setEditing] = useState(false);
    const selected = rows.find(item => item.id === selectedId);

    function open(id: string, edit: boolean) {
        setSelectedId(id);
        setEditing(edit);
        dialog.current?.showModal();
    }

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const read = (name: string) => String(form.get(name) ?? '').trim();
        if (!selected) return;
        const item: Shipping = {
            id: selected?.id ?? crypto.randomUUID(),
            orderId: selected?.orderId ?? '',
            customer: selected?.customer ?? '',
            carrier: read('carrier'),
            tracking: read('tracking'),
            fee: Number(read('fee')),
            expected: read('expected'),
            status: read('status'),
            note: read('note'),
        };
        dispatch(updateShipping(item));
        dialog.current?.close();
    }

    return (
        <div className="container-fluid p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h3 className="fw-bold mb-0">Quản lý vận chuyển</h3>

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
                            <h6 className="text-muted">Đang chuẩn bị</h6>
                            <h3 className="text-success mb-0">{rows.filter(item => item.status === 'Preparing').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đang giao</h6>
                            <h3 className="text-warning mb-0">{rows.filter(item => item.status === 'In Transit').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đã giao</h6>
                            <h3 className="text-danger mb-0">{rows.filter(item => item.status === 'Delivered').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Thất bại</h6>
                            <h3 className="text-secondary mb-0">{rows.filter(item => item.status === 'Failed').length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: "Mã", render: DT.render.text() },
                    { data: 'orderId', title: "Mã đơn", render: DT.render.text() },
                    { data: 'customer', title: "Khách hàng", render: DT.render.text() },
                    { data: 'carrier', title: "Đơn vị vận chuyển", render: DT.render.text() },
                    { data: 'tracking', title: "Mã vận đơn", render: DT.render.text() },
                    { data: 'fee', title: "Phí vận chuyển", render: DT.render.number('.', ',', 0, '', ' ₫') },
                    { data: 'expected', title: "Ngày giao dự kiến", render: DT.render.text() },
                    { data: 'status', title: "Trạng thái", render: DT.render.text() },
                    { data: 'id', title: 'Thao tác', className: 'no-export', searchable: false, orderable: false }
                ]} slots={{
                    8: (id: string, type: string, _item: Shipping) => type === 'display' ? (
                        <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-primary" onClick={() => open(id, false)}>Xem</button>
                            <button className="btn btn-sm btn-warning" onClick={() => open(id, true)}>Sửa</button>
                        </div>
                    ) : ''
                }} options={{ layout: { topStart: { buttons: [
                                { extend: 'copy', text: 'Sao chép', exportOptions: { columns: ':not(.no-export)' } },
                                { extend: 'csv', text: 'CSV', bom: true, exportOptions: { columns: ':not(.no-export)' } },
                                { extend: 'print', text: 'In', exportOptions: { columns: ':not(.no-export)' } }
                            ] } },
                    language: { search: 'Tìm kiếm:', emptyTable: 'Chưa có dữ liệu', zeroRecords: 'Không tìm thấy kết quả', info: 'Đang xem _START_ đến _END_ trong tổng _TOTAL_ mục', paginate: { next: 'Sau', previous: 'Trước' } }, paging: true, searching: true, ordering: true, order: [] }} />
            </div>
            <dialog ref={dialog} className="rounded border-0 shadow p-4" style={{ width: "min(640px, 92vw)", maxHeight: "90vh" }} onClose={() => { setSelectedId(''); setEditing(false); }}>
                {editing ? (
                    <form key={selectedId || "new"} onSubmit={save}>
                        <h5>{selected ? "Cập nhật" : "Thêm mới"}</h5>
                        <div className="row g-3">
                            <label className="col-md-6">Đơn vị vận chuyển<input name="carrier" type="text" className="form-control" defaultValue={selected?.carrier} required /></label>
                            <label className="col-md-6">Mã vận đơn<input name="tracking" type="text" className="form-control" defaultValue={selected?.tracking} required /></label>
                            <label className="col-md-6">Phí vận chuyển<input name="fee" type="number" min="0" className="form-control" defaultValue={selected?.fee} required /></label>
                            <label className="col-md-6">Ngày giao dự kiến<input name="expected" type="date" className="form-control" defaultValue={selected?.expected} required /></label>
                            <label className="col-md-6">Trạng thái<select name="status" className="form-select" defaultValue={selected?.status}> <option value="Preparing">Preparing</option><option value="In Transit">In Transit</option><option value="Delivered">Delivered</option><option value="Failed">Failed</option> </select></label>
                            <label className="col-md-6">Ghi chú<textarea name="note" className="form-control" defaultValue={selected?.note} /></label>
                        </div>
                        <div className="d-flex justify-content-end gap-2 mt-4"><button className="btn btn-primary me-2" type="submit">Lưu</button>
                            <button className="btn btn-secondary" type="button" onClick={() => dialog.current?.close()}>Đóng</button></div>
                    </form>
                ) : (
                    <div>
                        <h5 className="mb-3">Chi tiết {selectedId}</h5>
                        <p><strong>Mã đơn: </strong>{selected?.orderId}</p>
                        <p><strong>Khách hàng: </strong>{selected?.customer}</p>
                        <p><strong>Đơn vị vận chuyển: </strong>{selected?.carrier}</p>
                        <p><strong>Mã vận đơn: </strong>{selected?.tracking}</p>
                        <p><strong>Phí vận chuyển: </strong>{selected?.fee}</p>
                        <p><strong>Ngày giao dự kiến: </strong>{selected?.expected}</p>
                        <p><strong>Trạng thái: </strong>{selected?.status}</p>
                        <p>{selected?.note}</p>
                        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Đóng</button>
                    </div>
                )}
            </dialog>
        </div>
    );
}
