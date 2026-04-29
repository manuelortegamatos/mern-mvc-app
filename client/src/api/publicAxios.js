// src/api/publicAxios.js
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const publicAxios = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  /*headers: {
    'Content-Type': 'application/json',
  },*/
});

//Optional: loggin for debugging
publicAxios.interceptors.request.use((config) => {
  console.log('Request:', config);
  return config;
}); 

publicAxios.interceptors.response.use(
    (response) => response,
    (error) => {
        // here we don't refresh (that's the job of privateAxios), but we can log the error for debugging
        console.error('Public Axios Error:', error);
        return Promise.reject(error);
    }
);

export default publicAxios;