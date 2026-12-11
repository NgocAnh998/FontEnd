import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import type { Product } from '../../types/product';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectCurrentUser, selectReviews } from '../../store/selectors';
import { addReview } from '../../store/slice/ReviewSlice';
import { showToast } from '../../store/slice/ToastSlice';

function Stars({ value }: { value: number }) {
    return (
        <span className="text-warning">
            {[1, 2, 3, 4, 5].map((star) => (
                <i
                    key={star}
                    className={`bi me-1 ${star <= Math.round(value) ? 'bi-star-fill' : 'bi-star'}`}
                ></i>
            ))}
        </span>
    );
}

function ProductReviews({ product }: { product: Product }) {
    const dispatch = useAppDispatch();

    const reviews = useAppSelector(selectReviews);
    const currentUser = useAppSelector(selectCurrentUser);

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [error, setError] = useState('');

    const published = useMemo(
        () =>
            reviews
                .filter(
                    (review) =>
                        review.productId === product.id &&
                        review.status === 'Published'
                )
                .sort((a, b) => b.date.localeCompare(a.date)),
        [reviews, product.id]
    );

    const average = published.length
        ? published.reduce((sum, review) => sum + review.rating, 0) / published.length
        : 0;

    const distribution = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: published.filter((review) => review.rating === star).length
    }));

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!currentUser) return;

        if (rating === 0) {
            setError('Vui lòng chọn số sao.');
            return;
        }

        if (comment.trim().length < 10) {
            setError('Nội dung đánh giá cần ít nhất 10 ký tự.');
            return;
        }

        dispatch(
            addReview({
                productId: product.id,
                product: product.name,
                customer: currentUser.fullName,
                rating,
                comment: comment.trim()
            })
        );
        dispatch(showToast('Cảm ơn bạn! Đánh giá đang chờ được duyệt.'));

        setRating(0);
        setComment('');
        setError('');
    };

    return (
        <section className="mt-5">
            <h3 className="section-title mb-4">Đánh giá sản phẩm</h3>

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card shadow-sm h-100">
                        <div className="card-body">
                            <div className="text-center mb-3">
                                <div className="display-4 fw-bold text-primary-custom">
                                    {average ? average.toFixed(1) : '0.0'}
                                </div>
                                <Stars value={average} />
                                <div className="small text-muted-custom mt-1">
                                    {published.length} đánh giá
                                </div>
                            </div>

                            {distribution.map((row) => (
                                <div className="d-flex align-items-center gap-2 mb-2" key={row.star}>
                                    <span className="small" style={{ width: '32px' }}>
                                        {row.star} <i className="bi bi-star-fill text-warning"></i>
                                    </span>

                                    <div className="progress flex-grow-1" style={{ height: '8px' }}>
                                        <div
                                            className="progress-bar bg-warning"
                                            role="progressbar"
                                            style={{
                                                width: published.length
                                                    ? `${(row.count / published.length) * 100}%`
                                                    : '0%'
                                            }}
                                            aria-valuenow={row.count}
                                            aria-valuemin={0}
                                            aria-valuemax={published.length}
                                        ></div>
                                    </div>

                                    <span className="small text-muted-custom" style={{ width: '24px' }}>
                                        {row.count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="card shadow-sm mb-4">
                        {published.length === 0 ? (
                            <div className="card-body text-center py-5">
                                <i className="bi bi-chat-square-text empty-state-icon"></i>
                                <h5 className="mt-3">Chưa có đánh giá nào</h5>
                                <p className="text-muted-custom mb-0">
                                    Hãy là người đầu tiên đánh giá sản phẩm này.
                                </p>
                            </div>
                        ) : (
                            <ul className="list-group list-group-flush">
                                {published.map((review) => (
                                    <li className="list-group-item p-3" key={review.id}>
                                        <div className="d-flex gap-3">
                                            <div
                                                className="rounded-circle bg-secondary-subtle text-secondary d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                                style={{ width: '44px', height: '44px' }}
                                            >
                                                {review.customer.charAt(0).toUpperCase()}
                                            </div>

                                            <div>
                                                <div className="d-flex flex-wrap align-items-center gap-2">
                                                    <span className="fw-semibold">{review.customer}</span>
                                                    <Stars value={review.rating} />
                                                </div>

                                                <div className="small text-muted-custom mb-1">
                                                    {review.date.split('-').reverse().join('/')}
                                                </div>

                                                <p className="mb-0">{review.comment}</p>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="mb-3">Viết đánh giá</h5>

                            {currentUser ? (
                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold d-block">
                                            Đánh giá của bạn
                                        </label>

                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                className="btn btn-link p-0 me-1 fs-3 text-warning"
                                                onClick={() => setRating(star)}
                                                aria-label={`${star} sao`}
                                            >
                                                <i className={`bi ${star <= rating ? 'bi-star-fill' : 'bi-star'}`}></i>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Nội dung</label>
                                        <textarea
                                            className="form-control"
                                            rows={3}
                                            placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                        />
                                    </div>

                                    {error && (
                                        <div className="alert alert-danger py-2 d-flex align-items-center gap-2">
                                            <i className="bi bi-exclamation-circle"></i>
                                            {error}
                                        </div>
                                    )}

                                    <button type="submit" className="btn btn-primary">
                                        <i className="bi bi-send me-2"></i>
                                        Gửi đánh giá
                                    </button>
                                </form>
                            ) : (
                                <div className="alert alert-light border mb-0 d-flex flex-wrap align-items-center justify-content-between gap-2">
                                    <span>Bạn cần đăng nhập để viết đánh giá.</span>
                                    <Link to="/login" className="btn btn-primary btn-sm">
                                        Đăng nhập
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ProductReviews;