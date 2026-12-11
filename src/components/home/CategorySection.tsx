import { Link } from 'react-router-dom';

import { useAppSelector } from '../../store/hooks';
import { selectActiveCategoriesWithCount } from '../../store/selectors';
import SectionHeading from './SectionHeading';

const categoryIcons: Record<string, string> = {
    'Phụ kiện': 'bi-handbag',
    'Đồ chơi': 'bi-emoji-smile',
    'Đồ gốm': 'bi-cup-hot',
    'Trang sức': 'bi-gem',
    'Trang trí': 'bi-flower1'
};

const defaultIcon = 'bi-tag';

function CategorySection() {
    const categories = useAppSelector(selectActiveCategoriesWithCount);

    if (categories.length === 0) {
        return null;
    }

    return (
        <section className="home-section">
            <SectionHeading
                title="Danh mục sản phẩm"
                subtitle="Khám phá các danh mục của chúng tôi"
            />

            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3">
                {categories.map((category) => (
                    <div className="col" key={category.id}>
                        <Link
                            to={`/categories/${encodeURIComponent(category.name)}`}
                            className="card category-item h-100 text-decoration-none"
                        >
                            <div className="category-icon">
                                <i className={`bi ${categoryIcons[category.name] ?? defaultIcon}`}></i>
                            </div>

                            <h6 className="mb-1 fw-semibold">{category.name}</h6>
                            <small className="text-muted-custom">
                                {category.productCount} sản phẩm
                            </small>
                        </Link>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default CategorySection;