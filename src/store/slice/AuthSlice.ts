import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { deleteUser, updateUser } from "./UsersSlice";

interface AuthState {
    userId: string | null;
    isAuthenticated: boolean;
}

const initialState: AuthState = {
    userId: null,
    isAuthenticated: false
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        // Đăng nhập thành công
        loginSuccess: (state, action: PayloadAction<string>) => {
            state.userId = action.payload;
            state.isAuthenticated = true;
        },

        // Đăng xuất
        logout: (state) => {
            state.userId = null;
            state.isAuthenticated = false;
        },

        // Khôi phục phiên đăng nhập đã được kiểm tra
        restoreSession: (state, action: PayloadAction<string | null>) => {
            state.userId = action.payload;
            state.isAuthenticated = action.payload !== null;
        }
    },

    extraReducers: (builder) => {
        // Đăng xuất nếu tài khoản hiện tại bị xóa
        builder.addCase(deleteUser, (state, action) => {
            if (state.userId === action.payload) {
                state.userId = null;
                state.isAuthenticated = false;
            }
        });

        // Đăng xuất nếu tài khoản hiện tại bị khóa
        builder.addCase(updateUser, (state, action) => {
            if (state.userId === action.payload.id && action.payload.status === "locked") {
                state.userId = null;
                state.isAuthenticated = false;
            }
        });
    }
});

export const { loginSuccess, logout, restoreSession } = authSlice.actions;

export default authSlice.reducer;