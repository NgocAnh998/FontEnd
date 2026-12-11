
import { useState } from "react";
import "./Orders.css";
import ProfileMenu from "../../components/Profile/ProfileMenu.tsx";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectMyOrders } from "../../store/selectors";
import { cancelOrder } from "../../store/slice/OrdersSlice";



const statusInfo = {
    pending: {
        label: "Chờ xác nhận",
        className: "order-status-pending",
    },
    processing: {
        label: "Đang xử lý",
        className: "order-status-processing",
    },
    shipping: {
        label: "Đang giao hàng",
        className: "order-status-shipping",
    },
    completed: {
        label: "Đã giao hàng",
        className: "order-status-completed",
    },
    cancelled: {
        label: "Đã hủy",
        className: "order-status-cancelled",
    },
};

const filters = [
    { label: "Tất cả", value: "all" },
    { label: "Chờ xác nhận", value: "pending" },
    { label: "Đang xử lý", value: "processing" },
    { label: "Đang giao", value: "shipping" },
    { label: "Đã giao", value: "completed" },
    { label: "Đã hủy", value: "cancelled" },
];

function formatPrice(price: number) {    return price.toLocaleString("vi-VN") + " ₫";
}

function Orders() {
    const dispatch = useAppDispatch();

    // Lấy đơn hàng từ Redux Store
    const orders = useAppSelector(selectMyOrders);

    // State quản lý giao diện
    const [activeFilter, setActiveFilter] = useState("all");
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [keyword, setKeyword] = useState("");
    const [sortBy, setSortBy] = useState("default");

    const searchText = keyword.trim().toLowerCase();

    // Luôn lấy thông tin mới nhất của đơn hàng
    const selectedOrder = orders.find(
        (order) => order.id === selectedOrderId
    );


    const filteredOrders = orders.filter((order) => {
        const matchStatus = activeFilter === "all" || order.status === activeFilter;
        const matchCode = order.id.toLowerCase().includes(searchText);
        const matchItem = order.items.some((item) => item.name.toLowerCase().includes(searchText));

        return matchStatus && (matchCode || matchItem);
    });

    if (sortBy === "total-asc") {
        filteredOrders.sort((a, b) => a.total - b.total);
    } else if (sortBy === "total-desc") {
        filteredOrders.sort((a, b) => b.total - a.total);
    }

    const resetOrderFilters = () => {
        setKeyword("");
        setActiveFilter("all");
        setSortBy("default");
    };

    const handleCancelOrder = (orderId: string) => {
        const order = orders.find(
            (item) => item.id === orderId
        );

        // Kiểm tra điều kiện hủy đơn
        if (!order || order.status !== "pending") {
            alert("Đơn hàng này không thể hủy!");
            return;
        }

        const confirmCancel = window.confirm(
            "Bạn có chắc chắn muốn hủy đơn hàng này?"
        );

        if (!confirmCancel) return;

        // Cập nhật trạng thái trong Redux
        dispatch(cancelOrder(orderId));

        // Đóng modal chi tiết
        setSelectedOrderId(null);
    };
    return (
        <div className="row g-4">
            <div className="col-12 col-md-4 col-lg-3">
                <ProfileMenu />
            </div>
            <div className="col-12 col-md-8 col-lg-9">
                <div className="orders-page container py-4">
                    <div className="orders-header mb-4">
                        <h2 className="fw-bold">Đơn hàng của tôi</h2>
                        <p className="text-muted mb-0">
                            Theo dõi và quản lý các đơn hàng của bạn.
                        </p>
                    </div>

                    {/* Bộ lọc trạng thái */}
                    <div className="orders-filter mb-4">
                        {filters.map((filter) => (
                            <button
                                key={filter.value}
                                className={`orders-filter-btn ${
                                    activeFilter === filter.value ? "active" : ""
                                }`}
                                onClick={() => setActiveFilter(filter.value)}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                    <div className="mb-3">
                        <label htmlFor="order-search" className="form-label fw-semibold">Tìm trong đơn hàng</label>
                        <input id="order-search" type="search" className="form-control" placeholder="Nhập mã đơn hoặc tên sản phẩm" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
                        <small className="text-muted" role="status">Tìm thấy {filteredOrders.length} đơn hàng</small>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                        <label htmlFor="order-sort" className="fw-semibold">Sắp xếp</label>
                        <select id="order-sort" className="form-select w-auto" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                            <option value="default">Thứ tự ban đầu</option>
                            <option value="total-asc">Tổng tiền tăng dần</option>
                            <option value="total-desc">Tổng tiền giảm dần</option>
                        </select>
                        <button type="button" className="btn btn-outline-secondary" onClick={resetOrderFilters} disabled={!keyword && activeFilter === "all" && sortBy === "default"}>Đặt lại bộ lọc</button>
                    </div>

                    {/* Danh sách đơn hàng */}
                    <div className="orders-list">
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map((order) => {
                                const status = statusInfo[order.status];

                                return (
                                    <div className="order-card mb-3" key={order.id}>
                                        <div className="order-card-header">
                                            <div>
                                                <span className="text-muted small">Mã đơn hàng</span>
                                                <h6 className="fw-bold mb-1">{order.id}</h6>
                                                <span className="text-muted small">Ngày đặt: {order.date} </span>
                                            </div>

                                            <span className={`order-status ${status.className}`}> {status.label} </span>
                                        </div>

                                        <div className="order-card-body">
                                            {order.items.map((item, index) => (
                                                <div className="order-product" key={index}>
                                                    <img  src={item.image} alt={item.name} className="order-product-image" />

                                                    <div className="order-product-info">
                                                        <h6>{item.name}</h6>
                                                        <p className="text-muted mb-1"> Số lượng: {item.quantity} </p>
                                                        <span>{formatPrice(item.price)}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="order-card-footer">
                                            <div>
                                                <span className="text-muted">Tổng tiền: </span>
                                                <span className="order-total"> {formatPrice(order.total)} </span>
                                            </div>

                                            <div className="order-actions">
                                                <button className="btn btn-outline-secondary btn-sm" onClick={() => setSelectedOrderId(order.id)} > Xem chi tiết </button>

                                                {order.status === "pending" && ( <button className="btn btn-outline-danger btn-sm" onClick={() => handleCancelOrder(order.id)} > Hủy đơn </button>)}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="orders-empty text-center py-5">
                                <div className="orders-empty-icon">🛍️</div>
                                <h5>Không có đơn hàng nào</h5>
                                <p className="text-muted"> Bạn chưa có đơn hàng thuộc trạng thái này. </p>
                            </div>
                        )}
                    </div>

                    {/* Modal chi tiết đơn hàng */}
                    {selectedOrder && (
                        <div className="order-modal-overlay" onClick={() => setSelectedOrderId(null)} >
                            <div className="order-modal" onClick={(e) => e.stopPropagation()} >
                                <div className="order-modal-header">
                                    <h5 className="fw-bold mb-0">Chi tiết đơn hàng</h5>

                                    <button className="order-modal-close" onClick={() => setSelectedOrderId(null)} >
                                        ×
                                    </button>
                                </div>

                                <div className="order-modal-body">
                                    <div className="mb-3">
                                        <p className="mb-1">
                                            <strong>Mã đơn:</strong> {selectedOrder.id}
                                        </p>

                                        <p className="mb-1">
                                            <strong>Ngày đặt:</strong> {selectedOrder.date}
                                        </p>

                                        <p className="mb-0">
                                            <strong>Trạng thái:</strong>{" "}
                                            <span className={`order-status ${ statusInfo[selectedOrder.status].className }`} > {statusInfo[selectedOrder.status].label} </span>
                                        </p>
                                    </div>

                                    <hr />

                                    <h6 className="fw-bold mb-3">Sản phẩm</h6>

                                    {selectedOrder.items.map((item, index) => (
                                        <div className="order-detail-product" key={index}>
                                            <img src={item.image} alt={item.name} />

                                            <div className="flex-grow-1">
                                                <p className="mb-1 fw-semibold">{item.name}</p>
                                                <small className="text-muted">
                                                    x{item.quantity}
                                                </small>
                                            </div>

                                            <span>{formatPrice(item.price * item.quantity)}</span>
                                        </div>
                                    ))}

                                    <hr />

                                    <div className="d-flex justify-content-between">
                                        <span className="fw-bold">Tổng thanh toán</span>
                                        <span className="order-total"> {formatPrice(selectedOrder.total)}  </span>
                                    </div>
                                </div>

                                <div className="order-modal-footer"> {selectedOrder.status === "pending" && (  <button className="btn btn-outline-danger" onClick={() => handleCancelOrder(selectedOrder.id)} > Hủy đơn hàng </button>)}

                                    <button className="btn btn-secondary" onClick={() => setSelectedOrderId(null)} > Đóng </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>


            );
}

export default Orders;
