import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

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

export const fetchPromotions = createAsyncThunk<Promotion[]>(
    "promotion/fetchPromotions",
    async () => {
        const response = await api.get<Promotion[]>("/promotions");
        return response.data;
    }
);

const slice = createSlice({
    name: "promotion",
    initialState: [] as Promotion[],
    reducers: {
        addPromotion: (state, action: PayloadAction<Promotion>) => { state.push(action.payload); },
        updatePromotion: (state, action: PayloadAction<Promotion>) => {
            const index = state.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deletePromotion: (state, action: PayloadAction<string>) =>
            state.filter((item) => item.id !== action.payload)
    },
    extraReducers: (builder) => {
        builder.addCase(fetchPromotions.fulfilled, (_state, action) => action.payload);
    }
});

export const { addPromotion, updatePromotion, deletePromotion } = slice.actions;
export default slice.reducer;
