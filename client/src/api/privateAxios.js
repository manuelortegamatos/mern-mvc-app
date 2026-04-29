//privateAxios.js
import axios from 'axios';
import { getToken, clearToken,setToken} from '../store/authStore.js';

const API_URL=import.meta.env.VITE_API_URL;
// Shared lock
let refreshPromise = null;

const refreshAccessTokenRequest = async () => {
    const response = await axios.post(
        `${API_URL}/api/refresh`, 
        {},
        {withCredentials: true }
    );          
    const { accessToken } = response.data;
    setToken(accessToken);
    return accessToken;
}

// This instance is for requests that need a token
const privateAxios = axios.create({
    baseURL: API_URL,
    withCredentials: true, // Crucial for sending the Refresh token cookie
});

// 1. Request Interceptor: Attach the token to every outgoing call
privateAxios.interceptors.request.use(
    (config) => {
        const token = getToken();
        if(token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    },
    (error) => Promise.reject(error)
);

// 2. Response Interceptor: Catch the 401 and refresh the token
privateAxios.interceptors.response.use(
    (response)=> response, // If request succeeds, just return it
    async(error) =>{
        if(!error.config) return Promise.reject(error); // If there's no config, we can't retry
        const originalRequest = error.config;
        const isRefreshRequest = originalRequest.url?.endsWith('/refresh');

        if(originalRequest._retry) return Promise.reject(error); // Avoid infinite loops

        const status = error.response?.status;
        if (!status) return Promise.reject(error); // If there's no status, it's a network error or something else
        // If error is 401 and we haven't tried to refresh yet
        if(status === 401 && !originalRequest._retry && !isRefreshRequest){ 
            // Avoid infinite loop and only try if we have a token to refresh
            originalRequest._retry = true; // Mark the request as "retrying"

            try{            
                // Inside your interceptor response error block:
                if (!refreshPromise) {
                    refreshPromise = refreshAccessTokenRequest()
                    .catch((err) => {
                        console.error("Token refresh failed:", err);
                        clearToken();
                        if(!window.__authLoggedOut) {
                            window.__authLoggedOut = true; // Prevent multiple logout events
                            window.dispatchEvent(new CustomEvent('unauthorized-access', { detail: { source: 'token-refresh' } }));
                        }   
                        throw err; // Propagate the error to be caught in the outer catch
                    })
                    .finally(() => {
                        refreshPromise = null; // Reset the promise after it's done
                    }); 
                }

                // Wait for the refresh to complete (or get the ongoing one)
                const newAccessToken = await refreshPromise; 
                // This will either resolve to the new token or throw if refresh failed

                // Update the original request with the new token
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return privateAxios(originalRequest); // Retry the original request with the new token
            }catch(err){
                //clearToken();
                //window.dispatchEvent(new Event('unauthorized-access'));
                return Promise.reject(err); // Reject with the refresh error
            }
        }
        return Promise.reject(error); // For other errors, just reject
    }
);

export default privateAxios;
