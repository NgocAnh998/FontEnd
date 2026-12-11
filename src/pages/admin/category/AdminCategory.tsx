import { useRef, useState, type FormEvent } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import { selectCategoriesWithCount } from '../../../store/selectors';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { addCategory, updateCategory, deleteCategory, type Category } from '../../../store/slice/CategorySlice';

DataTable.use(DT);

export default function AdminCategory() {
    const rows = useAppSelector(selectCategoriesWithCount);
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
        const item: Category = {
            id: selected?.id ?? crypto.randomUUID(),
            name: read('name'),
            description: read('description'),
            productCount: selected?.productCount ?? 0,
            created: selected?.created ?? new Intl.DateTimeFormat('sv-SE').format(new Date()),
            status: read('status'),
        };
        if (!item.name || rows.some(row => row.id !== item.id && row.name.toLowerCase() === item.name.toLowerCase())) { window.alert('Tên hoặc mã trống hay bị trùng.'); return; }
        dispatch(selected ? updateCategory(item) : addCategory(item));
        dialog.current?.close();
    }

    return (
        <div className="container-fluid p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h3 className="fw-bold mb-0">Quản lý danh mục</h3>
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
                            <h6 className="text-muted">Đã ẩn</h6>
                            <h3 className="text-warning mb-0">{rows.filter(item => item.status === 'Hidden').length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: "Mã", render: DT.render.text() },
                    { data: 'name', title: "Tên danh mục", render: DT.render.text() },
                    { data: 'description', title: "Mô tả", render: DT.render.text() },
                    { data: 'productCount', title: "Tổng sản phẩm", render: DT.render.text() },
                    { data: 'created', title: "Ngày tạo", render: DT.render.text() },
                    { data: 'status', title: "Trạng thái", render: DT.render.text() },
                    { data: 'id', title: 'Thao tác', className: 'no-export', searchable: false, orderable: false }
                ]} slots={{
                    6: (id: string, type: string, _item: Category) => type === 'display' ? (
                        <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-primary" onClick={() => open(id, false)}>Xem</button>
                            <button className="btn btn-sm btn-warning" onClick={() => open(id, true)}>Sửa</button>
                            <button className="btn btn-sm btn-danger" onClick={() => { askConfirmation("Xóa bản ghi", id, () => dispatch(deleteCategory(id))); }}>Xóa</button>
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
                            <label className="col-md-6">Tên danh mục<input name="name" type="text" className="form-control" defaultValue={selected?.name} required /></label>
                            <label className="col-md-6">Mô tả<input name="description" type="text" className="form-control" defaultValue={selected?.description} required /></label>
                            <label className="col-md-6">Trạng thái<select name="status" className="form-select" defaultValue={selected?.status}> <option value="Active">Active</option><option value="Hidden">Hidden</option> </select></label>
                        </div>
                        <div className="d-flex justify-content-end gap-2 mt-4"><button className="btn btn-primary me-2" type="submit">Lưu</button>
                            <button className="btn btn-secondary" type="button" onClick={() => dialog.current?.close()}>Đóng</button></div>
                    </form>
                ) : (
                    <div>
                        <h5 className="mb-3">Chi tiết {selectedId}</h5>
                        <p><strong>Tên danh mục: </strong>{selected?.name}</p>
                        <p><strong>Mô tả: </strong>{selected?.description}</p>
                        <p><strong>Tổng sản phẩm: </strong>{selected?.productCount}</p>
                        <p><strong>Ngày tạo: </strong>{selected?.created}</p>
                        <p><strong>Trạng thái: </strong>{selected?.status}</p>
                        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Đóng</button>
                    </div>
                )}
            </dialog>
        </div>
    );
}
