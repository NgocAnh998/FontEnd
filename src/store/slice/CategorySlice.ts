import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Category {
    id: string;
    name: string;
    description: string;
    productCount: number;
    created: string;
    status: string;
}

const initialState: Category[] = [
    { id: "CAT001", name: "Phụ kiện", description: "Túi xách, khăn choàng và phụ kiện thủ công.", productCount: 2, created: "2026-01-10", status: "Active" },
    { id: "CAT002", name: "Đồ chơi", description: "Gấu bông len và đồ chơi handmade.", productCount: 1, created: "2026-02-15", status: "Active" },
    { id: "CAT003", name: "Đồ gốm", description: "Cốc, bát và bình gốm làm thủ công.", productCount: 1, created: "2026-03-20", status: "Active" },
    { id: "CAT004", name: "Trang sức", description: "Vòng tay, dây chuyền và trang sức handmade.", productCount: 1, created: "2026-04-05", status: "Active" },
    { id: "CAT005", name: "Trang trí", description: "Nến thơm, khung ảnh và đồ trang trí nhà cửa.", productCount: 1, created: "2026-05-12", status: "Active" }
];

const slice = createSlice({
    name: 'category',
    initialState,
    reducers: {
        addCategory: (state, action: PayloadAction<Category>) => { state.push(action.payload); },
        updateCategory: (state, action: PayloadAction<Category>) => {
            const index = state.findIndex(item => item.id === action.payload.id);
            if (index >= 0) state[index] = action.payload;
        },
        deleteCategory: (state, action: PayloadAction<string>) => state.filter(item => item.id !== action.payload)
    }
});

export const { addCategory, updateCategory, deleteCategory } = slice.actions;
export default slice.reducer;