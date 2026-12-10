import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
    persistReducer,
    persistStore,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER
} from "redux-persist";
import storage from "redux-persist/es/storage";

import productsReducer from "./slice/ProductListSlice";
import wishlistReducer from "./slice/WishlistSlice";
import cartReducer from "./slice/CartSlice";
import ordersReducer from "./slice/OrdersSlice";
import toastReducer from "./slice/ToastSlice";
import usersReducer from "./slice/UsersSlice";

import inventoryReducer from "./slice/InventorySlice";
import paymentReducer from "./slice/PaymentSlice";
import shippingReducer from "./slice/ShippingSlice";
import promotionReducer from "./slice/PromotionSlice";
import reviewReducer from "./slice/ReviewSlice";
import supportReducer from "./slice/SupportSlice";
import categoryReducer from "./slice/CategorySlice";
import authReducer from "./slice/AuthSlice";

// Tên bên trái là tên mà component dùng khi đọc state.
// Ví dụ: state.category, state.inventory, state.orders.items.
const rootReducer = combineReducers({
    auth: authReducer,
    products: productsReducer,
    wishlist: wishlistReducer,
    cart: cartReducer,
    orders: ordersReducer,
    toast: toastReducer,
    users: usersReducer,
    inventory: inventoryReducer,
    payment: paymentReducer,
    shipping: shippingReducer,
    promotion: promotionReducer,
    review: reviewReducer,
    support: supportReducer,
    category: categoryReducer
});

// Lưu các nhánh dữ liệu này vào trình duyệt để dùng lại sau khi F5.
const persistConfig = {
    key: "root-v2",
    storage,
    whitelist: [
        "auth",
        "products",
        "wishlist",
        "cart",
        "orders",
        "users",
        "inventory",
        "payment",
        "shipping",
        "promotion",
        "review",
        "support",
        "category"
    ]
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER]
            }
        })
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;