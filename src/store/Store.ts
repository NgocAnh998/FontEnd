import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER
} from "redux-persist";
import storage from "redux-persist/es/storage";

import ProductListSlice from "./slice/ProductListSlice";
import WishlistSlice from "./slice/WishlistSlice";
import CartSlice from "./slice/CartSlice";
import ToastSlice from "./slice/ToastSlice";
import OrdersSlice from "./slice/OrdersSlice";

const rootReducer = combineReducers({
    products: ProductListSlice,
    wishlist: WishlistSlice,
    cart: CartSlice,
    orders: OrdersSlice,
    toast: ToastSlice
});

const persistConfig = {
    key: "root-v2",
    storage,
    whitelist: ["wishlist", "cart", "orders"]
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