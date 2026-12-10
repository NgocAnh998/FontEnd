import { useRef, useState, type FormEvent } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import { addInventory, updateInventory, deleteInventory, type Inventory } from '../../../store/slice/InventorySlice';

DataTable.use(DT);

export default function AdminInventory() {
    const rows = useAppSelector(state => state.inventory);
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
        const item: Inventory = {
            id: selected?.id ?? crypto.randomUUID(),
            product: read('product'),
            sku: read('sku'),
            category: read('category'),
            quantity: Number(read('quantity')),
            minimum: Number(read('minimum')),
            location: read('location'),
            status: selected?.status ?? '',
        };
        item.status = item.quantity === 0 ? 'Out of Stock' : item.quantity <= item.minimum ? 'Low Stock' : 'In Stock';
        if (!item.sku || rows.some(row => row.id !== item.id && row.sku.toLowerCase() === item.sku.toLowerCase())) { window.alert('Tên hoặc mã trống hay bị trùng.'); return; }
        dispatch(selected ? updateInventory(item) : addInventory(item));
        dialog.current?.close();
    }

    return (
        <div className="container-fluid p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h3 className="fw-bold mb-0">Quản lý tồn kho</h3>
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
                            <h6 className="text-muted">Còn hàng</h6>
                            <h3 className="text-success mb-0">{rows.filter(item => item.status === 'In Stock').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Sắp hết</h6>
                            <h3 className="text-warning mb-0">{rows.filter(item => item.status === 'Low Stock').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 col-xl-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <h6 className="text-muted">Hết hàng</h6>
                            <h3 className="text-danger mb-0">{rows.filter(item => item.status === 'Out of Stock').length}</h3>
                        </div>
                    </div>
                </div>
            </div>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: "Mã", render: DT.render.text() },
                    { data: 'product', title: "Sản phẩm", render: DT.render.text() },
                    { data: 'sku', title: "SKU", render: DT.render.text() },
                    { data: 'category', title: "Danh mục", render: DT.render.text() },
                    { data: 'quantity', title: "Tồn kho", render: DT.render.text() },
                    { data: 'minimum', title: "Tồn tối thiểu", render: DT.render.text() },
                    { data: 'location', title: "Vị trí", render: DT.render.text() },
                    { data: 'status', title: "Trạng thái", render: DT.render.text() },
                    { data: 'id', title: 'Thao tác', className: 'no-export', searchable: false, orderable: false }
                ]} slots={{
                    8: (id: string, type: string, _item: Inventory) => type === 'display' ? (
                        <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-primary" onClick={() => open(id, false)}>Xem</button>
                            <button className="btn btn-sm btn-warning" onClick={() => open(id, true)}>Sửa</button>
                            <button className="btn btn-sm btn-danger" onClick={() => { askConfirmation("Xóa bản ghi", id, () => dispatch(deleteInventory(id))); }}>Xóa</button>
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
                            <label className="col-md-6">Sản phẩm<input name="product" type="text" className="form-control" defaultValue={selected?.product} required /></label>
                            <label className="col-md-6">SKU<input name="sku" type="text" className="form-control" defaultValue={selected?.sku} required /></label>
                            <label className="col-md-6">Danh mục<input name="category" type="text" className="form-control" defaultValue={selected?.category} required /></label>
                            <label className="col-md-6">Tồn kho<input name="quantity" type="number" min="0" className="form-control" defaultValue={selected?.quantity} required /></label>
                            <label className="col-md-6">Tồn tối thiểu<input name="minimum" type="number" min="0" className="form-control" defaultValue={selected?.minimum} required /></label>
                            <label className="col-md-6">Vị trí<input name="location" type="text" className="form-control" defaultValue={selected?.location} required /></label>
                        </div>
                        <div className="d-flex justify-content-end gap-2 mt-4"><button className="btn btn-primary me-2" type="submit">Lưu</button>
                            <button className="btn btn-secondary" type="button" onClick={() => dialog.current?.close()}>Đóng</button></div>
                    </form>
                ) : (
                    <div>
                        <h5 className="mb-3">Chi tiết {selectedId}</h5>
                        <p><strong>Sản phẩm: </strong>{selected?.product}</p>
                        <p><strong>SKU: </strong>{selected?.sku}</p>
                        <p><strong>Danh mục: </strong>{selected?.category}</p>
                        <p><strong>Tồn kho: </strong>{selected?.quantity}</p>
                        <p><strong>Tồn tối thiểu: </strong>{selected?.minimum}</p>
                        <p><strong>Vị trí: </strong>{selected?.location}</p>
                        <p><strong>Trạng thái: </strong>{selected?.status}</p>
                        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Đóng</button>
                    </div>
                )}
            </dialog>
        </div>
    );
}
