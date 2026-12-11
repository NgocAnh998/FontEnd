import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useAppSelector } from '../../store/hooks';
import { selectProducts } from '../../store/selectors';
import ProductGridPage from './ProductGridPage';

function SearchResults() {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get('q') ?? '';

    const [keyword, setKeyword] = useState(query);

    useEffect(() => {
        setKeyword(query);
    }, [query]);

    const products = useAppSelector(selectProducts);

    const text = query.trim().toLowerCase();

    const results = text
        ? products.filter(
            (product) =>
                product.name.toLowerCase().includes(text) ||
                product.category.toLowerCase().includes(text)
        )
        : [];

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const value = keyword.trim();
        setSearchParams(value ? { q: value } : {});
    };

    const searchForm = (
        <form onSubmit={handleSubmit} role="search">
            <div className="input-group input-group-lg">
                <span className="input-group-text bg-white">
                    <i className="bi bi-search"></i>
                </span>

                <input
                    type="search"
                    className="form-control"
                    placeholder="Tìm theo tên sản phẩm hoặc danh mục..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    aria-label="Từ khóa tìm kiếm"
                />

                <button type="submit" className="btn btn-primary px-4">
                    Tìm kiếm
                </button>
            </div>
        </form>
    );

    return (
        <ProductGridPage
            title={query ? `Kết quả cho "${query}"` : 'Tìm kiếm sản phẩm'}
            subtitle={
                query
                    ? 'Danh sách sản phẩm khớp với từ khóa của bạn'
                    : 'Nhập từ khóa để bắt đầu tìm kiếm'
            }
            icon="bi-search"
            breadcrumbs={[
                { label: 'Trang chủ', to: '/' },
                { label: 'Tìm kiếm' }
            ]}
            products={results}
            header={searchForm}
            emptyTitle={query ? 'Không có kết quả phù hợp' : 'Chưa có từ khóa'}
            emptyText={
                query
                    ? 'Hãy thử từ khóa ngắn hơn hoặc khác đi.'
                    : 'Ví dụ: túi, gấu bông, móc khóa...'
            }
        />
    );
}

export default SearchResults;