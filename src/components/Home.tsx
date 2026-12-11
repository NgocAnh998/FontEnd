import { useAppSelector } from '../store/hooks';
import { selectProducts } from '../store/selectors';
import HeroBanner from './home/HeroBanner';
import CategorySection from './home/CategorySection';
import ProductSection from './home/ProductSection';

function Home() {
    const products = useAppSelector(selectProducts);

    const featuredProducts = [...products]
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 4);

    const newProducts = [...products].reverse().slice(0, 4);

    return (
        <div className="home-page">
            <HeroBanner />

            <CategorySection />

            <ProductSection
                title="Sản phẩm nổi bật"
                subtitle="Những sản phẩm được mua nhiều nhất"
                products={featuredProducts}
                to="/best-sellers"
            />

            <ProductSection
                title="Sản phẩm mới"
                subtitle="Những sản phẩm mới nhất tại cửa hàng"
                products={newProducts}
                to="/new-arrivals"
            />
        </div>
    );
}

export default Home;