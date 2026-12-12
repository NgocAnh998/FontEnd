import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface Voucher {
    id: number;
    code: string;
    title: string;
    description: string;
    discount: string;
    minOrder: number;
    maxDiscount: number;
    expiry: string;
    status: string;
    type: string;
}

export const fetchVouchers = createAsyncThunk<Voucher[]>(
    "vouchers/fetchVouchers",
    async () => {
        const response = await api.get<Voucher[]>("/vouchers");
        return response.data;
    }
);

const vouchersSlice = createSlice({
    name: "vouchers",
    initialState: [] as Voucher[],

    reducers: {
        addVoucher: (state, action: PayloadAction<Voucher>) => {
            state.push(action.payload);
        },

        updateVoucher: (state, action: PayloadAction<Voucher>) => {
            const index = state.findIndex(
                (voucher) => voucher.id === action.payload.id
            );

            if (index !== -1) {
                state[index] = action.payload;
            }
        },

        deleteVoucher: (state, action: PayloadAction<number>) =>
            state.filter((voucher) => voucher.id !== action.payload)
    },

    extraReducers: (builder) => {
        builder.addCase(
            fetchVouchers.fulfilled,
            (_state, action) => action.payload
        );
    }
});

export const {
    addVoucher,
    updateVoucher,
    deleteVoucher
} = vouchersSlice.actions;

export default vouchersSlice.reducer;