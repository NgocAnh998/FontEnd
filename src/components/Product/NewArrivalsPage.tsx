import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import ProductGridPage from './ProductGridPage';

function NewArrivalsPage() {
    const products = useAppSelector(selectProducts);

    const newest = [...products].reverse();

    return (
        <ProductGridPage
            title="Hàng mới"
            subtitle="Những sản phẩm handmade vừa được thêm vào cửa hàng"
            icon="bi-stars"
            breadcrumbs={[
                { label: 'Trang chủ', to: '/' },
                { label: 'Hàng mới' }
            ]}
            products={newest}
        />
    );
}

export default NewArrivalsPage;