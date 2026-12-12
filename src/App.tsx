import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";

import { router } from "./route/Router.tsx";
import { useAppDispatch } from "./store/hooks";

import { fetchProducts } from "./store/slice/ProductListSlice";
import { fetchCategories } from "./store/slice/CategorySlice";
import { fetchInventory } from "./store/slice/InventorySlice";
import { fetchUsers } from "./store/slice/UsersSlice";
import { fetchOrders } from "./store/slice/OrdersSlice";
import { fetchPayments } from "./store/slice/PaymentSlice";
import { fetchPromotions } from "./store/slice/PromotionSlice";
import { fetchShipping } from "./store/slice/ShippingSlice";
import { fetchReviews } from "./store/slice/ReviewSlice";
import { fetchSupport } from "./store/slice/SupportSlice";
import { fetchAddresses } from "./store/slice/AddressesSlice";
import { fetchVouchers } from "./store/slice/VouchersSlice";
import { fetchMessagesData } from "./store/slice/MessagesSlice";

function App() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(fetchProducts());
        dispatch(fetchCategories());
        dispatch(fetchInventory());
        dispatch(fetchUsers());
        dispatch(fetchOrders());
        dispatch(fetchPayments());
        dispatch(fetchPromotions());
        dispatch(fetchShipping());
        dispatch(fetchReviews());
        dispatch(fetchSupport());
        dispatch(fetchAddresses());
        dispatch(fetchVouchers());
        dispatch(fetchMessagesData());
    }, [dispatch]);

    return <RouterProvider router={router} />;
}

export default App;