import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface Payment {
    id: string;
    orderId: string;
    customer: string;
    method: string;
    amount: number;
    date: string;
    status: string;
    refund: string;
}

export const fetchPayments = createAsyncThunk<Payment[]>(
    "payment/fetchPayments",
    async () => {
        const response = await api.get<Payment[]>("/payments");
        return response.data;
    }
);

const slice = createSlice({
    name: "payment",
    initialState: [] as Payment[],
    reducers: {
        refundPayment: (state, action: PayloadAction<string>) => {
            const item = state.find((item) => item.id === action.payload);
            if (item && item.status === "Paid" && item.refund === "Requested") {
                item.status = "Refunded";
                item.refund = "Refunded";
            }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchPayments.fulfilled, (_state, action) => action.payload);
    }
});

export const { refundPayment } = slice.actions;
export default slice.reducer;
