import type { AdminUserRecord } from "../store/slice/UsersSlice";

// Mật khẩu dùng riêng cho đồ án mô phỏng
export const DEMO_PASSWORD = "123456";

export function authenticateUser(
    users: AdminUserRecord[],
    email: string,
    password: string
) {
    const user = users.find(
        (item) => item.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!user || password !== DEMO_PASSWORD) {
        return {
            user: null,
            error: "Email hoặc mật khẩu không chính xác."
        };
    }

    if (user.status === "locked") {
        return {
            user: null,
            error: "Tài khoản của bạn đã bị khóa."
        };
    }

    return {
        user,
        error: ""
    };
}