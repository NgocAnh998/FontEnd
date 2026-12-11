import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./Store";

export const selectProducts = (state: RootState) => state.products;

export const selectWishlistIds = (state: RootState) => state.wishlist.items;

export const selectWishlistCount = (state: RootState) =>
    state.wishlist.items.length;

export const selectIsFavorite = (id: string) => (state: RootState) =>
    state.wishlist.items.includes(id);

export const selectProductById = (id?: string) => (state: RootState) =>
    state.products.find((product) => product.id === id);

export const selectFavoriteProducts = createSelector(
    [selectProducts, selectWishlistIds],
    (products, ids) => products.filter((product) => ids.includes(product.id))
);

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = createSelector([selectCartItems], (items) =>
    items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotal = createSelector([selectCartItems], (items) =>
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);
export const selectOrders = (state: RootState) => state.orders.items;

export const selectOrderCount = (state: RootState) => state.orders.items.length;

// Lấy danh sách người dùng
export const selectUsers = (state: RootState) => state.users;

// Lấy trạng thái xác thực
export const selectAuth = (state: RootState) => state.auth;

// Lấy ID người dùng đang đăng nhập
export const selectCurrentUserId = (state: RootState) => state.auth.userId;

// Lấy người dùng đang đăng nhập
export const selectCurrentUser = (state: RootState) => {
    if (!state.auth.isAuthenticated) {
        return null;
    }

    return state.users.find(
        (user) => user.id === state.auth.userId && user.status === "active"
    ) ?? null;
};

// Kiểm tra đã đăng nhập chưa
export const selectIsAuthenticated = (state: RootState) =>
    selectCurrentUser(state) !== null;

// Kiểm tra có phải Admin không
export const selectIsAdmin = (state: RootState) =>
    selectCurrentUser(state)?.role === "admin";

// Lấy danh sách đơn hàng của người dùng đang đăng nhập
export const selectMyOrders = createSelector(
    [selectOrders, selectCurrentUser],
    (orders, currentUser) => {
        if (!currentUser) {
            return [];
        }

        return orders.filter(
            (order) => order.userId === currentUser.id
        );
    }
);
export const selectCategories = (state: RootState) => state.category;

export const selectActiveCategories = createSelector(
    [selectCategories],
    (categories) => categories.filter((category) => category.status === "Active")
);

export const selectCategoriesWithCount = createSelector(
    [selectCategories, selectProducts],
    (categories, products) =>
        categories.map((category) => ({
            ...category,
            productCount: products.filter(
                (product) => product.category === category.name
            ).length
        }))
);

export const selectActiveCategoriesWithCount = createSelector(
    [selectCategoriesWithCount],
    (categories) => categories.filter((category) => category.status === "Active")
);
export const selectReviews = (state: RootState) => state.review;
