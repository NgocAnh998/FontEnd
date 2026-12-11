import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "../../types/product";
import { api } from "../api.ts";

export type OrderStatus = "pending" | "processing" | "shipping" | "completed" | "cancelled";

export interface OrderItem {
    name: string;
    image: string;
    price: number;
    quantity: number;
}

export interface Order {
    id: string;
    userId?: string;
    date: string;
    status: OrderStatus;
    total: number;
    items: OrderItem[];
}

interface OrdersState {
    items: Order[];
}

export const fetchOrders = createAsyncThunk<Order[]>(
    "orders/fetchOrders",
    async () => {
        const response = await api.get<Order[]>("/orders");
        return response.data;
    }
);

const initialState: OrdersState = { items: [] };

const OrdersSlice = createSlice({
    name: "orders",
    initialState,
    reducers: {
        placeOrder: {
            reducer: (state, action: PayloadAction<Order>) => {
                state.items.unshift(action.payload);
            },
            prepare: (items: CartItem[], userId: string) => {
                const orderItems: OrderItem[] = items.map((item) => ({
                    name: item.name,
                    image: item.image,
                    price: item.price,
                    quantity: item.quantity
                }));

                return {
                    payload: {
                        id: `HD${Date.now()}`,
                        userId,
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

            if (order.status === "pending") order.status = "processing";
            else if (order.status === "processing") order.status = "shipping";
            else if (order.status === "shipping") order.status = "completed";
        },
        cancelOrder: (state, action: PayloadAction<string>) => {
            const order = state.items.find((item) => item.id === action.payload);
            if (order && order.status === "pending") order.status = "cancelled";
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchOrders.fulfilled, (state, action) => {
            state.items = action.payload;
        });
    }
});

export const { placeOrder, advanceOrderStatus, cancelOrder } = OrdersSlice.actions;
export default OrdersSlice.reducer;
