import { useParams } from 'react-router-dom';

import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import ProductGridPage from './ProductGridPage';

function CategoryPage() {
    const { name = '' } = useParams();
    const categoryName = decodeURIComponent(name);

    const products = useAppSelector(selectProducts);

    const filtered = products.filter(
        (product) => product.category === categoryName
    );

    return (
        <ProductGridPage
            title={categoryName}
            subtitle={`Các sản phẩm thuộc danh mục ${categoryName}`}
            icon="bi-grid"
            breadcrumbs={[
                { label: 'Trang chủ', to: '/' },
                { label: 'Sản phẩm', to: '/products' },
                { label: categoryName }
            ]}
            products={filtered}
            emptyTitle="Danh mục chưa có sản phẩm"
            emptyText="Danh mục này hiện chưa có sản phẩm nào."
        />
    );
}

export default CategoryPage;