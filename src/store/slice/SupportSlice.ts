import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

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

export const fetchSupport = createAsyncThunk<Support[]>(
    "support/fetchSupport",
    async () => {
        const response = await api.get<Support[]>("/support");
        return response.data;
    }
);

const slice = createSlice({
    name: "support",
    initialState: [] as Support[],
    reducers: {
        updateSupport: (state, action: PayloadAction<Support>) => {
            const index = state.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchSupport.fulfilled, (_state, action) => action.payload);
    }
});

export const { updateSupport } = slice.actions;
export default slice.reducer;
