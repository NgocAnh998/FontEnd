import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";
import { selectCurrentUser } from "../../store/selectors";


interface RequireAuthProps {
    children: ReactNode;
    adminOnly?: boolean;
}

function RequireAuth({ children, adminOnly = false }: RequireAuthProps) {
    const currentUser = useAppSelector(selectCurrentUser);

    // Chưa đăng nhập
    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    // Không có quyền quản trị
    if (adminOnly && currentUser.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    // Có quyền truy cập
    return <>{children}</>;
}

export default RequireAuth;