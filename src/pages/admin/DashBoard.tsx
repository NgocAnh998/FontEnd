import { useAppSelector } from '../../store/hooks';
import type { OrderStatus } from '../../store/slice/OrdersSlice';
import StatCard from './StatCard';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';

DataTable.use(DT);

const orderLabels: Record<OrderStatus, string> = {
    pending: 'Chờ xác nhận',
    processing: 'Đang xử lý',
    shipping: 'Đang giao',
    completed: 'Đã giao',
    cancelled: 'Đã hủy'
};

export default function DashboardAdmin() {
    const products = useAppSelector((state) => state.products);
    const orders = useAppSelector((state) => state.orders.items);
    const usersCount = useAppSelector((state) => 'users' in state && Array.isArray(state.users) ? state.users.length : null);
    const revenue = orders.reduce((sum, order) => order.status === 'completed' ? sum + order.total : sum, 0);

    const stats = [
        { title: 'Sản phẩm', value: String(products.length), note: 'Trong danh mục', icon: 'bi-box-seam', color: 'success' },
        { title: 'Người dùng', value: usersCount === null ? '—' : String(usersCount), note: usersCount === null ? 'Chưa nối UsersSlice' : 'Tài khoản đã đăng ký', icon: 'bi-people', color: 'primary' },
        { title: 'Đơn hàng', value: String(orders.length), note: 'Mọi trạng thái', icon: 'bi-cart-check', color: 'warning' },
        { title: 'Tổng giá trị đơn đã giao', value: revenue.toLocaleString('vi-VN') + ' ₫', note: 'Từ các đơn hoàn tất', icon: 'bi-cash-coin', color: 'info' }
    ] as const;

    const rows = orders.map((order) => ({
        id: order.id,
        values: [order.date.split('/').reverse().join('-'), order.total, orderLabels[order.status]]
    }));

    return (
        <div className="container-fluid px-0">
            <h3 className="fw-bold mb-4">Tổng quan quản trị</h3>
            <div className="row g-3 mb-4">
                {stats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </div>

            <h5>Trạng thái đơn hàng</h5>
            <div className="d-flex flex-wrap gap-2 mb-4">
                {Object.entries(orderLabels).map(([status, label]) => (
                    <span className="badge text-bg-light border" key={status}>
                        {label}: {orders.filter((order) => order.status === status).length}
                    </span>
                ))}
            </div>

            <h5>Danh sách đơn hàng</h5>
            <div className="table-responsive">
                <DataTable data={rows} className="display w-100" columns={[
                    { data: 'id', title: 'Mã đơn', render: DT.render.text() },
                    { data: 'values.0', title: 'Ngày đặt', render: DT.render.text() },
                    { data: 'values.1', title: 'Tổng tiền', render: DT.render.number('.', ',', 0, '', ' ₫') },
                    { data: 'values.2', title: 'Trạng thái', render: DT.render.text() }
                ]} options={{ layout: { topStart: { buttons: [
                                { extend: 'copy', text: 'Sao chép', exportOptions: { columns: ':not(.no-export)' } },
                                { extend: 'csv', text: 'CSV', bom: true, exportOptions: { columns: ':not(.no-export)' } },
                                { extend: 'print', text: 'In', exportOptions: { columns: ':not(.no-export)' } }
                            ] } },
                    language: { search: 'Tìm kiếm:', emptyTable: 'Chưa có dữ liệu', zeroRecords: 'Không tìm thấy kết quả', info: 'Đang xem _START_ đến _END_ trong tổng _TOTAL_ mục', paginate: { next: 'Sau', previous: 'Trước' } }, order: [[1, 'desc']] }}
                />
            </div>
        </div>
    );
}
