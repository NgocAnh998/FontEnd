import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import ProductGridPage from './ProductGridPage';

function BestSellersPage() {
    const products = useAppSelector(selectProducts);

    const sorted = [...products].sort((a, b) => b.soldCount - a.soldCount);

    return (
        <ProductGridPage
            title="Bán chạy nhất"
            subtitle="Những sản phẩm được khách hàng mua nhiều nhất"
            icon="bi-fire"
            breadcrumbs={[
                { label: 'Trang chủ', to: '/' },
                { label: 'Bán chạy' }
            ]}
            products={sorted}
        />
    );
}

export default BestSellersPage;