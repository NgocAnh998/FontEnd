import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Promotion {
    id: string;
    name: string;
    code: string;
    kind: string;
    discount: number;
    minimum: number;
    usage: string;
    start: string;
    end: string;
    status: string;
}

const initialState: Promotion[] = [{"id": "1", "name": "Welcome Discount", "code": "WELCOME10", "kind": "Percentage", "discount": 10, "minimum": 100000, "usage": "250 / 500", "start": "2026-11-01", "end": "2026-11-30", "status": "Active"},
    {"id": "2", "name": "Handmade Special", "code": "HANDMADE20", "kind": "Percentage", "discount": 20, "minimum": 200000, "usage": "100 / 200", "start": "2026-11-15", "end": "2026-12-15", "status": "Active"},
    {"id": "3", "name": "Free Shipping", "code": "FREESHIP", "kind": "Free Shipping", "discount": 30000, "minimum": 150000, "usage": "400 / 400", "start": "2026-10-01", "end": "2026-10-31", "status": "Expired"},
    {"id": "4", "name": "New Year Sale", "code": "NEWYEAR15", "kind": "Fixed Amount", "discount": 50000, "minimum": 300000, "usage": "0 / 300", "start": "2026-12-01", "end": "2026-12-31", "status": "Scheduled"}];

const slice = createSlice({
    name: 'promotion',
    initialState,
    reducers: {
        addPromotion: (state, action: PayloadAction<Promotion>) => { state.push(action.payload); },
        updatePromotion: (state, action: PayloadAction<Promotion>) => {
            const index = state.findIndex(item => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deletePromotion: (state, action: PayloadAction<string>) => state.filter(item => item.id !== action.payload)
    }
});

export const { addPromotion, updatePromotion, deletePromotion } = slice.actions;
export default slice.reducer;
