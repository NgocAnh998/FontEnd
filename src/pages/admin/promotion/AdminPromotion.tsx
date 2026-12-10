import { useRef, useState, type FormEvent } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { addPromotion, updatePromotion, deletePromotion, type Promotion } from '../../../store/slice/PromotionSlice';

DataTable.use(DT);

export default function AdminPromotion() {
    const rows = useAppSelector(state => state.promotion);
    const dispatch = useAppDispatch();
    const dialog = useRef<HTMLDialogElement>(null);
    const confirmDialog = useRef<HTMLDialogElement>(null);
    const [confirmation, setConfirmation] = useState<{ title: string; id: string; save: () => void } | null>(null);
    function askConfirmation(title: string, id: string, save: () => void) {
        setConfirmation({ title, id, save });
        confirmDialog.current?.showModal();
    }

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
        const item: Promotion = {
            id: selected?.id ?? crypto.randomUUID(),
            name: read('name'),
            code: read('code'),
            kind: read('kind'),
            discount: Number(read('discount')),
            minimum: Number(read('minimum')),
            usage: read('usage'),
            start: read('start'),
            end: read('end'),
            status: read('status'),
        };
        const usage = item.usage.match(/^(\d+)\s*\/\s*(\d+)$/);
        if (!usage || Number(usage[1]) > Number(usage[2]) || item.start > item.end || (item.kind === 'Percentage' && item.discount > 100)) { window.alert('Kiểm tra ngày, mức giảm và lượt dùng (ví dụ 0 / 100).'); return; }
        if (!item.code || rows.some(row => row.id !== item.id && row.code.toLowerCase() === item.code.toLowerCase())) { window.alert('Tên hoặc mã trống hay bị trùng.'); return; }
        dispatch(selected ? updatePromotion(item) : addPromotion(item));
        dialog.current?.close();
    }

    return (
        <div className="container-fluid p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h3 className="fw-bold mb-0">Quản lý khuyến mãi</h3>
                <button className="btn btn-primary" onClick={() => open('', true)}>Thêm mới</button>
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
                            <h6 className="text-muted">Đang hoạt động</h6>
                            <h3 className="text-success mb-0">{rows.filter(item => item.status === 'Active').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đã lên lịch</h6>
                            <h3 className="text-warning mb-0">{rows.filter(item => item.status === 'Scheduled').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Đã hết hạn</h6>
                            <h3 className="text-danger mb-0">{rows.filter(item => item.status === 'Expired').length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: "Mã", render: DT.render.text() },
                    { data: 'name', title: "Tên khuyến mãi", render: DT.render.text() },
                    { data: 'code', title: "Mã voucher", render: DT.render.text() },
                    { data: 'kind', title: "Loại giảm giá", render: DT.render.text() },
                    { data: 'discount', title: "Mức giảm", render: DT.render.text() },
                    { data: 'minimum', title: "Đơn tối thiểu", render: DT.render.text() },
                    { data: 'usage', title: "Đã dùng / Giới hạn", render: DT.render.text() },
                    { data: 'start', title: "Ngày bắt đầu", render: DT.render.text() },
                    { data: 'end', title: "Ngày kết thúc", render: DT.render.text() },
                    { data: 'status', title: "Trạng thái", render: DT.render.text() },
                    { data: 'id', title: 'Thao tác', className: 'no-export', searchable: false, orderable: false }
                ]} slots={{
                    10: (id: string, type: string, _item: Promotion) => type === 'display' ? (
                        <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-primary" onClick={() => open(id, false)}>Xem</button>
                            <button className="btn btn-sm btn-warning" onClick={() => open(id, true)}>Sửa</button>
                            <button className="btn btn-sm btn-danger" onClick={() => { askConfirmation("Xóa bản ghi", id, () => dispatch(deletePromotion(id))); }}>Xóa</button>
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
                {editing ? (
                    <form key={selectedId || "new"} onSubmit={save}>
                        <h5>{selected ? "Cập nhật" : "Thêm mới"}</h5>
                        <div className="row g-3">
                            <label className="col-md-6">Tên khuyến mãi<input name="name" type="text" className="form-control" defaultValue={selected?.name} required /></label>
                            <label className="col-md-6">Mã voucher<input name="code" type="text" className="form-control" defaultValue={selected?.code} required /></label>
                            <label className="col-md-6">Loại giảm giá<select name="kind" className="form-select" defaultValue={selected?.kind}> <option value="Percentage">Percentage</option><option value="Fixed Amount">Fixed Amount</option><option value="Free Shipping">Free Shipping</option> </select></label>
                            <label className="col-md-6">Mức giảm<input name="discount" type="number" min="0" className="form-control" defaultValue={selected?.discount} required /></label>
                            <label className="col-md-6">Đơn tối thiểu<input name="minimum" type="number" min="0" className="form-control" defaultValue={selected?.minimum} required /></label>
                            <label className="col-md-6">Đã dùng / Giới hạn<input name="usage" type="text" className="form-control" defaultValue={selected?.usage} required /></label>
                            <label className="col-md-6">Ngày bắt đầu<input name="start" type="date" className="form-control" defaultValue={selected?.start} required /></label>
                            <label className="col-md-6">Ngày kết thúc<input name="end" type="date" className="form-control" defaultValue={selected?.end} required /></label>
                            <label className="col-md-6">Trạng thái<select name="status" className="form-select" defaultValue={selected?.status}> <option value="Active">Active</option><option value="Scheduled">Scheduled</option><option value="Expired">Expired</option> </select></label>
                        </div>
                        <div className="d-flex justify-content-end gap-2 mt-4"><button className="btn btn-primary me-2" type="submit">Lưu</button>
                            <button className="btn btn-secondary" type="button" onClick={() => dialog.current?.close()}>Đóng</button></div>
                    </form>
                ) : (
                    <div>
                        <h5 className="mb-3">Chi tiết {selectedId}</h5>
                        <p><strong>Tên khuyến mãi: </strong>{selected?.name}</p>
                        <p><strong>Mã voucher: </strong>{selected?.code}</p>
                        <p><strong>Loại giảm giá: </strong>{selected?.kind}</p>
                        <p><strong>Mức giảm: </strong>{selected?.discount}</p>
                        <p><strong>Đơn tối thiểu: </strong>{selected?.minimum}</p>
                        <p><strong>Đã dùng / Giới hạn: </strong>{selected?.usage}</p>
                        <p><strong>Ngày bắt đầu: </strong>{selected?.start}</p>
                        <p><strong>Ngày kết thúc: </strong>{selected?.end}</p>
                        <p><strong>Trạng thái: </strong>{selected?.status}</p>
                        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Đóng</button>
                    </div>
                )}
            </dialog>
        </div>
    );
}
