import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "../api.ts";

export interface AdminUserRecord {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    gender: "male" | "female" | "other" | "";
    address: string;
    role: "admin" | "customer";
    orderCount: number;
    totalSpent: number;
    registeredAt: string;
    lastLogin: string;
    verified: boolean;
    status: "active" | "locked";
}

export const fetchUsers = createAsyncThunk<AdminUserRecord[]>(
    "users/fetchUsers",
    async () => {
        const response = await api.get<AdminUserRecord[]>("/users");
        return response.data;
    }
);

const usersSlice = createSlice({
    name: "users",
    initialState: [] as AdminUserRecord[],
    reducers: {
        addUser: (state, action: PayloadAction<AdminUserRecord>) => {
            state.push(action.payload);
        },
        updateUser: (state, action: PayloadAction<AdminUserRecord>) => {
            const index = state.findIndex((user) => user.id === action.payload.id);
            if (index !== -1) state[index] = action.payload;
        },
        deleteUser: (state, action: PayloadAction<string>) =>
            state.filter((user) => user.id !== action.payload)
    },
    extraReducers: (builder) => {
        builder.addCase(fetchUsers.fulfilled, (_state, action) => action.payload);
    }
});

export const { addUser, updateUser, deleteUser } = usersSlice.actions;
export default usersSlice.reducer;
