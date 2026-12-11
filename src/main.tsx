import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import "./App.css";
import App from "./App";

import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./store/Store";
import { restoreSession } from "./store/slice/AuthSlice";
import { selectCurrentUser } from "./store/selectors";

// Kiểm tra phiên sau khi Redux Persist khôi phục dữ liệu
function checkSession() {
    const state = store.getState();
    const user = selectCurrentUser(state);

    store.dispatch(restoreSession(user?.id ?? null));
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider store={store}>
            <PersistGate loading={null} persistor={persistor} onBeforeLift={checkSession}>
                <App />
            </PersistGate>
        </Provider>
    </StrictMode>
);