import { useRef, useState } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import 'datatables.net-buttons-dt';
import 'datatables.net-buttons-dt/css/buttons.dataTables.min.css';

import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectOrders } from '../../../store/selectors';
import { advanceOrderStatus, cancelOrder } from '../../../store/slice/OrdersSlice';
import type { Order, OrderStatus } from '../../../store/slice/OrdersSlice';

DataTable.use(DT);

const statusLabels: Record<OrderStatus, string> = {
    pending: 'Chờ xác nhận',
    processing: 'Đang xử lý',
    shipping: 'Đang giao',
    completed: 'Đã giao',
    cancelled: 'Đã hủy'
};

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: 'processing',
    processing: 'shipping',
    shipping: 'completed'
};

type OrderAction = {
    mode: 'view' | 'update' | 'cancel';
    id: string;
};

function formatPrice(value: number) {
    return `${value.toLocaleString('vi-VN')} ₫`;
}

function AdminOrder() {
    const dispatch = useAppDispatch();
    const orders = useAppSelector(selectOrders);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [action, setAction] = useState<OrderAction | null>(null);

    const selectedOrder = orders.find((order) => order.id === action?.id);
    const targetStatus = selectedOrder ? nextStatus[selectedOrder.status] : undefined;

    const stats = [
        { label: 'Tổng đơn hàng', count: orders.length, color: '' },
        { label: 'Chờ xác nhận', count: orders.filter((order) => order.status === 'pending').length, color: 'text-warning' },
        { label: 'Đã giao', count: orders.filter((order) => order.status === 'completed').length, color: 'text-success' },
        { label: 'Đã hủy', count: orders.filter((order) => order.status === 'cancelled').length, color: 'text-danger' }
    ];

    function openDialog(nextAction: OrderAction) {
        setAction(nextAction);
        dialogRef.current?.showModal();
    }

    function closeDialog() {
        dialogRef.current?.close();
    }

    function confirmUpdate() {
        if (action?.mode !== 'update' || !selectedOrder || !targetStatus) return;

        dispatch(advanceOrderStatus(selectedOrder.id));
        closeDialog();
    }

    function confirmCancel() {
        if (action?.mode !== 'cancel' || selectedOrder?.status !== 'pending') return;

        dispatch(cancelOrder(selectedOrder.id));
        closeDialog();
    }

    const dialogTitle = action?.mode === 'update'
        ? 'Cập nhật trạng thái'
        : action?.mode === 'cancel' ? 'Hủy đơn hàng' : 'Chi tiết đơn hàng';

    return (
        <div className="container-fluid p-4">
            <h3 className="fw-bold mb-4">Quản lý đơn hàng</h3>

            <div className="row g-3 mb-4">
                {stats.map((stat) => (
                    <div className="col-xl-3 col-md-6" key={stat.label}>
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <h6 className="text-muted">{stat.label}</h6>
                                <h3 className={stat.color}>{stat.count}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="table-responsive">
                <DataTable
                    data={orders}
                    className="display"
                    columns={[
                        { data: 'id', render: DT.render.text() },
                        {
                            data: 'date',
                            render: (date: string, type: string) => {
                                if (type === 'sort' || type === 'type') {
                                    return date.split('/').reverse().join('');
                                }

                                return date;
                            }
                        },
                        { data: 'items', render: (items: Order['items']) => items.reduce((sum, item) => sum + item.quantity, 0) },
                        { data: 'total', render: DT.render.number('.', ',', 0, '', ' ₫') },
                        { data: 'status', render: (status: OrderStatus) => statusLabels[status] },
                        { data: 'id', orderable: false, searchable: false }
                    ]}
                    slots={{
                        5: (id: string, type: string, order: Order) => {
                            if (type !== 'display') return '';

                            return (
                                <div className="d-flex flex-wrap gap-1">
                                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openDialog({ mode: 'view', id })}>Xem</button>
                                    {nextStatus[order.status] && (
                                        <button type="button" className="btn btn-warning btn-sm" onClick={() => openDialog({ mode: 'update', id })}>Cập nhật</button>
                                    )}
                                    {order.status === 'pending' && (
                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => openDialog({ mode: 'cancel', id })}>Hủy đơn</button>
                                    )}
                                </div>
                            );
                        }
                    }}
                    options={{
                        order: [[1, 'desc']],
                        paging: true,
                        searching: true,
                        ordering: true,
                        layout: { topStart: { buttons: ['copy', 'csv', 'print'] } },
                        language: {
                            search: 'Tìm kiếm:',
                            emptyTable: 'Chưa có đơn hàng',
                            info: 'Đang xem _START_ đến _END_ trong tổng _TOTAL_ đơn',
                            paginate: { next: 'Sau', previous: 'Trước' }
                        }
                    }}
                >
                    <thead>
                    <tr>
                        <th>Mã đơn</th>
                        <th>Ngày đặt</th>
                        <th>Số lượng</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                    </thead>
                </DataTable>
            </div>

            <dialog ref={dialogRef} className="border-0 rounded shadow p-0" style={{ width: 'min(640px, 92vw)' }} aria-labelledby="order-dialog-title" onClose={() => setAction(null)}>
                {action && (
                    <div className="p-4">
                        <h5 id="order-dialog-title" className="mb-3">{dialogTitle}</h5>

                        {!selectedOrder ? (
                            <p>Không tìm thấy đơn hàng.</p>
                        ) : (
                            <>
                                <p className="mb-1"><strong>Mã đơn:</strong> {selectedOrder.id}</p>
                                <p><strong>Trạng thái:</strong> {statusLabels[selectedOrder.status]}</p>

                                {action.mode === 'view' && (
                                    <>
                                        <p><strong>Ngày đặt:</strong> {selectedOrder.date}</p>
                                        <ul className="list-group mb-3">
                                            {selectedOrder.items.map((item, index) => (
                                                <li className="list-group-item d-flex justify-content-between gap-3" key={index}>
                                                    <span>{item.name} × {item.quantity}</span>
                                                    <span>{formatPrice(item.price * item.quantity)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <p><strong>Tổng tiền:</strong> {formatPrice(selectedOrder.total)}</p>
                                    </>
                                )}

                                {action.mode === 'update' && (
                                    <p>{targetStatus ? `Chuyển đơn sang "${statusLabels[targetStatus]}"?` : 'Đơn đã ở trạng thái cuối.'}</p>
                                )}

                                {action.mode === 'cancel' && (
                                    <p>{selectedOrder.status === 'pending' ? 'Bạn có chắc muốn hủy đơn này?' : 'Chỉ hủy được đơn đang chờ xác nhận.'}</p>
                                )}
                            </>
                        )}

                        <div className="d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-secondary" onClick={closeDialog}>Đóng</button>
                            {action.mode === 'update' && targetStatus && (
                                <button type="button" className="btn btn-primary" onClick={confirmUpdate}>Xác nhận cập nhật</button>
                            )}
                            {action.mode === 'cancel' && selectedOrder?.status === 'pending' && (
                                <button type="button" className="btn btn-danger" onClick={confirmCancel}>Xác nhận hủy</button>
                            )}
                        </div>
                    </div>
                )}
            </dialog>
        </div>
    );
}

export default AdminOrder;