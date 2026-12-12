
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
    selectCartItems,
    selectCartTotal,
    selectCurrentUser
} from "../../store/selectors";
import {
    placeOrder,
    type CheckoutInfo,
    type PaymentMethod,
    type ShippingMethod
} from "../../store/slice/OrdersSlice";
import { showToast } from "../../store/slice/ToastSlice";
import Breadcrumbs from "../../components/common/Breadcrumbs";

function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + " ₫";
}

function Checkout() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const items = useAppSelector(selectCartItems);
    const subtotal = useAppSelector(selectCartTotal);
    const currentUser = useAppSelector(selectCurrentUser);

    const [recipientName, setRecipientName] = useState(currentUser?.fullName || "");
    const [phone, setPhone] = useState(currentUser?.phone || "");
    const [email, setEmail] = useState(currentUser?.email || "");

    const [province, setProvince] = useState("");
    const [district, setDistrict] = useState("");
    const [ward, setWard] = useState("");
    const [address, setAddress] = useState(currentUser?.address || "");

    const [note, setNote] = useState("");

    const [shippingMethod, setShippingMethod] =
        useState<ShippingMethod>("standard");

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("cod");

    const [voucherCode, setVoucherCode] = useState("");
    const [appliedVoucher, setAppliedVoucher] = useState("");
    const [discount, setDiscount] = useState(0);
    const [voucherMessage, setVoucherMessage] = useState("");

    const shippingFee = shippingMethod === "standard" ? 25000 : 40000;
    const total = Math.max(0, subtotal + shippingFee - discount);

    const handleApplyVoucher = () => {
        const code = voucherCode.trim().toUpperCase();

        if (code === "HANDMADE10") {
            const discountAmount = Math.min(
                Math.round(subtotal * 0.1),
                50000
            );

            setDiscount(discountAmount);
            setAppliedVoucher(code);
            setVoucherMessage("Áp dụng mã giảm giá thành công!");
            return;
        }

        setDiscount(0);
        setAppliedVoucher("");
        setVoucherMessage("Mã giảm giá không hợp lệ!");
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!currentUser) {
            dispatch(showToast("Vui lòng đăng nhập để đặt hàng!", "warning"));
            navigate("/login");
            return;
        }

        if (items.length === 0) {
            dispatch(showToast("Giỏ hàng đang trống!", "warning"));
            navigate("/cart");
            return;
        }

        const checkoutInfo: CheckoutInfo = {
            recipientName: recipientName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            province: province.trim(),
            district: district.trim(),
            ward: ward.trim(),
            address: address.trim(),
            note: note.trim(),
            shippingMethod,
            shippingFee,
            paymentMethod,
            voucherCode: appliedVoucher || undefined,
            discount
        };

        const createdOrder = dispatch(
            placeOrder(items, currentUser.id, checkoutInfo)
        );

        navigate("/checkout/success", {
            state: {
                orderId: createdOrder.payload.id
            }
        });
    };

    if (items.length === 0) {
        return (
            <div className="container py-5 text-center">
                <i className="bi bi-cart-x display-1 text-secondary"></i>
                <h4 className="mt-3">Giỏ hàng đang trống</h4>
                <p className="text-muted">
                    Vui lòng thêm sản phẩm trước khi thanh toán.
                </p>
                <Link to="/products" className="btn btn-primary">
                    Tiếp tục mua sắm
                </Link>
            </div>
        );
    }

    return (
        <div className="container py-3">
            <Breadcrumbs
                items={[
                    { label: "Trang chủ", to: "/" },
                    { label: "Giỏ hàng", to: "/cart" },
                    { label: "Thanh toán" }
                ]}
            />

            <div className="mb-4">
                <h2 className="fw-bold">
                    <i className="bi bi-credit-card me-2"></i>
                    Thanh toán
                </h2>
                <p className="text-muted">
                    Vui lòng kiểm tra thông tin trước khi đặt hàng.
                </p>
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    <form onSubmit={handleSubmit}>
                        <div className="card shadow-sm mb-4">
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">
                                    <i className="bi bi-geo-alt me-2 text-primary"></i>
                                    Thông tin nhận hàng
                                </h5>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Họ và tên người nhận
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={recipientName}
                                            onChange={(e) => setRecipientName(e.target.value)}
                                            placeholder="Nhập họ và tên"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Số điện thoại
                                        </label>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="Nhập số điện thoại"
                                            pattern="[0-9]{9,11}"
                                            title="Số điện thoại phải có từ 9 đến 11 chữ số"
                                            required
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label fw-semibold">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            className="form-control"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="example@gmail.com"
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">
                                            Tỉnh / Thành phố
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={province}
                                            onChange={(e) => setProvince(e.target.value)}
                                            placeholder="Tỉnh / Thành phố"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">
                                            Quận / Huyện
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={district}
                                            onChange={(e) => setDistrict(e.target.value)}
                                            placeholder="Quận / Huyện"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label fw-semibold">
                                            Phường / Xã
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={ward}
                                            onChange={(e) => setWard(e.target.value)}
                                            placeholder="Phường / Xã"
                                            required
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label fw-semibold">
                                            Địa chỉ cụ thể
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Số nhà, tên đường..."
                                            required
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label fw-semibold">
                                            Ghi chú đơn hàng
                                        </label>
                                        <textarea
                                            className="form-control"
                                            rows={3}
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                            placeholder="Ghi chú cho người bán..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card shadow-sm mb-4">
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">
                                    <i className="bi bi-truck me-2 text-primary"></i>
                                    Phương thức vận chuyển
                                </h5>

                                <div
                                    className={`border rounded p-3 mb-3 ${
                                        shippingMethod === "standard"
                                            ? "border-primary bg-primary bg-opacity-10"
                                            : ""
                                    }`}
                                >
                                    <div className="form-check d-flex justify-content-between align-items-center">
                                        <div>
                                            <input
                                                className="form-check-input"
                                                type="radio"
                                                name="shipping"
                                                id="standard"
                                                checked={shippingMethod === "standard"}
                                                onChange={() => setShippingMethod("standard")}
                                            />
                                            <label
                                                className="form-check-label ms-2"
                                                htmlFor="standard"
                                            >
                                                <strong>Giao hàng tiêu chuẩn</strong>
                                                <div className="small text-muted">
                                                    Dự kiến 3 - 5 ngày
                                                </div>
                                            </label>
                                        </div>
                                        <strong>{formatPrice(25000)}</strong>
                                    </div>
                                </div>

                                <div
                                    className={`border rounded p-3 ${
                                        shippingMethod === "express"
                                            ? "border-primary bg-primary bg-opacity-10"
                                            : ""
                                    }`}
                                >
                                    <div className="form-check d-flex justify-content-between align-items-center">
                                        <div>
                                            <input
                                                className="form-check-input"
                                                type="radio"
                                                name="shipping"
                                                id="express"
                                                checked={shippingMethod === "express"}
                                                onChange={() => setShippingMethod("express")}
                                            />
                                            <label
                                                className="form-check-label ms-2"
                                                htmlFor="express"
                                            >
                                                <strong>Giao hàng nhanh</strong>
                                                <div className="small text-muted">
                                                    Dự kiến 1 - 2 ngày
                                                </div>
                                            </label>
                                        </div>
                                        <strong>{formatPrice(40000)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card shadow-sm mb-4">
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">
                                    <i className="bi bi-wallet2 me-2 text-primary"></i>
                                    Phương thức thanh toán
                                </h5>

                                <div
                                    className={`border rounded p-3 mb-3 ${
                                        paymentMethod === "cod"
                                            ? "border-primary bg-primary bg-opacity-10"
                                            : ""
                                    }`}
                                >
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="payment"
                                            id="cod"
                                            checked={paymentMethod === "cod"}
                                            onChange={() => setPaymentMethod("cod")}
                                        />
                                        <label className="form-check-label" htmlFor="cod">
                                            <strong>
                                                <i className="bi bi-cash-stack me-2"></i>
                                                Thanh toán khi nhận hàng (COD)
                                            </strong>
                                            <div className="small text-muted ms-4">
                                                Thanh toán trực tiếp khi nhận được sản phẩm.
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <div
                                    className={`border rounded p-3 ${
                                        paymentMethod === "bank_transfer"
                                            ? "border-primary bg-primary bg-opacity-10"
                                            : ""
                                    }`}
                                >
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="payment"
                                            id="bank"
                                            checked={paymentMethod === "bank_transfer"}
                                            onChange={() => setPaymentMethod("bank_transfer")}
                                        />
                                        <label className="form-check-label" htmlFor="bank">
                                            <strong>
                                                <i className="bi bi-bank me-2"></i>
                                                Chuyển khoản ngân hàng
                                            </strong>
                                            <div className="small text-muted ms-4">
                                                Thông tin chuyển khoản sẽ được hướng dẫn sau khi đặt hàng.
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="d-flex justify-content-between gap-3 mb-4">
                            <Link to="/cart" className="btn btn-outline-secondary">
                                <i className="bi bi-arrow-left me-2"></i>
                                Quay lại giỏ hàng
                            </Link>

                            <button type="submit" className="btn btn-primary px-4">
                                Đặt hàng
                                <i className="bi bi-check-circle ms-2"></i>
                            </button>
                        </div>
                    </form>
                </div>

                <div className="col-lg-4">
                    <div className="card shadow-sm sticky-top" style={{ top: "20px" }}>
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-4">
                                <i className="bi bi-bag-check me-2"></i>
                                Đơn hàng của bạn
                            </h5>

                            <div className="mb-3">
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="d-flex align-items-center gap-3 mb-3"
                                    >
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="rounded object-fit-cover"
                                            style={{
                                                width: "65px",
                                                height: "65px"
                                            }}
                                        />

                                        <div className="flex-grow-1">
                                            <div className="fw-semibold small">
                                                {item.name}
                                            </div>
                                            <div className="text-muted small">
                                                Số lượng: {item.quantity}
                                            </div>
                                        </div>

                                        <strong className="small">
                                            {formatPrice(item.price * item.quantity)}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <hr />

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Mã giảm giá
                                </label>

                                <div className="input-group">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={voucherCode}
                                        onChange={(e) => {
                                            setVoucherCode(e.target.value);
                                            setDiscount(0);
                                            setAppliedVoucher("");
                                            setVoucherMessage("");
                                        }}
                                        placeholder="Nhập mã voucher"
                                    />

                                    <button
                                        type="button"
                                        className="btn btn-outline-primary"
                                        onClick={handleApplyVoucher}
                                    >
                                        Áp dụng
                                    </button>
                                </div>

                                {voucherMessage && (
                                    <div
                                        className={`small mt-2 ${
                                            appliedVoucher
                                                ? "text-success"
                                                : "text-danger"
                                        }`}
                                    >
                                        {voucherMessage}
                                    </div>
                                )}

                                <div className="small text-muted mt-2">
                                    Mã thử nghiệm: HANDMADE10
                                </div>
                            </div>

                            <hr />

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">
                                    Tạm tính
                                </span>
                                <span>{formatPrice(subtotal)}</span>
                            </div>

                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">
                                    Phí vận chuyển
                                </span>
                                <span>{formatPrice(shippingFee)}</span>
                            </div>

                            <div className="d-flex justify-content-between mb-3">
                                <span className="text-muted">
                                    Giảm giá
                                </span>
                                <span className="text-success">
                                    -{formatPrice(discount)}
                                </span>
                            </div>

                            <hr />

                            <div className="d-flex justify-content-between align-items-center">
                                <strong className="fs-5">
                                    Tổng thanh toán
                                </strong>
                                <strong className="fs-4 text-danger">
                                    {formatPrice(total)}
                                </strong>
                            </div>

                            <div className="alert alert-light border mt-4 mb-0 small">
                                <i className="bi bi-shield-check text-success me-2"></i>
                                Thông tin đơn hàng của bạn sẽ được lưu sau khi xác nhận đặt hàng.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
