import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "../../types/product";

export type OrderStatus = "pending" | "shipping" | "completed" | "cancelled";

export interface Order {
    id: string;
    items: CartItem[];
    total: number;
    createdAt: string;
    status: OrderStatus;
}

interface OrdersState {
    items: Order[];
}

const initialState: OrdersState = {
    items: []
};

const OrdersSlice = createSlice({
    name: "orders",
    initialState,
    reducers: {
        placeOrder: {
            reducer: (state, action: PayloadAction<Order>) => {
                state.items.unshift(action.payload);
            },
            prepare: (items: CartItem[]) => ({
                payload: {
                    id: `DH${Date.now()}`,
                    items,
                    total: items.reduce(
                        (sum, item) => sum + item.price * item.quantity,
                        0
                    ),
                    createdAt: new Date().toISOString(),
                    status: "pending" as OrderStatus
                }
            })
        },

        cancelOrder: (state, action: PayloadAction<string>) => {
            const order = state.items.find((item) => item.id === action.payload);

            if (order && order.status === "pending") {
                order.status = "cancelled";
            }
        }
    }
});

export const { placeOrder, cancelOrder } = OrdersSlice.actions;

export default OrdersSlice.reducer;