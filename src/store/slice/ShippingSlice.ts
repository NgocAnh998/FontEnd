import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface Shipping {
    id: string;
    orderId: string;
    customer: string;
    carrier: string;
    tracking: string;
    fee: number;
    expected: string;
    status: string;
    note?: string;
}

export const fetchShipping = createAsyncThunk<Shipping[]>(
    "shipping/fetchShipping",
    async () => {
        const response = await api.get<Shipping[]>("/shipping");
        return response.data;
    }
);

const slice = createSlice({
    name: "shipping",
    initialState: [] as Shipping[],
    reducers: {
        updateShipping: (state, action: PayloadAction<Shipping>) => {
            const index = state.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchShipping.fulfilled, (_state, action) => action.payload);
    }
});

export const { updateShipping } = slice.actions;
export default slice.reducer;
