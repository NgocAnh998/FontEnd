import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PasswordInput from "./PasswordInput";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectUsers, selectCurrentUser } from "../../store/selectors";
import { addUser, type AdminUserRecord } from "../../store/slice/UsersSlice";
import { DEMO_PASSWORD } from "../../data/mockAuth";

function Register() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const users = useAppSelector(selectUsers);
    const currentUser = useAppSelector(selectCurrentUser);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    const submitRegister = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!fullName.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
            setError("Vui lòng nhập đầy đủ thông tin.");
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError("Email không đúng định dạng.");
            return;
        }

        if (!/^[0-9]{10,11}$/.test(phone.trim())) {
            setError("Số điện thoại phải có 10 hoặc 11 chữ số.");
            return;
        }

        if (password.length < 6) {
            setError("Mật khẩu phải có ít nhất 6 ký tự.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Mật khẩu xác nhận không khớp.");
            return;
        }

        // Đồ án Frontend sử dụng mật khẩu demo
        if (password !== DEMO_PASSWORD) {
            setError("Phiên bản mô phỏng sử dụng mật khẩu 123456.");
            return;
        }

        // Kiểm tra email đã tồn tại chưa
        const emailExists = users.some(
            (user) => user.email.toLowerCase() === normalizedEmail
        );

        if (emailExists) {
            setError("Email này đã được đăng ký.");
            return;
        }

        // Tạo người dùng mới
        const newUser: AdminUserRecord = {
            id: crypto.randomUUID(),
            fullName: fullName.trim(),
            email: normalizedEmail,
            phone: phone.trim(),
            gender: "",
            address: "",
            role: "customer",
            orderCount: 0,
            totalSpent: 0,
            registeredAt: new Intl.DateTimeFormat("sv-SE").format(new Date()),
            lastLogin: "",
            verified: false,
            status: "active"
        };

        // Thêm tài khoản vào Redux
        dispatch(addUser(newUser));

        setError("");

        alert("Đăng ký tài khoản thành công!");

        navigate("/login", { replace: true });
    };

    if (currentUser) {
        return <Navigate to={currentUser.role === "admin" ? "/admin" : "/"} replace />;
    }

    return (
        <div className="row justify-content-center py-4">
            <div className="col-12 col-md-9 col-lg-6">
                <div className="card shadow-handmade border-0 p-4 p-md-5 text-start">
                    <div className="text-center mb-4">
                        <i className="bi bi-person-plus fs-1 text-accent"></i>
                        <h2 className="section-title mt-2 mb-2">Tạo tài khoản</h2>
                        <p className="text-muted-custom mb-0">Đăng ký để khám phá những sản phẩm handmade độc đáo.</p>
                    </div>

                    <form onSubmit={submitRegister} noValidate>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Họ và tên</label>

                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <i className="bi bi-person"></i>
                                </span>

                                <input type="text" className="form-control py-2" placeholder="Nhập họ và tên" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                            </div>
                        </div>

                        <div className="row g-3 mb-3">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Email</label>

                                <div className="input-group">
                                    <span className="input-group-text bg-white">
                                        <i className="bi bi-envelope"></i>
                                    </span>

                                    <input type="email" className="form-control py-2" placeholder="example@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>
                            </div>

                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Số điện thoại</label>

                                <div className="input-group">
                                    <span className="input-group-text bg-white">
                                        <i className="bi bi-telephone"></i>
                                    </span>

                                    <input type="tel" className="form-control py-2" placeholder="Nhập số điện thoại" value={phone} onChange={(e) => setPhone(e.target.value)} />
                                </div>
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">Mật khẩu</label>
                            <PasswordInput value={password} placeholder="Nhập mật khẩu demo" onChange={setPassword} />
                            <div className="form-text">Phiên bản mô phỏng sử dụng mật khẩu 123456.</div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">Xác nhận mật khẩu</label>
                            <PasswordInput value={confirmPassword} placeholder="Nhập lại mật khẩu" onChange={setConfirmPassword} />
                        </div>

                        {error && (
                            <div className="alert alert-danger py-2 d-flex align-items-center gap-2">
                                <i className="bi bi-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">Đăng ký</button>
                    </form>

                    <div className="text-center mt-4">
                        <span className="text-muted-custom">Bạn đã có tài khoản?</span>{" "}
                        <Link to="/login" className="text-accent fw-semibold">Đăng nhập</Link>
                    </div>

                    <div className="text-center mt-3">
                        <Link to="/" className="text-muted-custom small">Quay lại trang chủ</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;