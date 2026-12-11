import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../../types/product";
import { api } from "../api.ts";

export const fetchProducts = createAsyncThunk<Product[]>(
    "products/fetchProducts",
    async () => {
        const response = await api.get<Product[]>("/products");
        return response.data;
    }
);

const ProductListSlice = createSlice({
    initialState: [] as Product[],
    name: "products",
    reducers: {
        load: (_state, action: PayloadAction<Product[]>) => action.payload,
        addProduct: (state, action: PayloadAction<Product>) => {
            state.push(action.payload);
        },
        updateProduct: (state, action: PayloadAction<Product>) => {
            const index = state.findIndex((product) => product.id === action.payload.id);
            if (index !== -1) state[index] = action.payload;
        },
        deleteProduct: (state, action: PayloadAction<string>) =>
            state.filter((product) => product.id !== action.payload)
    },
    extraReducers: (builder) => {
        builder.addCase(fetchProducts.fulfilled, (_state, action) => action.payload);
    }
});

export const { load, addProduct, updateProduct, deleteProduct } = ProductListSlice.actions;
export default ProductListSlice.reducer;
