import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Payment {
    id: string;
    orderId: string;
    customer: string;
    method: string;
    amount: number;
    date: string;
    status: string;
    refund: string;
}

const initialState: Payment[] = [{"id": "TXN001", "orderId": "#ORD001", "customer": "Nguyen Van An", "method": "Bank Transfer", "amount": 550000, "date": "2026-11-20", "status": "Paid", "refund": "None"},
    {"id": "TXN002", "orderId": "#ORD002", "customer": "Tran Thi Binh", "method": "E-wallet", "amount": 320000, "date": "2026-11-21", "status": "Pending", "refund": "None"},
    {"id": "TXN003", "orderId": "#ORD003", "customer": "Le Van Cuong", "method": "Cash on Delivery", "amount": 750000, "date": "2026-11-22", "status": "Paid", "refund": "Requested"},
    {"id": "TXN004", "orderId": "#ORD004", "customer": "Pham Thi Dung", "method": "Bank Transfer", "amount": 180000, "date": "2026-11-23", "status": "Failed", "refund": "None"}];

const slice = createSlice({
    name: 'payment',
    initialState,
    reducers: {
        refundPayment: (state, action: PayloadAction<string>) => {
            const item = state.find(item => item.id === action.payload);
            if (item && item.status === 'Paid' && item.refund === 'Requested') { item.status = 'Refunded'; item.refund = 'Refunded'; }
        }
    }
});

export const { refundPayment } = slice.actions;
export default slice.reducer;
