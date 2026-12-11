import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { deleteProduct } from './ProductListSlice';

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

const initialState: Review[] = [
    { id: "RV001", customer: "Nguyen Van An", product: "Vòng Tay Macrame Đính Đá Phong Thủy", productId: "p4", rating: 5, comment: "Vòng tay rất đẹp, đá đính chắc chắn và đeo rất vừa tay.", date: "2026-11-20", status: "Published" },
    { id: "RV002", customer: "Tran Thi Binh", product: "Gấu Bông Len Amigurumi Móc Khóa", productId: "p2", rating: 4, comment: "Gấu bông đáng yêu, đường móc len đều và gọn.", date: "2026-11-21", status: "Pending" },
    { id: "RV003", customer: "Le Van Cuong", product: "Nến Thơm Tinh Dầu Thiên Nhiên Hoa Hồng", productId: "p5", rating: 2, comment: "Giao hàng chậm hơn dự kiến, mùi hương hơi nhẹ.", date: "2026-11-22", status: "Reported" },
    { id: "RV004", customer: "Pham Thi Dung", product: "Cốc Gốm Sứ Thủ Công Vẽ Hoa Nổi", productId: "p3", rating: 5, comment: "Cốc gốm làm rất tỉ mỉ, hoa nổi nhìn rất tinh tế.", date: "2026-11-23", status: "Published" },
    { id: "RV005", customer: "Nguyen Van An", product: "Túi Xách Len Handmade Móc Tay Vintage", productId: "p1", rating: 5, comment: "Túi len bền đẹp, đựng được nhiều đồ, rất đúng với mô tả.", date: "2026-11-24", status: "Published" },
    { id: "RV006", customer: "Tran Thi Binh", product: "Túi Xách Len Handmade Móc Tay Vintage", productId: "p1", rating: 4, comment: "Màu len đẹp, giao hàng nhanh. Quai túi hơi mềm.", date: "2026-11-25", status: "Published" },
    { id: "RV007", customer: "Pham Thi Dung", product: "Khăn Choàng Cổ Len Dệt Kim Tay", productId: "p6", rating: 5, comment: "Khăn mềm và ấm, đan rất đều tay.", date: "2026-11-26", status: "Published" },
    { id: "RV008", customer: "Le Van Cuong", product: "Vòng Tay Macrame Đính Đá Phong Thủy", productId: "p4", rating: 4, comment: "Vòng tay đẹp nhưng dây hơi chặt lúc mới đeo.", date: "2026-11-27", status: "Published" }
];

const slice = createSlice({
    name: 'review',
    initialState,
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
                    status: 'Pending'
                } as Review
            })
        },
        approveReview: (state, action: PayloadAction<string>) => {
            const item = state.find(item => item.id === action.payload);
            if (item && item.status === 'Pending') { item.status = 'Published'; }
        },
        hideReview: (state, action: PayloadAction<string>) => {
            const item = state.find(item => item.id === action.payload);
            if (item && item.status !== 'Hidden') { item.status = 'Hidden'; }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(deleteProduct, (state, action) =>
            state.filter((review) => review.productId !== action.payload)
        );
    }
});

export const { addReview, approveReview, hideReview } = slice.actions;
export default slice.reducer;