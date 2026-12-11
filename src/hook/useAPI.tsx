import {useEffect, useState} from "react";
import axios from "axios";

export default function useAPI(url: string) {
    const [data,setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch(url)
            .then(res => res.json())
            .then(json => {
                setData(json);
                setLoading(false);
            })
            .catch(err => {
                if(!axios.isCancel(err)) {
                    setData(null);
                    setError(err.message || "Lỗi khi gọi API");
                }
            })

    },[url])
    return {data,error,loading};
}