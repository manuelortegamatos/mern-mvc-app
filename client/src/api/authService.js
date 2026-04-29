// src/api/apiService.js
import publicAxios from './publicAxios.js';

// This file centralizes all API calls, making it easier to manage and maintain.
export const login = async(email,password) =>{

    const response =await publicAxios.post(`/api/login`, {email,password});

    return response.data;// {accessToken,refreshToken, sessionId}
};

//refresh token
export const refreshAccessToken = async () => {
    
    const res = await  publicAxios.post('/api/refresh');
    return res.data; //{accessToken, refreshToken}

}

// Función para registrar un nuevo usuario
export const registerUser = async (userData) => {

try {
    const response = await publicAxios.post(`/api/users/register`, userData);
    return response.data;

    } catch (error) {
        // Manejo de errores
        console.error('Error registering user:', error);
        //throw error.response.data;
        throw error;
    }
};


