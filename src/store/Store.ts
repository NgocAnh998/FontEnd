import { combineReducers, configureStore } from "@reduxjs/toolkit";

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
import addressesReducer from "./slice/AddressesSlice";
import vouchersReducer from "./slice/VouchersSlice";
import messagesReducer from "./slice/MessagesSlice";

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
    category: categoryReducer,
    addresses: addressesReducer,
    vouchers: vouchersReducer,
    messages: messagesReducer
});

export const store = configureStore({
    reducer: rootReducer
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;