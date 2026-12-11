import {RouterProvider} from "react-router-dom";
 import {router} from "./route/Router.tsx";
import { useAppDispatch } from "./store/hooks";
import { fetchProducts } from "./store/slice/ProductListSlice";
import { useEffect } from "react";

function App() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(fetchProducts());
    }, [dispatch]);


    return (
        <RouterProvider router={router}/>
    )
}

export default App