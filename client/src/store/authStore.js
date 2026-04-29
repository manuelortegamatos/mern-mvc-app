// authStore.js

let accessToken = null;

// Initialize from localStorage (important for page refreshes)

const initializeToken = () => {
    accessToken = localStorage.getItem('accessToken');
};

initializeToken();

// Get token (Axios Will use this)
export const getToken = () => {
    return accessToken;
}

// Set token (on login / refresh)
export const setToken = (token) => {
    accessToken = token;
    if(token){
        localStorage.setItem('accessToken', token);
    }   else{
        localStorage.removeItem('accessToken');
    }
};

// Clear token(on logout / session expiration)
export const clearToken = () => {
    accessToken = null;
    localStorage.removeItem('accessToken');
}

// Check auth state 
export const isAuthenticated = () => {
    return !!accessToken;
}