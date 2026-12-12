import { useEffect, useState } from "react";
import "./Vouchers.css";
import ProfileMenu from "../../components/Profile/ProfileMenu.tsx";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { addVoucher as addVoucherToStore } from "../../store/slice/VouchersSlice";

const formatPrice = (price: number) =>
    price.toLocaleString("vi-VN") + "đ";

function getDayNumber(date: Date) {
    return (
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        ) / 86400000
    );
}

function getDaysLeft(expiry: string, today: number) {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(expiry);

    if (!match) {
        return null;
    }

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return getDayNumber(date) - today;
}

function isExpiringSoon(
    status: string,
    daysLeft: number | null
) {
    return (
        status === "available" &&
        daysLeft !== null &&
        daysLeft >= 0 &&
        daysLeft <= 7
    );
}

function Vouchers() {
    const dispatch = useAppDispatch();

    const vouchers = useAppSelector((state) => state.vouchers);

    const [activeFilter, setActiveFilter] = useState("all");
    const [voucherCode, setVoucherCode] = useState("");
    const [message, setMessage] = useState("");

    const [today, setToday] = useState(() =>
        getDayNumber(new Date())
    );

    const [nearestFirst, setNearestFirst] = useState(false);

    useEffect(() => {
        const updateToday = () => {
            setToday(getDayNumber(new Date()));
        };

        const timer = window.setInterval(updateToday, 60000);

        window.addEventListener("focus", updateToday);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", updateToday);
        };
    }, []);

    const currentVouchers = vouchers.map((voucher) => {
        const daysLeft = getDaysLeft(voucher.expiry, today);

        const hasExpired =
            voucher.status === "available" &&
            daysLeft !== null &&
            daysLeft < 0;

        return {
            ...voucher,
            daysLeft,
            status: hasExpired ? "expired" : voucher.status
        };
    });

    const filteredVouchers = currentVouchers.filter((voucher) => {
        return (
            activeFilter === "all" ||
            voucher.status === activeFilter
        );
    });

    if (nearestFirst) {
        const priority = (
            voucher: (typeof currentVouchers)[number]
        ) => {
            if (
                voucher.status !== "available" ||
                voucher.daysLeft === null
            ) {
                return Number.MAX_SAFE_INTEGER;
            }

            return voucher.daysLeft;
        };

        filteredVouchers.sort(
            (a, b) => priority(a) - priority(b)
        );
    }

    const copyVoucher = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);

            setMessage(`Đã sao chép mã ${code}`);

            setTimeout(() => setMessage(""), 2000);
        } catch {
            setMessage("Không thể sao chép mã voucher");
        }
    };

    const addVoucher = () => {
        const code = voucherCode.trim().toUpperCase();

        if (!code) {
            setMessage("Vui lòng nhập mã voucher");
            return;
        }

        const existed = vouchers.some(
            (voucher) => voucher.code === code
        );

        if (existed) {
            setMessage("Voucher này đã tồn tại");
            return;
        }

        dispatch(
            addVoucherToStore({
                id: Date.now(),
                code,
                title: "Voucher của bạn",
                description: "Voucher được thêm vào",
                discount: "Ưu đãi",
                minOrder: 0,
                maxDiscount: 0,
                expiry: "Chưa xác định",
                status: "available",
                type: "money"
            })
        );

        setVoucherCode("");
        setMessage("Thêm voucher thành công");

        setTimeout(() => setMessage(""), 2000);
    };

    return (
        <div className="row g-4">
            <div className="col-12 col-md-4 col-lg-3">
                <ProfileMenu />
            </div>

            <div className="col-12 col-md-8 col-lg-9">
                <div className="voucher-page container py-4">
                    <div className="voucher-header">
                        <h2>Voucher của tôi</h2>
                        <p>
                            Khám phá và sử dụng những ưu đãi dành cho bạn.
                        </p>
                    </div>

                    <div className="voucher-add-box">
                        <h5>Nhập mã voucher</h5>

                        <div className="voucher-input-group">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nhập mã giảm giá..."
                                value={voucherCode}
                                onChange={(e) =>
                                    setVoucherCode(e.target.value)
                                }
                            />

                            <button
                                className="btn btn-dark"
                                onClick={addVoucher}
                            >
                                Thêm mã
                            </button>
                        </div>

                        {message && (
                            <div className="voucher-message">
                                {message}
                            </div>
                        )}
                    </div>

                    <div className="voucher-filter">
                        <button
                            className={`voucher-filter-btn ${
                                activeFilter === "all" ? "active" : ""
                            }`}
                            onClick={() => setActiveFilter("all")}
                        >
                            Tất cả
                        </button>

                        <button
                            className={`voucher-filter-btn ${
                                activeFilter === "available"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                setActiveFilter("available")
                            }
                        >
                            Chưa sử dụng
                        </button>

                        <button
                            className={`voucher-filter-btn ${
                                activeFilter === "used" ? "active" : ""
                            }`}
                            onClick={() => setActiveFilter("used")}
                        >
                            Đã sử dụng
                        </button>

                        <button
                            className={`voucher-filter-btn ${
                                activeFilter === "expired"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() => setActiveFilter("expired")}
                        >
                            Hết hạn
                        </button>
                    </div>

                    {(activeFilter === "all" ||
                        activeFilter === "available") && (
                        <div className="form-check mb-3">
                            <input
                                id="voucher-priority"
                                type="checkbox"
                                className="form-check-input"
                                checked={nearestFirst}
                                onChange={(event) =>
                                    setNearestFirst(
                                        event.target.checked
                                    )
                                }
                            />

                            <label
                                htmlFor="voucher-priority"
                                className="form-check-label"
                            >
                                Ưu tiên mã dùng được có hạn gần nhất
                            </label>
                        </div>
                    )}

                    <div className="voucher-list">
                        {filteredVouchers.map((voucher) => (
                            <div
                                className={`voucher-card ${
                                    voucher.status !== "available"
                                        ? "voucher-disabled"
                                        : ""
                                }`}
                                key={voucher.id}
                            >
                                <div className="voucher-left">
                                    <div className="voucher-icon">
                                        🎁
                                    </div>

                                    <div className="voucher-discount">
                                        {voucher.discount}
                                    </div>

                                    <div className="voucher-code">
                                        {voucher.code}
                                    </div>
                                </div>

                                <div className="voucher-content">
                                    <h5>{voucher.title}</h5>
                                    <p>{voucher.description}</p>

                                    <div className="voucher-info">
                                        <span>
                                            Đơn tối thiểu:{" "}
                                            {formatPrice(voucher.minOrder)}
                                        </span>

                                        <span>
                                            Giảm tối đa:{" "}
                                            {voucher.maxDiscount > 0
                                                ? formatPrice(
                                                    voucher.maxDiscount
                                                )
                                                : "Không giới hạn"}
                                        </span>

                                        <span>
                                            Hạn sử dụng: {voucher.expiry}
                                        </span>

                                        {isExpiringSoon(
                                            voucher.status,
                                            voucher.daysLeft
                                        ) && (
                                            <span className="badge bg-warning text-dark">
                                                {voucher.daysLeft === 0
                                                    ? "Hết hạn hôm nay"
                                                    : `Còn ${voucher.daysLeft} ngày`}
                                            </span>
                                        )}
                                    </div>

                                    <div className="voucher-status">
                                        {voucher.status ===
                                            "available" && (
                                                <span className="badge bg-success">
                                                Có thể sử dụng
                                            </span>
                                            )}

                                        {voucher.status === "used" && (
                                            <span className="badge bg-secondary">
                                                Đã sử dụng
                                            </span>
                                        )}

                                        {voucher.status === "expired" && (
                                            <span className="badge bg-danger">
                                                Đã hết hạn
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="voucher-action">
                                    {voucher.status === "available" ? (
                                        <button
                                            className="btn btn-outline-dark"
                                            onClick={() =>
                                                copyVoucher(voucher.code)
                                            }
                                        >
                                            Sao chép mã
                                        </button>
                                    ) : (
                                        <button
                                            className="btn btn-outline-secondary"
                                            disabled
                                        >
                                            Không khả dụng
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredVouchers.length === 0 && (
                        <div className="voucher-empty">
                            <p>Không có voucher nào.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Vouchers;