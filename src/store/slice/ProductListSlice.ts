import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../../types/product";
import { products } from "../../data/products";

const ProductListSlice = createSlice({
    initialState: products as Product[],
    name: "products",
    reducers: {
        load: (_state, action: PayloadAction<Product[]>) => {
            return action.payload;
        },

        addProduct: (state, action: PayloadAction<Product>) => {
            state.push(action.payload);
        },

        updateProduct: (state, action: PayloadAction<Product>) => {
            const index = state.findIndex(
                (product) => product.id === action.payload.id
            );

            if (index !== -1) {
                state[index] = action.payload;
            }
        },

        deleteProduct: (state, action: PayloadAction<string>) => {
            return state.filter((product) => product.id !== action.payload);
        }
    }
});

export const { load, addProduct, updateProduct, deleteProduct } =
    ProductListSlice.actions;

export default ProductListSlice.reducer;