import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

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

const initialState: Shipping[] = [{"id": "SHP001", "orderId": "#ORD001", "customer": "Nguyen Van An", "carrier": "Giao Hàng Nhanh", "tracking": "GHN2026001", "fee": 25000, "expected": "2026-11-25", "status": "In Transit"},
    {"id": "SHP002", "orderId": "#ORD002", "customer": "Tran Thi Binh", "carrier": "Viettel Post", "tracking": "VTP2026002", "fee": 30000, "expected": "2026-11-26", "status": "Preparing"},
    {"id": "SHP003", "orderId": "#ORD003", "customer": "Le Van Cuong", "carrier": "Giao Hàng Tiết Kiệm", "tracking": "GHTK2026003", "fee": 20000, "expected": "2026-11-23", "status": "Delivered"},
    {"id": "SHP004", "orderId": "#ORD004", "customer": "Pham Thi Dung", "carrier": "Viettel Post", "tracking": "VTP2026004", "fee": 35000, "expected": "2026-11-27", "status": "Failed"}];

const slice = createSlice({
    name: 'shipping',
    initialState,
    reducers: {
        updateShipping: (state, action: PayloadAction<Shipping>) => {
            const index = state.findIndex(item => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        }
    }
});

export const { updateShipping } = slice.actions;
export default slice.reducer;
