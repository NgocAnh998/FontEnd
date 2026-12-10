import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Category {
    id: string;
    name: string;
    description: string;
    productCount: number;
    created: string;
    status: string;
}

const initialState: Category[] = [{"id": "CAT001", "name": "Handmade Jewelry", "description": "Bracelets, necklaces and handmade accessories.", "productCount": 35, "created": "2026-01-10", "status": "Active"},
    {"id": "CAT002", "name": "Knitted Products", "description": "Knitted dolls, bags and handmade clothes.", "productCount": 28, "created": "2026-02-15", "status": "Active"},
    {"id": "CAT003", "name": "Home Decoration", "description": "Handmade candles, frames and ornaments.", "productCount": 42, "created": "2026-03-20", "status": "Active"},
    {"id": "CAT004", "name": "Handmade Pottery", "description": "Handmade ceramic cups, bowls and vases.", "productCount": 15, "created": "2026-04-05", "status": "Hidden"},
    {"id": "CAT005", "name": "Handmade Bags", "description": "Handcrafted fabric bags and accessories.", "productCount": 20, "created": "2026-05-12", "status": "Active"}];

const slice = createSlice({
    name: 'category',
    initialState,
    reducers: {
        addCategory: (state, action: PayloadAction<Category>) => { state.push(action.payload); },
        updateCategory: (state, action: PayloadAction<Category>) => {
            const index = state.findIndex(item => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deleteCategory: (state, action: PayloadAction<string>) => state.filter(item => item.id !== action.payload)
    }
});

export const { addCategory, updateCategory, deleteCategory } = slice.actions;
export default slice.reducer;
