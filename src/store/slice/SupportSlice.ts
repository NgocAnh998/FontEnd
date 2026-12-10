import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Support {
    id: string;
    customer: string;
    subject: string;
    category: string;
    date: string;
    priority: string;
    status: string;
    note?: string;
}

const initialState: Support[] = [{"id": "TKT001", "customer": "Nguyen Van An", "subject": "Order delivery inquiry", "category": "Shipping", "date": "2026-11-20", "priority": "High", "status": "Open"},
    {"id": "TKT002", "customer": "Tran Thi Binh", "subject": "Payment confirmation", "category": "Payment", "date": "2026-11-21", "priority": "Medium", "status": "In Progress"},
    {"id": "TKT003", "customer": "Le Van Cuong", "subject": "Damaged handmade product", "category": "Product Quality", "date": "2026-11-22", "priority": "High", "status": "Open"},
    {"id": "TKT004", "customer": "Pham Thi Dung", "subject": "Return and refund request", "category": "Return and Refund", "date": "2026-11-23", "priority": "Low", "status": "Resolved"}];

const slice = createSlice({
    name: 'support',
    initialState,
    reducers: {
        updateSupport: (state, action: PayloadAction<Support>) => {
            const index = state.findIndex(item => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        }
    }
});

export const { updateSupport } = slice.actions;
export default slice.reducer;
