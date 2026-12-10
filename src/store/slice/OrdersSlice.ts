import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "../../types/product";

export type OrderStatus =
    | "pending"
    | "processing"
    | "shipping"
    | "completed"
    | "cancelled";

export interface OrderItem {
    name: string;
    image: string;
    price: number;
    quantity: number;
}

export interface Order {
    id: string;
    date: string;
    status: OrderStatus;
    total: number;
    items: OrderItem[];
}

interface OrdersState {
    items: Order[];
}

const initialState: OrdersState = {
    items: [
        {
            id: "HD202611001",
            date: "25/11/2026",
            status: "pending",
            total: 350000,
            items: [
                {
                    name: "Túi tote handmade",
                    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300",
                    price: 150000,
                    quantity: 1
                },
                {
                    name: "Móc khóa len",
                    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=300",
                    price: 100000,
                    quantity: 2
                }
            ]
        },
        {
            id: "HD202611002",
            date: "23/11/2026",
            status: "shipping",
            total: 280000,
            items: [
                {
                    name: "Hoa len handmade",
                    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=300",
                    price: 280000,
                    quantity: 1
                }
            ]
        },
        {
            id: "HD202611003",
            date: "20/11/2026",
            status: "completed",
            total: 420000,
            items: [
                {
                    name: "Gấu bông handmade",
                    image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=300",
                    price: 420000,
                    quantity: 1
                }
            ]
        },
        {
            id: "HD202611004",
            date: "18/11/2026",
            status: "cancelled",
            total: 120000,
            items: [
                {
                    name: "Vòng tay handmade",
                    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=300",
                    price: 120000,
                    quantity: 1
                }
            ]
        }
    ]
};

const OrdersSlice = createSlice({
    name: "orders",
    initialState,
    reducers: {
        placeOrder: {
            reducer: (state, action: PayloadAction<Order>) => {
                state.items.unshift(action.payload);
            },
            prepare: (items: CartItem[]) => {
                const orderItems: OrderItem[] = items.map(
                    ({ name, image, price, quantity }) => ({
                        name,
                        image,
                        price,
                        quantity
                    })
                );

                return {
                    payload: {
                        id: `HD${Date.now()}`,
                        date: new Date().toLocaleDateString("en-GB"),
                        status: "pending" as OrderStatus,
                        total: orderItems.reduce(
                            (sum, item) => sum + item.price * item.quantity,
                            0
                        ),
                        items: orderItems
                    }
                };
            }
        },
        advanceOrderStatus: (state, action: PayloadAction<string>) => {
            const order = state.items.find((item) => item.id === action.payload);
            if (!order) return;

            if (order.status === 'pending') {
                order.status = 'processing';
            } else if (order.status === 'processing') {
                order.status = 'shipping';
            } else if (order.status === 'shipping') {
                order.status = 'completed';
            }
        },

        cancelOrder: (state, action: PayloadAction<string>) => {
            const order = state.items.find((item) => item.id === action.payload);

            if (order && order.status === "pending") {
                order.status = "cancelled";
            }
        }
    }
});

export const { placeOrder, advanceOrderStatus, cancelOrder } = OrdersSlice.actions;



export default OrdersSlice.reducer;