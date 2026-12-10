import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PasswordInput from "./PasswordInput";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectUsers, selectCurrentUser } from "../../store/selectors";
import { loginSuccess } from "../../store/slice/AuthSlice";
import { updateUser } from "../../store/slice/UsersSlice";
import { authenticateUser } from "../../data/mockAuth";

function Login() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const users = useAppSelector(selectUsers);
    const currentUser = useAppSelector(selectCurrentUser);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const submitLogin = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!email.trim() || !password) {
            setError("Vui lòng nhập đầy đủ email và mật khẩu.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("Email không đúng định dạng.");
            return;
        }

        // Kiểm tra tài khoản và mật khẩu mô phỏng
        const result = authenticateUser(users, email, password);

        if (!result.user) {
            setError(result.error);
            return;
        }

        const user = result.user;

        // Cập nhật ngày đăng nhập cuối
        dispatch(updateUser({
            ...user,
            lastLogin: new Intl.DateTimeFormat("sv-SE").format(new Date())
        }));

        // Cập nhật phiên đăng nhập
        dispatch(loginSuccess(user.id));

        setError("");

        // Chuyển trang theo vai trò
        if (user.role === "admin") {
            navigate("/admin", { replace: true });
        } else {
            navigate("/", { replace: true });
        }
    };

    // Người đã đăng nhập không cần truy cập lại trang Login
    if (currentUser) {
        return <Navigate to={currentUser.role === "admin" ? "/admin" : "/"} replace />;
    }

    return (
        <div className="row justify-content-center py-4">
            <div className="col-12 col-md-8 col-lg-5">
                <div className="card shadow-handmade border-0 p-4 p-md-5 text-start">
                    <div className="text-center mb-4">
                        <i className="bi bi-person-circle fs-1 text-accent"></i>
                        <h2 className="section-title mt-2 mb-2">Chào mừng trở lại!</h2>
                        <p className="text-muted-custom mb-0">Đăng nhập để tiếp tục mua sắm cùng chúng tôi.</p>
                    </div>

                    <form onSubmit={submitLogin} noValidate>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Email</label>

                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <i className="bi bi-envelope"></i>
                                </span>

                                <input type="email" className="form-control py-2" placeholder="Nhập email của bạn" value={email} onChange={(e) => setEmail(e.target.value)} />
                            </div>
                        </div>

                        <div className="mb-2">
                            <label className="form-label fw-semibold">Mật khẩu</label>
                            <PasswordInput value={password} placeholder="Nhập mật khẩu" onChange={setPassword} />
                        </div>

                        <div className="text-end mb-3">
                            <Link to="/forgot-password" className="text-accent small">Quên mật khẩu?</Link>
                        </div>

                        {error && (
                            <div className="alert alert-danger py-2 d-flex align-items-center gap-2">
                                <i className="bi bi-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">Đăng nhập</button>
                    </form>

                    <div className="alert alert-light border small mt-3 mb-0">
                        <div className="fw-semibold mb-2">Tài khoản mô phỏng</div>
                        <div>Admin: an@gmail.com</div>
                        <div>Customer: binh@gmail.com</div>
                        <div>Mật khẩu demo: 123456</div>
                    </div>

                    <div className="text-center mt-4">
                        <span className="text-muted-custom">Bạn chưa có tài khoản?</span>{" "}
                        <Link to="/register" className="text-accent fw-semibold">Đăng ký ngay</Link>
                    </div>

                    <div className="text-center mt-3">
                        <Link to="/" className="text-muted-custom small">Quay lại trang chủ</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;