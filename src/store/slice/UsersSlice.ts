import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AdminUserRecord {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    gender: 'male' | 'female' | 'other' | '';
    address: string;
    role: 'admin' | 'customer';
    orderCount: number;
    totalSpent: number;
    registeredAt: string;
    lastLogin: string;
    verified: boolean;
    status: 'active' | 'locked';
}

const initialState: AdminUserRecord[] = [
    {
        id: '1', fullName: 'Nguyen Van An', email: 'an@gmail.com',
        phone: '0901234567', gender: 'male', address: 'Quận 1, TP.HCM',
        role: 'admin', orderCount: 12, totalSpent: 15000000,
        registeredAt: '2026-01-10', lastLogin: '2026-11-20',
        verified: true, status: 'active'
    },
    {
        id: '2', fullName: 'Tran Thi Binh', email: 'binh@gmail.com',
        phone: '0912345678', gender: 'female', address: 'Quận 3, TP.HCM',
        role: 'customer', orderCount: 8, totalSpent: 8500000,
        registeredAt: '2026-02-15', lastLogin: '2026-11-20',
        verified: true, status: 'active'
    },
    {
        id: '3', fullName: 'Le Van Cuong', email: 'cuong@gmail.com',
        phone: '0923456789', gender: 'male', address: 'Thủ Đức, TP.HCM',
        role: 'customer', orderCount: 3, totalSpent: 3200000,
        registeredAt: '2026-03-20', lastLogin: '2026-10-15',
        verified: false, status: 'locked'
    },
    {
        id: '4', fullName: 'Pham Thi Dung', email: 'dung@gmail.com',
        phone: '0934567890', gender: 'female', address: 'Bình Thạnh, TP.HCM',
        role: 'customer', orderCount: 15, totalSpent: 22000000,
        registeredAt: '2026-04-05', lastLogin: '2026-11-21',
        verified: true, status: 'active'
    }
];

const usersSlice = createSlice({
    name: 'users',
    initialState,
    reducers: {
        addUser: (state, action: PayloadAction<AdminUserRecord>) => {
            state.push(action.payload);
        },

        updateUser: (state, action: PayloadAction<AdminUserRecord>) => {
            const index = state.findIndex((user) => user.id === action.payload.id);

            if (index !== -1) {
                state[index] = action.payload;
            }
        },

        deleteUser: (state, action: PayloadAction<string>) => {
            return state.filter((user) => user.id !== action.payload);
        }
    }
});

export const { addUser, updateUser, deleteUser } = usersSlice.actions;
export default usersSlice.reducer;