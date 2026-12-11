import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import ProductGridPage from './ProductGridPage';

function SalePage() {
    const products = useAppSelector(selectProducts);

    const discounted = products
        .filter(
            (product) =>
                product.originalPrice !== undefined &&
                product.originalPrice > product.price
        )
        .sort((a, b) => {
            const discountA = 1 - a.price / (a.originalPrice ?? a.price);
            const discountB = 1 - b.price / (b.originalPrice ?? b.price);
            return discountB - discountA;
        });

    return (
        <ProductGridPage
            title="Khuyến mãi"
            subtitle="Những sản phẩm đang giảm giá, giảm nhiều nhất lên đầu"
            icon="bi-tag"
            breadcrumbs={[
                { label: 'Trang chủ', to: '/' },
                { label: 'Khuyến mãi' }
            ]}
            products={discounted}
            emptyTitle="Chưa có chương trình khuyến mãi"
            emptyText="Hãy quay lại sau để xem các ưu đãi mới nhé."
        />
    );
}

export default SalePage;