import { useRef, useState, type FormEvent } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';

import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectActiveCategories, selectProductById, selectProducts } from '../../../store/selectors';
import { addProduct, deleteProduct, updateProduct } from '../../../store/slice/ProductListSlice';
import type { Product } from '../../../types/product';

DataTable.use(DT);

type ProductAction = | { mode: 'add' } | { mode: 'edit' | 'delete'; id: string };

function AdminProduct() {
    const dispatch = useAppDispatch();
    const products = useAppSelector(selectProducts);
    const categories = useAppSelector(selectActiveCategories);

    const dialogRef = useRef<HTMLDialogElement>(null);
    const [action, setAction] = useState<ProductAction | null>(null);
    const [formError, setFormError] = useState('');

    const selectedId = action && action.mode !== 'add' ? action.id : undefined;
    const selectedProduct = useAppSelector(selectProductById(selectedId));

    const availableCount = products.filter((product) => product.inStock).length;
    const soldCount = products.reduce((sum, product) => sum + product.soldCount, 0);

    const stats = [
        { label: 'Tổng sản phẩm', value: products.length, color: '' },
        { label: 'Còn hàng', value: availableCount, color: 'text-success' },
        { label: 'Hết hàng', value: products.length - availableCount, color: 'text-danger' },
        { label: 'Tổng đã bán', value: soldCount, color: 'text-primary' }
    ];

    function openDialog(nextAction: ProductAction) {
        setFormError('');
        setAction(nextAction);
        dialogRef.current?.showModal();
    }

    function closeDialog() {
        dialogRef.current?.close();
    }

    function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!action || action.mode === 'delete') return;
        if (action.mode === 'edit' && !selectedProduct) return;

        const form = new FormData(event.currentTarget);
        const name = String(form.get('name') ?? '').trim();
        const category = String(form.get('category') ?? '').trim();
        const image = String(form.get('image') ?? '').trim();
        const priceText = String(form.get('price') ?? '').trim();
        const originalPriceText = String(form.get('originalPrice') ?? '').trim();
        const price = Number(priceText);
        const originalPrice = originalPriceText ? Number(originalPriceText) : undefined;

        if (!name || !category || !image || !priceText || !Number.isFinite(price) || price < 0) {
            setFormError('Nhập tên, danh mục, ảnh và giá bán hợp lệ.');
            return;
        }

        if (originalPrice !== undefined && (!Number.isFinite(originalPrice) || originalPrice < price)) {
            setFormError('Giá gốc phải lớn hơn hoặc bằng giá bán.');
            return;
        }

        const product: Product = {
            id: selectedProduct?.id ?? crypto.randomUUID(),
            name,
            category,
            price,
            originalPrice,
            image,
            rating: selectedProduct?.rating ?? 0,
            soldCount: selectedProduct?.soldCount ?? 0,
            description: String(form.get('description') ?? '').trim(),
            materials: String(form.get('materials') ?? '').split(',').map((item) => item.trim()).filter(Boolean),
            inStock: form.get('inStock') === 'on'
        };

        if (action.mode === 'edit') {
            dispatch(updateProduct(product));
        } else {
            dispatch(addProduct(product));
        }

        closeDialog();
    }

    function handleDelete() {
        if (action?.mode !== 'delete' || !selectedProduct) return;

        dispatch(deleteProduct(selectedProduct.id));
        closeDialog();
    }

    const dialogTitle = action?.mode === 'add'
        ? 'Thêm sản phẩm'
        : action?.mode === 'edit' ? 'Sửa sản phẩm' : 'Xóa sản phẩm';

    return (
        <div className="container-fluid p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="fw-bold mb-0">Quản lý sản phẩm</h3>
                <button type="button" className="btn btn-primary" onClick={() => openDialog({ mode: 'add' })}>+ Thêm sản phẩm</button>
            </div>

            <div className="row g-3 mb-4">
                {stats.map((stat) => (
                    <div className="col-xl-3 col-md-6" key={stat.label}>
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <h6 className="text-muted">{stat.label}</h6>
                                <h3 className={stat.color}>{stat.value.toLocaleString('vi-VN')}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="table-responsive">
                <DataTable
                    data={products}
                    className="display"
                    columns={[
                        { data: 'id', render: DT.render.text() },
                        { data: 'name', render: DT.render.text() },
                        { data: 'category', render: DT.render.text() },
                        { data: 'price', render: DT.render.number('.', ',', 0, '', ' ₫') },
                        { data: 'soldCount' },
                        { data: 'rating' },
                        { data: 'inStock', render: (inStock: boolean) => inStock ? 'Còn hàng' : 'Hết hàng' },
                        { data: 'id', orderable: false, searchable: false }
                    ]}
                    slots={{
                        7: (id: string, type: string, _row: Product) => {
                            if (type !== 'display') return '';

                            return (
                                <>
                                    <button type="button" className="btn btn-warning btn-sm me-1" onClick={() => openDialog({ mode: 'edit', id })}>Sửa</button>
                                    <button type="button" className="btn btn-danger btn-sm" onClick={() => openDialog({ mode: 'delete', id })}>Xóa</button>
                                </>
                            );
                        }
                    }}
                    options={{
                        paging: true,
                        searching: true,
                        ordering: true,
                        layout: { topStart: { buttons: ['copy', 'csv', 'print'] } },
                        language: {
                            search: 'Tìm kiếm:',
                            lengthMenu: 'Hiển thị _MENU_ dòng',
                            info: 'Đang xem _START_ đến _END_ trong tổng _TOTAL_ mục',
                            emptyTable: 'Chưa có sản phẩm',
                            paginate: { next: 'Sau', previous: 'Trước' }
                        }
                    }}
                >
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Sản phẩm</th>
                        <th>Danh mục</th>
                        <th>Giá bán</th>
                        <th>Đã bán</th>
                        <th>Đánh giá</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                    </thead>
                </DataTable>
            </div>

            <dialog ref={dialogRef} className="border-0 rounded shadow p-0" style={{ width: 'min(640px, 92vw)' }} aria-labelledby="product-dialog-title" onClose={() => setAction(null)}>
                {action && (
                    <div className="p-4">
                        <h5 id="product-dialog-title" className="mb-3">{dialogTitle}</h5>

                        {action.mode !== 'add' && !selectedProduct ? (
                            <>
                                <p>Sản phẩm này không còn trong danh sách.</p>
                                <button type="button" className="btn btn-secondary" onClick={closeDialog}>Đóng</button>
                            </>
                        ) : action.mode === 'delete' ? (
                            <>
                                <p>Bạn có chắc muốn xóa <strong>{selectedProduct?.name}</strong>?</p>
                                <div className="d-flex justify-content-end gap-2">
                                    <button type="button" className="btn btn-secondary" onClick={closeDialog}>Hủy</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDelete}>Xác nhận xóa</button>
                                </div>
                            </>
                        ) : (
                            <form key={selectedId ?? 'new-product'} onSubmit={handleSave}>
                                <div className="row g-3">
                                    <label className="col-md-6">
                                        <span className="form-label">Tên sản phẩm</span>
                                        <input name="name" className="form-control" defaultValue={selectedProduct?.name} required />
                                    </label>
                                    <label className="col-md-6">
                                        <span className="form-label">Danh mục</span>
                                        <select
                                            name="category"
                                            className="form-select"
                                            defaultValue={selectedProduct?.category ?? ''}
                                            required
                                        >
                                            <option value="" disabled>Chọn danh mục</option>
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.name}>
                                                    {category.name}
                                                </option>
                                            ))}
                                            {selectedProduct &&
                                                !categories.some((category) => category.name === selectedProduct.category) && (
                                                    <option value={selectedProduct.category}>
                                                        {selectedProduct.category}
                                                    </option>
                                                )}
                                        </select>
                                    </label>
                                    <label className="col-md-6">
                                        <span className="form-label">Giá bán</span>
                                        <input name="price" type="number" min="0" className="form-control" defaultValue={selectedProduct?.price} required />
                                    </label>
                                    <label className="col-md-6">
                                        <span className="form-label">Giá gốc (tùy chọn)</span>
                                        <input name="originalPrice" type="number" min="0" className="form-control" defaultValue={selectedProduct?.originalPrice} />
                                    </label>
                                    <label className="col-12">
                                        <span className="form-label">Đường dẫn ảnh</span>
                                        <input name="image" className="form-control" defaultValue={selectedProduct?.image} required />
                                    </label>
                                    <label className="col-12">
                                        <span className="form-label">Chất liệu (cách nhau bằng dấu phẩy)</span>
                                        <input name="materials" className="form-control" defaultValue={selectedProduct?.materials.join(', ')} />
                                    </label>
                                    <label className="col-12">
                                        <span className="form-label">Mô tả</span>
                                        <textarea name="description" className="form-control" rows={3} defaultValue={selectedProduct?.description} />
                                    </label>
                                    <div className="col-12">
                                        <label className="form-check">
                                            <input name="inStock" type="checkbox" className="form-check-input" defaultChecked={selectedProduct?.inStock ?? true} />
                                            <span className="form-check-label">Còn hàng</span>
                                        </label>
                                    </div>
                                </div>

                                {formError && <p className="text-danger mt-3 mb-0" role="alert">{formError}</p>}

                                <div className="d-flex justify-content-end gap-2 mt-4">
                                    <button type="button" className="btn btn-secondary" onClick={closeDialog}>Hủy</button>
                                    <button type="submit" className="btn btn-primary">Lưu sản phẩm</button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </dialog>
        </div>
    );
}

export default AdminProduct;