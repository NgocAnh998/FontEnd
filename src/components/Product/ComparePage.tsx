import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { Product } from '../../types/product';
import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import Breadcrumbs from '../common/Breadcrumbs';

const MAX_COMPARE = 3;

function ComparePage() {
    const products = useAppSelector(selectProducts);
    const [searchParams, setSearchParams] = useSearchParams();

    const selectedIds = (searchParams.get('ids') ?? '')
        .split(',')
        .filter(Boolean);

    const selected = selectedIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is Product => Boolean(product));

    const toggleProduct = (id: string) => {
        let next: string[];

        if (selectedIds.includes(id)) {
            next = selectedIds.filter((item) => item !== id);
        } else if (selectedIds.length < MAX_COMPARE) {
            next = [...selectedIds, id];
        } else {
            return;
        }

        setSearchParams(next.length ? { ids: next.join(',') } : {});
    };

    const rows: { label: string; render: (p: Product) => ReactNode }[] = [
        {
            label: 'Ảnh',
            render: (p) => (
                <img
                    src={p.image}
                    alt={p.name}
                    className="rounded object-fit-cover"
                    style={{ width: '120px', height: '120px' }}
                />
            )
        },
        { label: 'Danh mục', render: (p) => p.category },
        {
            label: 'Giá',
            render: (p) => (
                <span className="fw-bold text-danger">
                    {p.price.toLocaleString('vi-VN')}đ
                </span>
            )
        },
        {
            label: 'Giá gốc',
            render: (p) =>
                p.originalPrice ? (
                    <del className="text-muted-custom">
                        {p.originalPrice.toLocaleString('vi-VN')}đ
                    </del>
                ) : (
                    '—'
                )
        },
        {
            label: 'Đánh giá',
            render: (p) => (
                <>
                    <i className="bi bi-star-fill text-warning me-1"></i>
                    {p.rating}
                </>
            )
        },
        { label: 'Đã bán', render: (p) => p.soldCount },
        {
            label: 'Tình trạng',
            render: (p) =>
                p.inStock ? (
                    <span className="text-success">Còn hàng</span>
                ) : (
                    <span className="text-danger">Hết hàng</span>
                )
        },
        {
            label: 'Chất liệu',
            render: (p) => (
                <div className="d-flex flex-wrap gap-1 justify-content-center">
                    {p.materials.map((material) => (
                        <span key={material} className="badge badge-handmade">
                            {material}
                        </span>
                    ))}
                </div>
            )
        }
    ];

    return (
        <div>
            <Breadcrumbs
                items={[
                    { label: 'Trang chủ', to: '/' },
                    { label: 'So sánh sản phẩm' }
                ]}
            />

            <h2 className="section-title mb-1">
                <i className="bi bi-columns-gap me-2"></i>
                So sánh sản phẩm
            </h2>
            <p className="section-subtitle mb-4">
                Chọn tối đa {MAX_COMPARE} sản phẩm để so sánh
            </p>

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0">
                                Danh sách sản phẩm
                                <span className="badge text-bg-secondary ms-2">
                                    {selectedIds.length}/{MAX_COMPARE}
                                </span>
                            </h5>
                        </div>

                        <div
                            className="list-group list-group-flush"
                            style={{ maxHeight: '600px', overflowY: 'auto' }}
                        >
                            {products.map((product) => {
                                const checked = selectedIds.includes(product.id);
                                const disabled =
                                    !checked && selectedIds.length >= MAX_COMPARE;

                                return (
                                    <label
                                        key={product.id}
                                        className={`list-group-item d-flex align-items-center gap-3 ${
                                            disabled ? 'text-muted' : ''
                                        }`}
                                        style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
                                    >
                                        <input
                                            type="checkbox"
                                            className="form-check-input mt-0"
                                            checked={checked}
                                            disabled={disabled}
                                            onChange={() => toggleProduct(product.id)}
                                        />
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="rounded object-fit-cover"
                                            style={{ width: '44px', height: '44px' }}
                                        />
                                        <span className="small fw-semibold">{product.name}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    {selected.length === 0 ? (
                        <div className="alert alert-light border text-center py-5 mb-0">
                            <i className="bi bi-columns-gap fs-1 text-muted d-block mb-3"></i>
                            <h5>Chưa chọn sản phẩm nào</h5>
                            <p className="text-muted mb-0">
                                Tick vào danh sách bên trái để bắt đầu so sánh.
                            </p>
                        </div>
                    ) : (
                        <div className="card shadow-sm">
                            <div className="table-responsive">
                                <table className="table table-bordered align-middle mb-0">
                                    <thead className="table-light">
                                    <tr>
                                        <th style={{ width: '140px' }}>Thông tin</th>
                                        {selected.map((product) => (
                                            <th key={product.id} className="text-center">
                                                <div className="d-flex flex-column align-items-center gap-2">
                                                    <span className="fw-semibold">{product.name}</span>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => toggleProduct(product.id)}
                                                    >
                                                        <i className="bi bi-x-lg me-1"></i>
                                                        Bỏ chọn
                                                    </button>
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {rows.map((row) => (
                                        <tr key={row.label}>
                                            <th className="table-light">{row.label}</th>
                                            {selected.map((product) => (
                                                <td key={product.id} className="text-center">
                                                    {row.render(product)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ComparePage;