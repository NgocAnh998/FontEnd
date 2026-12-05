import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ToastType = "success" | "danger" | "warning" | "info";

export interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastState {
    items: Toast[];
}

const initialState: ToastState = {
    items: []
};

let nextId = 1;

const ToastSlice = createSlice({
    name: "toast",
    initialState,
    reducers: {
        showToast: {
            reducer: (state, action: PayloadAction<Toast>) => {
                state.items.push(action.payload);
            },
            prepare: (message: string, type: ToastType = "success") => ({
                payload: { id: nextId++, message, type }
            })
        },

        hideToast: (state, action: PayloadAction<number>) => {
            state.items = state.items.filter(
                (toast) => toast.id !== action.payload
            );
        }
    }
});

export const { showToast, hideToast } = ToastSlice.actions;

export default ToastSlice.reducer;