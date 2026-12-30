import axios from 'axios';
import { useEffect, useState } from 'react';

const API_URL = 'https://api.frameone.net/query-acpr-v4';

// Runs a query whenever its parameters change, or nothing when params is null.
// While the next result loads, data is still the previous one and isLoading is true.
export const useApi = (params) => {
    const key = JSON.stringify(params);
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<any>({});

    useEffect(() => {
        const request = JSON.parse(key);
        if (!request) {
            return;
        }

        const controller = new AbortController();
        axios(API_URL, {params: request, signal: controller.signal})
            .then(response => setResult({key, attempt, data: response.data}))
            .catch(error => {
                if (axios.isCancel(error)) {
                    return;
                }
                // API errors are a plain string
                const message = error.response?.data;
                setResult({
                    key,
                    attempt,
                    error: typeof message === 'string' && message ? message : 'Could not load the data, please try again'
                });
            });

        return () => controller.abort();
    }, [key, attempt]);

    const isLoading = params !== null && (result.key !== key || result.attempt !== attempt);

    return {
        data: params === null ? undefined : result.data,
        error: isLoading ? undefined : result.error,
        isLoading,
        retry: () => setAttempt(attempt + 1)
    };
}
