import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface Address {
    id: number;
    fullName: string;
    phone: string;
    province: string;
    district: string;
    ward: string;
    detail: string;
    type: string;
    isDefault: boolean;
}

export type AddressForm = Omit<Address, "id">;

export const fetchAddresses = createAsyncThunk<Address[]>(
    "addresses/fetchAddresses",
    async () => {
        const response = await api.get<Address[]>("/addresses");
        return response.data;
    }
);

const addressesSlice = createSlice({
    name: "addresses",
    initialState: [] as Address[],
    reducers: {
        addAddress: (state, action: PayloadAction<Address>) => {
            if (action.payload.isDefault) {
                state.forEach((address) => {
                    address.isDefault = false;
                });
            }

            state.push(action.payload);
        },

        updateAddress: (state, action: PayloadAction<Address>) => {
            const index = state.findIndex(
                (address) => address.id === action.payload.id
            );

            if (index === -1) return;

            if (action.payload.isDefault) {
                state.forEach((address) => {
                    address.isDefault = false;
                });
            }

            state[index] = action.payload;
        },

        setDefaultAddress: (state, action: PayloadAction<number>) => {
            state.forEach((address) => {
                address.isDefault = address.id === action.payload;
            });
        },

        deleteAddress: (state, action: PayloadAction<number>) =>
            state.filter((address) => address.id !== action.payload)
    },

    extraReducers: (builder) => {
        builder.addCase(
            fetchAddresses.fulfilled,
            (_state, action) => action.payload
        );
    }
});

export const {
    addAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress
} = addressesSlice.actions;

export default addressesSlice.reducer;