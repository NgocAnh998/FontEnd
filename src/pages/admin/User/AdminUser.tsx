import { useRef, useState, type FormEvent } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';
import { selectCurrentUser } from "../../../store/selectors";

import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { addUser, updateUser, deleteUser } from '../../../store/slice/UsersSlice';
import type { AdminUserRecord } from '../../../store/slice/UsersSlice';

DataTable.use(DT);

type UserAction =
    | { mode: 'add' }
    | { mode: 'edit' | 'delete'; id: string };

const genderLabels: Record<AdminUserRecord['gender'], string> = {
    '': '—',
    male: 'Nam',
    female: 'Nữ',
    other: 'Khác'
};

function renderDate(value: string, type: string) {
    if (type === 'sort' || type === 'type') return value;
    return value ? value.split('-').reverse().join('/') : '—';
}

function AdminUser() {
    const currentUser = useAppSelector(selectCurrentUser);
    const dispatch = useAppDispatch();
    const users = useAppSelector((state) => state.users);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [action, setAction] = useState<UserAction | null>(null);
    const [error, setError] = useState('');

    const selectedId = action && action.mode !== 'add' ? action.id : undefined;
    const selectedUser = users.find((user) => user.id === selectedId);

    const activeCount = users.filter((user) => user.status === 'active').length;
    const verifiedCount = users.filter((user) => user.verified).length;
    const stats = [
        { label: 'Tổng người dùng', value: users.length, color: '' },
        { label: 'Đang hoạt động', value: activeCount, color: 'text-success' },
        { label: 'Đã khóa', value: users.length - activeCount, color: 'text-danger' },
        { label: 'Đã xác minh email', value: verifiedCount, color: 'text-primary' }
    ];

    function openDialog(nextAction: UserAction) {
        setError('');
        setAction(nextAction);
        dialogRef.current?.showModal();
    }

    function closeDialog() {
        dialogRef.current?.close();
    }

    function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!action || action.mode === 'delete') return;
        if (action.mode === 'edit' && !selectedUser) return;

        const form = new FormData(event.currentTarget);
        const fullName = String(form.get('fullName') ?? '').trim();
        const email = String(form.get('email') ?? '').trim().toLowerCase();
        const phone = String(form.get('phone') ?? '').trim();
        const gender = form.get('gender');

        if (!fullName || !email || !/^[0-9]{10,11}$/.test(phone)) {
            setError('Nhập họ tên, email và số điện thoại từ 10 đến 11 chữ số.');
            return;
        }

        const emailExists = users.some(
            (user) => user.id !== selectedId && user.email.toLowerCase() === email
        );

        if (emailExists) {
            setError('Email này đã được sử dụng.');
            return;
        }

        const user: AdminUserRecord = {
            id: selectedUser?.id ?? crypto.randomUUID(),
            fullName,
            email,
            phone,
            gender: gender === 'male' || gender === 'female' || gender === 'other' ? gender : '',
            address: String(form.get('address') ?? '').trim(),
            role: form.get('role') === 'admin' ? 'admin' : 'customer',
            status: form.get('status') === 'locked' ? 'locked' : 'active',
            verified: form.get('verified') === 'on',
            registeredAt: selectedUser?.registeredAt ?? new Intl.DateTimeFormat('sv-SE').format(new Date()),
            lastLogin: selectedUser?.lastLogin ?? '',
            orderCount: selectedUser?.orderCount ?? 0,
            totalSpent: selectedUser?.totalSpent ?? 0
        };

        if (selectedUser && selectedUser.id === currentUser?.id) {
            if (user.status === "locked") {
                setError("Bạn không thể khóa tài khoản của chính mình.");
                return;
            }

            if (user.role !== "admin") {
                setError("Bạn không thể tự thay đổi quyền quản trị của mình.");
                return;
            }
        }

        const hasOtherAdmin = users.some(
            (item) => item.id !== user.id &&
                item.role === "admin" &&
                item.status === "active"
        );

        if (
            selectedUser?.role === "admin" &&
            selectedUser.status === "active" &&
            (user.status === "locked" || user.role !== "admin") &&
            !hasOtherAdmin
        ) {
            setError("Hệ thống phải có ít nhất một Admin đang hoạt động.");
            return;
        }

        dispatch(action.mode === "edit" ? updateUser(user) : addUser(user));
        closeDialog();
    }

    function handleDelete() {
        if (action?.mode !== "delete" || !selectedUser) return;

        if (selectedUser.id === currentUser?.id) {
            setError("Bạn không thể xóa tài khoản của chính mình.");
            return;
        }

        const hasOtherAdmin = users.some(
            (user) => user.id !== selectedUser.id &&
                user.role === "admin" &&
                user.status === "active"
        );

        if (
            selectedUser.role === "admin" &&
            selectedUser.status === "active" &&
            !hasOtherAdmin
        ) {
            setError("Không thể xóa Admin cuối cùng đang hoạt động.");
            return;
        }

        dispatch(deleteUser(selectedUser.id));
        closeDialog();
    }

    const title = action?.mode === 'add'
        ? 'Thêm người dùng'
        : action?.mode === 'edit' ? 'Sửa người dùng' : 'Xóa người dùng';

    return (
        <div className="container-fluid p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="fw-bold mb-0">Quản lý người dùng</h3>
                <button type="button" className="btn btn-primary" onClick={() => openDialog({ mode: 'add' })}>+ Thêm người dùng</button>
            </div>

            <div className="row g-3 mb-4">
                {stats.map((stat) => (
                    <div className="col-xl-3 col-md-6" key={stat.label}>
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <h6 className="text-muted">{stat.label}</h6>
                                <h3 className={stat.color}>{stat.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="table-responsive">
                <DataTable
                    data={users}
                    className="display"
                    columns={[
                        { data: 'id', render: DT.render.text() },
                        { data: 'fullName', render: DT.render.text() },
                        { data: 'email', render: DT.render.text() },
                        { data: 'phone', render: DT.render.text() },
                        { data: 'gender', render: (value: AdminUserRecord['gender']) => genderLabels[value] },
                        { data: 'address', render: DT.render.text() },
                        { data: 'role', render: (value: string) => value === 'admin' ? 'Quản trị viên' : 'Khách hàng' },
                        { data: 'orderCount' },
                        { data: 'totalSpent', render: DT.render.number('.', ',', 0, '', ' ₫') },
                        { data: 'registeredAt', render: renderDate },
                        { data: 'lastLogin', render: renderDate },
                        { data: 'verified', render: (value: boolean) => value ? 'Đã xác minh' : 'Chưa xác minh' },
                        { data: 'status', render: (value: string) => value === 'locked' ? 'Đã khóa' : 'Hoạt động' },
                        { data: 'id', orderable: false, searchable: false }
                    ]}
                    slots={{
                        13: (id: string, type: string, _row: AdminUserRecord) => {
                            if (type !== 'display') return '';

                            return (
                                <div className="d-flex gap-1">
                                    <button type="button" className="btn btn-warning btn-sm" onClick={() => openDialog({ mode: 'edit', id })}>Sửa</button>
                                    <button type="button" className="btn btn-danger btn-sm" onClick={() => openDialog({ mode: 'delete', id })}>Xóa</button>
                                </div>
                            );
                        }
                    }}
                    options={{
                        order: [[9, 'desc']],
                        paging: true,
                        searching: true,
                        layout: { topStart: { buttons: ['copy', 'csv', 'print'] } },
                        language: {
                            search: 'Tìm kiếm:',
                            emptyTable: 'Chưa có người dùng',
                            paginate: { next: 'Sau', previous: 'Trước' }
                        }
                    }}
                >
                    <thead>
                    <tr>
                        <th>ID</th><th>Họ tên</th><th>Email</th><th>Điện thoại</th>
                        <th>Giới tính</th><th>Địa chỉ</th><th>Vai trò</th><th>Số đơn</th>
                        <th>Chi tiêu</th><th>Ngày đăng ký</th><th>Lần đăng nhập cuối</th>
                        <th>Xác minh email</th><th>Trạng thái</th><th>Thao tác</th>
                    </tr>
                    </thead>
                </DataTable>
            </div>

            <dialog ref={dialogRef} className="border-0 rounded shadow p-0" style={{ width: 'min(640px, 92vw)' }} aria-labelledby="user-dialog-title" onClose={() => setAction(null)}>
                {action && (
                    <div className="p-4">
                        <h5 id="user-dialog-title" className="mb-3">{title}</h5>

                        {action.mode !== 'add' && !selectedUser ? (
                            <>
                                <p>Không tìm thấy người dùng.</p>
                                <button type="button" className="btn btn-secondary" onClick={closeDialog}>Đóng</button>
                            </>
                        ) : action.mode === 'delete' ? (
                            <>
                                <p>Bạn có chắc muốn xóa <strong>{selectedUser?.fullName}</strong>?</p>
                                {error && <div className="alert alert-danger py-2">{error}</div>}
                                <div className="d-flex justify-content-end gap-2">
                                    <button type="button" className="btn btn-secondary" onClick={closeDialog}>Hủy</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDelete}>Xác nhận xóa</button>
                                </div>
                            </>
                        ) : (
                            <form key={selectedId ?? 'new-user'} onSubmit={handleSave}>
                                <div className="row g-3">
                                    <label className="col-md-6">
                                        Họ tên
                                        <input name="fullName" className="form-control" defaultValue={selectedUser?.fullName} required />
                                    </label>
                                    <label className="col-md-6">
                                        Email
                                        <input name="email" type="email" className="form-control" defaultValue={selectedUser?.email} required />
                                    </label>
                                    <label className="col-md-6">
                                        Điện thoại
                                        <input name="phone" type="tel" className="form-control" defaultValue={selectedUser?.phone} required />
                                    </label>
                                    <label className="col-md-6">
                                        Giới tính
                                        <select name="gender" className="form-select" defaultValue={selectedUser?.gender ?? ''}>
                                            <option value="">Chưa chọn</option>
                                            <option value="male">Nam</option>
                                            <option value="female">Nữ</option>
                                            <option value="other">Khác</option>
                                        </select>
                                    </label>
                                    <label className="col-12">
                                        Địa chỉ
                                        <input name="address" className="form-control" defaultValue={selectedUser?.address} />
                                    </label>
                                    <label className="col-md-6">
                                        Vai trò
                                        <select name="role" className="form-select" defaultValue={selectedUser?.role ?? 'customer'}>
                                            <option value="customer">Khách hàng</option>
                                            <option value="admin">Quản trị viên</option>
                                        </select>
                                    </label>
                                    <label className="col-md-6">
                                        Trạng thái
                                        <select name="status" className="form-select" defaultValue={selectedUser?.status ?? 'active'}>
                                            <option value="active">Hoạt động</option>
                                            <option value="locked">Đã khóa</option>
                                        </select>
                                    </label>
                                    <div className="col-12">
                                        <label className="form-check">
                                            <input name="verified" type="checkbox" className="form-check-input" defaultChecked={selectedUser?.verified ?? false} />
                                            <span className="form-check-label">Đã xác minh email</span>
                                        </label>
                                    </div>
                                </div>

                                {error && <p className="text-danger mt-3 mb-0" role="alert">{error}</p>}

                                <div className="d-flex justify-content-end gap-2 mt-4">
                                    <button type="button" className="btn btn-secondary" onClick={closeDialog}>Hủy</button>
                                    <button type="submit" className="btn btn-primary">Lưu người dùng</button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </dialog>
        </div>
    );
}

export default AdminUser;