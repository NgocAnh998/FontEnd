import { Link, useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
    selectCartItems,
    selectCartTotal,
    selectCurrentUser
} from "../../store/selectors";
import {
    clearCart,
    decreaseQuantity,
    increaseQuantity,
    removeFromCart
} from "../../store/slice/CartSlice";
import { placeOrder } from "../../store/slice/OrdersSlice";
import { showToast } from "../../store/slice/ToastSlice";
import Breadcrumbs from "../common/Breadcrumbs";
import EmptyState from "../common/EmptyState";

function Cart() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const items = useAppSelector(selectCartItems);
    const total = useAppSelector(selectCartTotal);
    const currentUser = useAppSelector(selectCurrentUser);

    const handleCheckout = () => {
        // Kiểm tra đăng nhập
        if (!currentUser) {
            dispatch(showToast("Vui lòng đăng nhập để đặt hàng!", "warning"));
            navigate("/login");
            return;
        }

        // Kiểm tra giỏ hàng
        if (items.length === 0) {
            dispatch(showToast("Giỏ hàng đang trống!", "warning"));
            return;
        }

        // Tạo đơn hàng thuộc tài khoản hiện tại
        dispatch(placeOrder(items, currentUser.id));

        dispatch(showToast("Đặt hàng thành công!"));

        // Chuyển đến trang đơn hàng
        navigate("/profile/orders");
    };

    const handleClear = () => {
        dispatch(clearCart());
        dispatch(showToast("Đã xóa toàn bộ giỏ hàng", "warning"));
    };

    if (items.length === 0) {
        return (
            <div className="row">
                <EmptyState
                    icon="bi-cart-x"
                    title="Giỏ hàng đang trống"
                    text="Hãy chọn vài sản phẩm handmade mà bạn thích nhé!"
                    actionTo="/products"
                    actionLabel="Tiếp tục mua sắm"
                />
            </div>
        );
    }

    return (
        <div>
            <Breadcrumbs
                items={[
                    { label: "Trang chủ", to: "/" },
                    { label: "Giỏ hàng" }
                ]}
            />

            <h2 className="section-title mb-4">
                <i className="bi bi-cart3 me-2"></i>
                Giỏ hàng của bạn
            </h2>

            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card shadow-sm">
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead className="table-light">
                                <tr>
                                    <th>Sản phẩm</th>
                                    <th className="text-center">Số lượng</th>
                                    <th className="text-end">Thành tiền</th>
                                    <th></th>
                                </tr>
                                </thead>

                                <tbody>
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="rounded object-fit-cover"
                                                    style={{ width: "64px", height: "64px" }}
                                                />

                                                <div>
                                                    <Link
                                                        to={`/products/${item.id}`}
                                                        className="fw-semibold text-decoration-none"
                                                    >
                                                        {item.name}
                                                    </Link>

                                                    <div className="small text-muted-custom">
                                                        {item.price.toLocaleString("vi-VN")}đ
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div
                                                className="input-group input-group-sm mx-auto"
                                                style={{ width: "120px" }}
                                            >
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => dispatch(decreaseQuantity(item.id))}
                                                    disabled={item.quantity <= 1}
                                                    aria-label="Giảm số lượng"
                                                >
                                                    <i className="bi bi-dash"></i>
                                                </button>

                                                <span className="form-control text-center">
                                                        {item.quantity}
                                                    </span>

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => dispatch(increaseQuantity(item.id))}
                                                    aria-label="Tăng số lượng"
                                                >
                                                    <i className="bi bi-plus"></i>
                                                </button>
                                            </div>
                                        </td>

                                        <td className="text-end fw-semibold text-danger">
                                            {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                                        </td>

                                        <td className="text-end">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => dispatch(removeFromCart(item.id))}
                                                aria-label="Xóa sản phẩm"
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="d-flex justify-content-between mt-3">
                        <Link to="/products" className="btn btn-outline-secondary">
                            <i className="bi bi-arrow-left me-2"></i>
                            Tiếp tục mua sắm
                        </Link>

                        <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={handleClear}
                        >
                            <i className="bi bi-trash3 me-2"></i>
                            Xóa giỏ hàng
                        </button>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="mb-3">Tóm tắt đơn hàng</h5>

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted-custom">Số sản phẩm</span>
                                <span>{items.length}</span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted-custom">Phí vận chuyển</span>
                                <span className="text-success">Miễn phí</span>
                            </div>

                            <hr />

                            <div className="d-flex justify-content-between align-items-baseline mb-4">
                                <span className="fw-semibold">Tổng cộng</span>
                                <span className="fs-4 fw-bold text-danger">
                                    {total.toLocaleString("vi-VN")}đ
                                </span>
                            </div>

                            <button
                                type="button"
                                className="btn btn-primary w-100 py-2 fw-semibold"
                                onClick={handleCheckout}
                            >
                                <i className="bi bi-bag-check me-2"></i>
                                Đặt hàng
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Cart;