import { Link } from 'react-router-dom';

import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import type { Product } from '../../types/product';
import ProductItem from './ProductItem';

interface RelatedProductsProps {
    current: Product;
    limit?: number;
}

function RelatedProducts({ current, limit = 4 }: RelatedProductsProps) {
    const products = useAppSelector(selectProducts);

    const sameCategory = products
        .filter((item) => item.category === current.category && item.id !== current.id)
        .sort((a, b) => b.soldCount - a.soldCount);

    const others = products
        .filter((item) => item.category !== current.category && item.id !== current.id)
        .sort((a, b) => b.rating - a.rating);

    const related = [...sameCategory, ...others].slice(0, limit);

    if (related.length === 0) {
        return null;
    }

    return (
        <section className="mt-5">
            <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                    <h3 className="section-title mb-1">Sản phẩm liên quan</h3>
                    <p className="section-subtitle mb-0">
                        Có thể bạn cũng sẽ thích những sản phẩm này
                    </p>
                </div>

                <Link
                    to={`/categories/${encodeURIComponent(current.category)}`}
                    className="text-decoration-none fw-semibold text-accent"
                >
                    Xem thêm <i className="bi bi-arrow-right"></i>
                </Link>
            </div>

            <div className="row g-4">
                {related.map((product) => (
                    <ProductItem key={product.id} product={product} />
                ))}
            </div>
        </section>
    );
}

export default RelatedProducts;