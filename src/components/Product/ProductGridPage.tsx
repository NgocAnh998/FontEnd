import type { ReactNode } from 'react';
import type { Product } from '../../types/product';
import Breadcrumbs from '../common/Breadcrumbs';
import EmptyState from '../common/EmptyState';
import ProductItem from './ProductItem';

interface BreadcrumbEntry {
    label: string;
    to?: string;
}

interface ProductGridPageProps {
    title: string;
    subtitle?: string;
    icon?: string;
    breadcrumbs: BreadcrumbEntry[];
    products: Product[];
    header?: ReactNode;
    emptyTitle?: string;
    emptyText?: string;
}

function ProductGridPage({
                             title,
                             subtitle,
                             icon,
                             breadcrumbs,
                             products,
                             header,
                             emptyTitle = 'Không tìm thấy sản phẩm',
                             emptyText = 'Hãy thử chọn danh mục hoặc từ khóa khác.'
                         }: ProductGridPageProps) {
    return (
        <div>
            <Breadcrumbs items={breadcrumbs} />

            <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
                <div>
                    <h2 className="section-title mb-1">
                        {icon && <i className={`bi ${icon} me-2`}></i>}
                        {title}
                    </h2>
                    {subtitle && <p className="section-subtitle mb-0">{subtitle}</p>}
                </div>

                <span className="badge badge-handmade rounded-pill px-3 py-2">
                    {products.length} sản phẩm
                </span>
            </div>

            {header && <div className="mb-4">{header}</div>}

            <div className="row g-4">
                {products.length > 0 ? (
                    products.map((product) => (
                        <ProductItem key={product.id} product={product} />
                    ))
                ) : (
                    <EmptyState
                        icon="bi-search"
                        title={emptyTitle}
                        text={emptyText}
                        actionTo="/products"
                        actionLabel="Xem tất cả sản phẩm"
                    />
                )}
            </div>
        </div>
    );
}

export default ProductGridPage;