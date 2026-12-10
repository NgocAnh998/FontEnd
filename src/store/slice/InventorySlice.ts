import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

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

const initialState: Inventory[] = [{"id": "1", "product": "Handmade Beaded Bracelet", "sku": "HB-001", "category": "Handmade Jewelry", "quantity": 150, "minimum": 30, "location": "A1-01", "status": "In Stock"},
    {"id": "2", "product": "Knitted Teddy Bear", "sku": "KT-002", "category": "Knitted Products", "quantity": 12, "minimum": 20, "location": "A1-02", "status": "Low Stock"},
    {"id": "3", "product": "Handmade Scented Candle", "sku": "SC-003", "category": "Home Decoration", "quantity": 0, "minimum": 15, "location": "B1-01", "status": "Out of Stock"},
    {"id": "4", "product": "Wooden Photo Frame", "sku": "WF-004", "category": "Home Decoration", "quantity": 65, "minimum": 20, "location": "B1-02", "status": "In Stock"}];

const slice = createSlice({
    name: 'inventory',
    initialState,
    reducers: {
        addInventory: (state, action: PayloadAction<Inventory>) => { state.push(action.payload); },
        updateInventory: (state, action: PayloadAction<Inventory>) => {
            const index = state.findIndex(item => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deleteInventory: (state, action: PayloadAction<string>) => state.filter(item => item.id !== action.payload)
    }
});

export const { addInventory, updateInventory, deleteInventory } = slice.actions;
export default slice.reducer;
