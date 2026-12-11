import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectCartCount, selectWishlistCount, selectCurrentUser } from "../../store/selectors";
import { logout } from "../../store/slice/AuthSlice";

const accountLinks = [
    { to: "/profile", label: "Hồ sơ cá nhân", icon: "bi-person" },
    { to: "/profile/orders", label: "Đơn hàng", icon: "bi-receipt" },
    { to: "/profile/vouchers", label: "Voucher", icon: "bi-ticket-perforated" },
    { to: "/profile/messages", label: "Tin nhắn", icon: "bi-chat-dots" },
    { to: "/profile/addresses", label: "Địa chỉ", icon: "bi-geo-alt" }
];

function Header() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const cartCount = useAppSelector(selectCartCount);
    const wishlistCount = useAppSelector(selectWishlistCount);
    const currentUser = useAppSelector(selectCurrentUser);

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `nav-link px-3 ${isActive ? "active fw-semibold" : ""}`;

    const handleLogout = () => {
        dispatch(logout());
        navigate("/", { replace: true });
    };

    return (
        <nav className="navbar navbar-expand-md sticky-top shadow-sm">
            <div className="container">

                <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
                    <i className="bi bi-bag-heart-fill"></i>
                    <span>My Shop</span>
                </Link>

                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Mở menu">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="mainNav">
                    <ul className="navbar-nav ms-auto align-items-md-center">

                        <li className="nav-item">
                            <NavLink end className={linkClass} to="/">Trang chủ</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className={linkClass} to="/products">Sản phẩm</NavLink>
                        </li>

                        <li className="nav-item dropdown">
                            <button type="button" className="nav-link dropdown-toggle px-3" data-bs-toggle="dropdown" aria-expanded="false">
                                Khám phá
                            </button>

                            <ul className="dropdown-menu shadow-sm">
                                <li>
                                    <Link className="dropdown-item" to="/sale">
                                        <i className="bi bi-tag me-2"></i>
                                        Khuyến mãi
                                    </Link>
                                </li>
                                <li>
                                    <Link className="dropdown-item" to="/best-sellers">
                                        <i className="bi bi-fire me-2"></i>
                                        Bán chạy
                                    </Link>
                                </li>
                                <li>
                                    <Link className="dropdown-item" to="/new-arrivals">
                                        <i className="bi bi-stars me-2"></i>
                                        Hàng mới
                                    </Link>
                                </li>
                                <li>
                                    <hr className="dropdown-divider" />
                                </li>
                                <li>
                                    <Link className="dropdown-item" to="/search">
                                        <i className="bi bi-search me-2"></i>
                                        Tìm kiếm
                                    </Link>
                                </li>
                            </ul>
                        </li>
                        <li className="nav-item">
                            <NavLink className={linkClass} to="/compare">
                                <i className="bi bi-columns-gap me-1"></i>
                                So sánh
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className={linkClass} to="/cart">
                                <i className="bi bi-cart3 me-1"></i>
                                Giỏ hàng
                                <span className="badge rounded-pill text-bg-primary ms-2">{cartCount}</span>
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className={linkClass} to="/wishlist">
                                <i className="bi bi-heart me-1"></i>
                                Yêu thích
                                <span className="badge rounded-pill text-bg-danger ms-2">{wishlistCount}</span>
                            </NavLink>
                        </li>

                        <li className="nav-item dropdown">
                            <button type="button" className="nav-link dropdown-toggle px-3" data-bs-toggle="dropdown" aria-expanded="false">
                                <i className="bi bi-person-circle me-1"></i>
                                {currentUser ? currentUser.fullName : "Tài khoản"}
                            </button>

                            <ul className="dropdown-menu dropdown-menu-end shadow-sm">

                                {!currentUser ? (
                                    <>
                                        <li>
                                            <Link className="dropdown-item" to="/login">
                                                <i className="bi bi-box-arrow-in-right me-2"></i>
                                                Đăng nhập
                                            </Link>
                                        </li>

                                        <li>
                                            <Link className="dropdown-item" to="/register">
                                                <i className="bi bi-person-plus me-2"></i>
                                                Đăng ký
                                            </Link>
                                        </li>
                                    </>
                                ) : (
                                    <>
                                        {currentUser.role === "admin" && (
                                            <li>
                                                <Link className="dropdown-item" to="/admin">
                                                    <i className="bi bi-speedometer2 me-2"></i>
                                                    Quản trị hệ thống
                                                </Link>
                                            </li>
                                        )}

                                        {currentUser.role === "customer" && accountLinks.map((item) => (
                                            <li key={item.to}>
                                                <Link className="dropdown-item" to={item.to}>
                                                    <i className={`bi ${item.icon} me-2`}></i>
                                                    {item.label}
                                                </Link>
                                            </li>
                                        ))}

                                        <li>
                                            <hr className="dropdown-divider" />
                                        </li>

                                        <li>
                                            <button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
                                                <i className="bi bi-box-arrow-right me-2"></i>
                                                Đăng xuất
                                            </button>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Header;