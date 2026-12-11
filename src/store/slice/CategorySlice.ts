import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api";

export interface Category {
    id: string;
    name: string;
    description: string;
    productCount: number;
    created: string;
    status: string;
}

export const fetchCategories = createAsyncThunk<Category[]>(
    "category/fetchCategories",
    async () => {
        const response = await api.get<Category[]>("/categories");
        return response.data;
    }
);

const slice = createSlice({
    name: "category",
    initialState: [] as Category[],
    reducers: {
        addCategory: (state, action: PayloadAction<Category>) => { state.push(action.payload); },
        updateCategory: (state, action: PayloadAction<Category>) => {
            const index = state.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deleteCategory: (state, action: PayloadAction<string>) =>
            state.filter((item) => item.id !== action.payload)
    },
    extraReducers: (builder) => {
        builder.addCase(fetchCategories.fulfilled, (_state, action) => action.payload);
    }
});

export const { addCategory, updateCategory, deleteCategory } = slice.actions;
export default slice.reducer;
