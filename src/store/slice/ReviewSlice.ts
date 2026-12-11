import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { deleteProduct } from "./ProductListSlice.ts";
import { api } from "../api.ts";

export interface Review {
    id: string;
    customer: string;
    product: string;
    productId?: string;
    rating: number;
    comment: string;
    date: string;
    status: string;
}

export interface NewReviewInput {
    productId: string;
    product: string;
    customer: string;
    rating: number;
    comment: string;
}

export const fetchReviews = createAsyncThunk<Review[]>(
    "review/fetchReviews",
    async () => {
        const response = await api.get<Review[]>("/reviews");
        return response.data;
    }
);

const slice = createSlice({
    name: "review",
    initialState: [] as Review[],
    reducers: {
        addReview: {
            reducer: (state, action: PayloadAction<Review>) => {
                state.unshift(action.payload);
            },
            prepare: (input: NewReviewInput) => ({
                payload: {
                    id: `RV${Date.now()}`,
                    ...input,
                    date: new Date().toISOString().slice(0, 10),
                    status: "Pending"
                } as Review
            })
        },
        approveReview: (state, action: PayloadAction<string>) => {
            const item = state.find((item) => item.id === action.payload);
            if (item && item.status === "Pending") item.status = "Published";
        },
        hideReview: (state, action: PayloadAction<string>) => {
            const item = state.find((item) => item.id === action.payload);
            if (item && item.status !== "Hidden") item.status = "Hidden";
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchReviews.fulfilled, (_state, action) => action.payload)
            .addCase(deleteProduct, (state, action) =>
                state.filter((review) => review.productId !== action.payload)
            );
    }
});

export const { addReview, approveReview, hideReview } = slice.actions;
export default slice.reducer;
