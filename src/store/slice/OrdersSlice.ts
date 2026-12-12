
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "../../types/product";
import { api } from "../api.ts";

export type OrderStatus =
    | "pending"
    | "processing"
    | "shipping"
    | "completed"
    | "cancelled";

// Phương thức thanh toán
export type PaymentMethod = "cod" | "bank_transfer";

// Phương thức vận chuyển
export type ShippingMethod = "standard" | "express";

// Trạng thái thanh toán
export type PaymentStatus =
    | "unpaid"
    | "waiting_transfer"
    | "paid";

// Thông tin nhận hàng và thanh toán
export interface CheckoutInfo {
    recipientName: string;
    phone: string;
    email?: string;

    province: string;
    district: string;
    ward: string;
    address: string;

    note: string;

    shippingMethod: ShippingMethod;
    shippingFee: number;

    paymentMethod: PaymentMethod;

    voucherCode?: string;
    discount: number;
}

// Thông tin sản phẩm trong đơn hàng
export interface OrderItem {
    name: string;
    image: string;
    price: number;
    quantity: number;
}

// Thông tin đơn hàng
export interface Order {
    id: string;
    userId?: string;
    date: string;
    status: OrderStatus;

    subtotal?: number;
    shippingFee?: number;
    discount?: number;

    total: number;
    items: OrderItem[];

    checkout?: CheckoutInfo;
    paymentStatus?: PaymentStatus;
}

// State quản lý danh sách đơn hàng
interface OrdersState {
    items: Order[];
}

// Lấy danh sách đơn hàng từ API
export const fetchOrders = createAsyncThunk<Order[]>(
    "orders/fetchOrders",
    async () => {
        const response = await api.get<Order[]>("/orders");
        return response.data;
    }
);

const initialState: OrdersState = {
    items: []
};

const OrdersSlice = createSlice({
    name: "orders",
    initialState,

    reducers: {

        // Tạo đơn hàng mới
        placeOrder: {
            reducer: (state, action: PayloadAction<Order>) => {
                state.items.unshift(action.payload);
            },

            prepare: (
                items: CartItem[],
                userId: string,
                checkout?: CheckoutInfo
            ) => {

                // Chuyển sản phẩm trong giỏ thành sản phẩm trong đơn hàng
                const orderItems: OrderItem[] = items.map((item) => ({
                    name: item.name,
                    image: item.image,
                    price: item.price,
                    quantity: item.quantity
                }));

                // Tính tổng tiền sản phẩm
                const subtotal = orderItems.reduce(
                    (sum, item) =>
                        sum + item.price * item.quantity,
                    0
                );

                // Lấy phí vận chuyển
                const shippingFee = Math.max(
                    0,
                    Number(checkout?.shippingFee) || 0
                );

                // Lấy số tiền được giảm
                const discount = Math.max(
                    0,
                    Number(checkout?.discount) || 0
                );

                // Tính tổng tiền cuối cùng
                const total = Math.max(
                    0,
                    subtotal + shippingFee - discount
                );

                // Tạo đơn hàng
                return {
                    payload: {
                        id: `HD${Date.now()}`,
                        userId: userId,
                        date: new Date().toLocaleDateString("vi-VN"),
                        status: "pending" as OrderStatus,

                        subtotal: subtotal,
                        shippingFee: shippingFee,
                        discount: discount,

                        total: total,
                        items: orderItems,

                        checkout: checkout
                            ? {
                                ...checkout,
                                shippingFee,
                                discount
                            }
                            : undefined,

                        paymentStatus:
                            checkout?.paymentMethod === "bank_transfer"
                                ? "waiting_transfer" as PaymentStatus
                                : "unpaid" as PaymentStatus
                    }
                };
            }
        },

        // Cập nhật trạng thái đơn hàng
        advanceOrderStatus: (state, action: PayloadAction<string>) => {
            const order = state.items.find(
                (item) => item.id === action.payload
            );

            if (!order) return;

            if (order.status === "pending") {
                order.status = "processing";
            }
            else if (order.status === "processing") {
                order.status = "shipping";
            }
            else if (order.status === "shipping") {
                order.status = "completed";
            }
        },

        // Hủy đơn hàng
        cancelOrder: (state, action: PayloadAction<string>) => {
            const order = state.items.find(
                (item) => item.id === action.payload
            );

            if (order && order.status === "pending") {
                order.status = "cancelled";
            }
        }
    },

    extraReducers: (builder) => {
        builder.addCase(fetchOrders.fulfilled, (state, action) => {
            state.items = action.payload;
        });
    }
});

export const {
    placeOrder,
    advanceOrderStatus,
    cancelOrder
} = OrdersSlice.actions;

export default OrdersSlice.reducer;
