// src/api/auth.js
import privateAxios from './privateAxios.js';

// This function triggers the logout process and clears the user session.
export const logout = async() => {

    const response=await privateAxios.post('/api/logout');
    return response.data;

};

export const getActiveSessions = async () => {

    const res = await privateAxios.get('/api/sessions');
    return res.data;
}

export const getProfile = async () =>{

    // No headers needed! the interceptor handles it.
    const res = await privateAxios.get('/api/me');
    // In axios, the data is directly in the .data property
    return res.data;
};

export const getAllUsers = async () => {

   const res = await privateAxios.get('/api/admin/users');
   return res.data;
};

// Función para crear una nueva reserva
export const createBooking = async (bookingData) => {
 try {
  const response = await publicAxios.post(`/api/bookings`, bookingData);
  return response.data;
 } catch (error) {
  console.error('Error creating booking:', error);
  throw error;
 }
};

// 3. (OPCIONAL) Función para obtener las solicitudes del cliente (Requiere Token)
export const getMyServiceRequests = async () => {
    try {
        const response = await publicAxios.get(`/api/servicerequests/myrequests`);
        return response.data; // Devuelve el array de solicitudes
    } catch (error) {
        console.error('Error fetching service requests:', error);
        throw error;
    }
};