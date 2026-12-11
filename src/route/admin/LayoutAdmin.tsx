import { useState } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";

import SlideBarAdmin from "../../pages/admin/SlideBarAdmin";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectCurrentUser } from "../../store/selectors";
import { logout } from "../../store/slice/AuthSlice";

function LayoutAdmin() {
    const [open, setOpen] = useState(false);

    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const currentUser = useAppSelector(selectCurrentUser);

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login", { replace: true });
    };

    return (
        <div className="d-flex flex-column flex-md-row min-vh-100">

            <div className="bg-dark text-white d-flex d-md-none align-items-center justify-content-between px-3 py-2">
                <span className="fw-bold">Admin Panel</span>

                <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setOpen(!open)} aria-label="Mở menu">
                    <i className={`bi ${open ? "bi-x-lg" : "bi-list"}`}></i>
                </button>
            </div>

            <SlideBarAdmin open={open} onNavigate={() => setOpen(false)} />

            <main className="flex-grow-1 p-3 p-md-4 bg-light" style={{ minWidth: 0 }}>

                <div className="bg-white shadow-sm rounded p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">

                    <div>
                        <i className="bi bi-person-circle me-2"></i>
                        <span className="fw-semibold">{currentUser?.fullName}</span>
                        <span className="badge bg-secondary ms-2">Admin</span>
                    </div>

                    <div className="d-flex gap-2">
                        <Link to="/" className="btn btn-outline-secondary btn-sm">
                            <i className="bi bi-house me-1"></i>
                            Trang chủ
                        </Link>

                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                            <i className="bi bi-box-arrow-right me-1"></i>
                            Đăng xuất
                        </button>
                    </div>
                </div>

                <Outlet />
            </main>
        </div>
    );
}

export default LayoutAdmin;