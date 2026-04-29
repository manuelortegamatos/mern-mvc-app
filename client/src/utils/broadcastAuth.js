//utils/broadcastAuth.js

import { refreshAccessToken } from "../api/authService";

// This module sets up a BroadcastChannel for auth state changes, allowing real-time synchronization across tabs.
export const authChannel = new BroadcastChannel('auth_channel');

export const broadcastLogin = (user,accesstoken, TAB_ID) => {
    
    authChannel.postMessage({
        type: 'LOGIN',
        user, // Optionally include user info for more granular updates 
        token: accesstoken, // Optionally include new token for immediate use in other tabs
        sender: TAB_ID,
        timestamp: Date.now() 
        });
};

export const broadcastLogout = (TAB_ID) => {
    authChannel.postMessage({ 
        type: 'LOGOUT', 
        sender: TAB_ID,
        timestamp: Date.now()
     });
};  
