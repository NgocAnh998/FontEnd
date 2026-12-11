import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface Inventory {
    id: string;
    product: string;
    sku: string;
    category: string;
    quantity: number;
    minimum: number;
    location: string;
    status: string;
}

export const fetchInventory = createAsyncThunk<Inventory[]>(
    "inventory/fetchInventory",
    async () => {
        const response = await api.get<Inventory[]>("/inventory");
        return response.data;
    }
);

const slice = createSlice({
    name: "inventory",
    initialState: [] as Inventory[],
    reducers: {
        addInventory: (state, action: PayloadAction<Inventory>) => { state.push(action.payload); },
        updateInventory: (state, action: PayloadAction<Inventory>) => {
            const index = state.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deleteInventory: (state, action: PayloadAction<string>) =>
            state.filter((item) => item.id !== action.payload)
    },
    extraReducers: (builder) => {
        builder.addCase(fetchInventory.fulfilled, (_state, action) => action.payload);
    }
});

export const { addInventory, updateInventory, deleteInventory } = slice.actions;
export default slice.reducer;
