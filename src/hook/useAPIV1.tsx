import {useState, useEffect} from "react";
import axios from "axios";

export default function useAPIV1(url: string) {
    const [data,setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios(url)
            .then(res => {
                setData(res.data);
            })
            .catch(err => {
                if(!axios.isCancel(err)) {
                    setData(null);
                    setError(err.message || "Lỗi khi gọi API");
                }
            })
            .finally(() => setLoading(false));
    },[url])
    return {data,error,loading};

}