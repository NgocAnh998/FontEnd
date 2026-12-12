
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";
import {
    selectOrders,
    selectCurrentUser
} from "../../store/selectors";

function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + " ₫";
}

function CheckoutSuccess() {
    const location = useLocation();

    const orders = useAppSelector(selectOrders);
    const currentUser = useAppSelector(selectCurrentUser);

    const orderId = (
        location.state as { orderId?: string } | null
    )?.orderId;

    const order = orders.find(
        item => item.id === orderId && item.userId === currentUser?.id
    );

    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    if (!order) {
        return (
            <div className="container py-5 text-center">
                <i className="bi bi-exclamation-circle display-1 text-warning"></i>
                <h4 className="mt-3">Không tìm thấy đơn hàng</h4>
                <Link to="/profile/orders" className="btn btn-primary mt-3">
                    Xem đơn hàng
                </Link>
            </div>
        );
    }

    const checkout = order.checkout;

    const deliveryAddress = [
        checkout?.address,
        checkout?.ward,
        checkout?.district,
        checkout?.province
    ].filter(Boolean).join(", ");

    const subtotal = order.subtotal ??
        order.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

    const paymentLabel =
        checkout?.paymentMethod === "bank_transfer"
            ? "Chuyển khoản ngân hàng"
            : "Thanh toán khi nhận hàng (COD)";

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-9">

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body text-center py-5 px-3">

                            <i className="bi bi-check-circle-fill text-success display-1"></i>

                            <h2 className="fw-bold mt-3">
                                Đặt hàng thành công!
                            </h2>

                            <p className="text-muted">
                                Cảm ơn bạn đã mua sắm tại Handmade Store.
                                Đơn hàng của bạn đã được ghi nhận.
                            </p>

                            <div className="bg-light rounded p-3 d-inline-block mt-2">
                                <div className="text-muted small">
                                    Mã đơn hàng
                                </div>
                                <h5 className="fw-bold text-primary mb-0">
                                    {order.id}
                                </h5>
                            </div>
                        </div>
                    </div>

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-4">
                                <i className="bi bi-geo-alt me-2 text-primary"></i>
                                Thông tin nhận hàng
                            </h5>

                            <div className="row g-3">
                                <div className="col-md-6">
                                    <div className="text-muted small">
                                        Người nhận
                                    </div>
                                    <div className="fw-semibold">
                                        {checkout?.recipientName || currentUser.fullName}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="text-muted small">
                                        Số điện thoại
                                    </div>
                                    <div className="fw-semibold">
                                        {checkout?.phone || currentUser.phone}
                                    </div>
                                </div>

                                <div className="col-12">
                                    <div className="text-muted small">
                                        Địa chỉ giao hàng
                                    </div>
                                    <div className="fw-semibold">
                                        {deliveryAddress || currentUser.address}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="text-muted small">
                                        Vận chuyển
                                    </div>
                                    <div className="fw-semibold">
                                        {checkout?.shippingMethod === "express"
                                            ? "Giao hàng nhanh"
                                            : "Giao hàng tiêu chuẩn"}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="text-muted small">
                                        Thanh toán
                                    </div>
                                    <div className="fw-semibold">
                                        {paymentLabel}
                                    </div>
                                </div>

                                {checkout?.note && (
                                    <div className="col-12">
                                        <div className="text-muted small">
                                            Ghi chú
                                        </div>
                                        <div>{checkout.note}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-4">
                                <i className="bi bi-bag-check me-2 text-primary"></i>
                                Chi tiết đơn hàng
                            </h5>

                            {order.items.map((item, index) => (
                                <div
                                    key={`${item.name}-${index}`}
                                    className="d-flex align-items-center gap-3 mb-3"
                                >
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="rounded object-fit-cover"
                                        style={{
                                            width: "70px",
                                            height: "70px"
                                        }}
                                    />

                                    <div className="flex-grow-1">
                                        <div className="fw-semibold">
                                            {item.name}
                                        </div>
                                        <div className="text-muted small">
                                            Số lượng: {item.quantity}
                                        </div>
                                    </div>

                                    <div className="fw-semibold">
                                        {formatPrice(item.price * item.quantity)}
                                    </div>
                                </div>
                            ))}

                            <hr />

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Tạm tính</span>
                                <span>{formatPrice(subtotal)}</span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Vận chuyển</span>
                                <span>
                                    {formatPrice(order.shippingFee ?? 0)}
                                </span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Giảm giá</span>
                                <span className="text-success">
                                    -{formatPrice(order.discount ?? 0)}
                                </span>
                            </div>

                            <hr />

                            <div className="d-flex justify-content-between align-items-center">
                                <strong className="fs-5">
                                    Tổng thanh toán
                                </strong>
                                <strong className="fs-4 text-danger">
                                    {formatPrice(order.total)}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap justify-content-center gap-3">
                        <Link
                            to="/profile/orders"
                            className="btn btn-primary px-4"
                        >
                            <i className="bi bi-receipt me-2"></i>
                            Xem đơn hàng của tôi
                        </Link>

                        <Link
                            to="/products"
                            className="btn btn-outline-secondary px-4"
                        >
                            Tiếp tục mua sắm
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default CheckoutSuccess;
