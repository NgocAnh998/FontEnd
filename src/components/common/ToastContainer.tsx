import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { hideToast, type Toast } from "../../store/slice/ToastSlice";

function ToastItem({ toast }: { toast: Toast }) {
    const dispatch = useAppDispatch();

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(hideToast(toast.id));
        }, 3000);

        return () => clearTimeout(timer);
    }, [dispatch, toast.id]);

    return (
        <div
            className={`toast show align-items-center text-bg-${toast.type} border-0`}
            role="alert"
        >
            <div className="d-flex">
                <div className="toast-body">{toast.message}</div>

                <button
                    type="button"
                    className="btn-close btn-close-white me-2 m-auto"
                    aria-label="Đóng"
                    onClick={() => dispatch(hideToast(toast.id))}
                ></button>
            </div>
        </div>
    );
}

function ToastContainer() {
    const toasts = useAppSelector((state) => state.toast.items);

    return (
        <div className="toast-container position-fixed bottom-0 end-0 p-3">
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} />
            ))}
        </div>
    );
}

export default ToastContainer;