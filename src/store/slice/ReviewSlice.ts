import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Review {
    id: string;
    customer: string;
    product: string;
    rating: number;
    comment: string;
    date: string;
    status: string;
}

const initialState: Review[] = [{"id": "RV001", "customer": "Nguyen Van An", "product": "Handmade Bracelet", "rating": 5, "comment": "Beautiful product and good quality.", "date": "2026-11-20", "status": "Published"},
    {"id": "RV002", "customer": "Tran Thi Binh", "product": "Knitted Teddy Bear", "rating": 4, "comment": "Very cute and carefully made.", "date": "2026-11-21", "status": "Pending"},
    {"id": "RV003", "customer": "Le Van Cuong", "product": "Scented Candle", "rating": 2, "comment": "Product arrived later than expected.", "date": "2026-11-22", "status": "Reported"},
    {"id": "RV004", "customer": "Pham Thi Dung", "product": "Wooden Photo Frame", "rating": 5, "comment": "Excellent handmade craftsmanship.", "date": "2026-11-23", "status": "Published"}];

const slice = createSlice({
    name: 'review',
    initialState,
    reducers: {
        approveReview: (state, action: PayloadAction<string>) => {
            const item = state.find(item => item.id === action.payload);
            if (item && item.status === 'Pending') { item.status = 'Published'; }
        },
        hideReview: (state, action: PayloadAction<string>) => {
            const item = state.find(item => item.id === action.payload);
            if (item && item.status !== 'Hidden') { item.status = 'Hidden'; }
        }
    }
});

export const { approveReview, hideReview } = slice.actions;
export default slice.reducer;
