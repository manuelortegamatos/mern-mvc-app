// AuthContext.jsx
import { createContext,useState, useEffect,useMemo,useCallback, useContext, useRef} from "react";
import {getProfile,logout,getActiveSessions,getAllUsers} from "../api/auth.js";
import {login} from "../api/authService.js";
import {getToken, setToken, clearToken} from "../store/authStore.js";
import {authChannel,broadcastLogin, broadcastLogout} from "../utils/broadcastAuth.js";

export const AuthContext = createContext();

export const AuthProvider = ({children}) => {

    const TAB_ID = useRef(Math.random().toString(36).slice(2)).current;
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessions, setSessions] = useState([]);
    const [loadingSessions, setLoadingSessions] = useState(false);

    // Store the in-flight initializeAuth promise to prevent multiple calls during app startup
    const initializeAuthPromise = useRef(null);

  // -----------------------------
  // DEAD SESSION HANDLER
  // -----------------------------

    const handleDeadSession = useCallback(() => {
        initializeAuthPromise.current = null; // Reset the initialization promise
        setUser(null);
        clearToken();
    }, []);

  // -----------------------------
  // BOOTSTRAP SESSION (/me only)
  // -----------------------------

  const initializeAuth = useCallback(async () => {

    if(initializeAuthPromise.current){
        console.log("Auth initialization already in progress, returning existing promise.");
        return initializeAuthPromise.current; // If we're already initializing, return the existing promise
    } 
    
    initializeAuthPromise.current = (async () => {
        setLoading(true);
        const token = getToken();
        if(!token){
            setUser(null); // Clear user while validating token
            setLoading(false);
            initializeAuthPromise.current = null; // Reset for future attempts
            return;
        }
        try {
            const profileData = await getProfile();
            setUser(profileData);
        } catch (error) {
            console.error("Error initializing auth:", error);
            handleDeadSession();
        } finally {
            setLoading(false);
            initializeAuthPromise.current = null; // Clear the promise after initialization completes
        }
    })();

    return initializeAuthPromise.current; // Return the promise so callers can await it if needed

  }, [handleDeadSession]);
  
    // Run once on mount to initialize auth state
    useEffect(() => {

        initializeAuth();

    }, [initializeAuth]);

  // -----------------------------
  // LOGIN FUNCTION
  // -----------------------------

    const handleLogin = useCallback(async (email, password) => {
        try{
            setLoading(true);
            const res = await login(email, password);
            const { accessToken, user: userData } = res;
            setToken(accessToken);
            setUser(userData);
            broadcastLogin(userData, accessToken, TAB_ID); // Broadcast login event with user info and tab ID

            return res; // Return the full response for UI to handle (e.g., redirect, show messages, etc.)

        }catch (error) {
            console.error("Login error:", error);
            throw error; // Rethrow to handle in UI
        } finally { 
            setLoading(false);
        }

    },[TAB_ID]);

  // -----------------------------
  // LOGOUT (simple, no backend logic required here)
  // -----------------------------
    const handleLogout = useCallback(async () => {
        try{
            await logout();
        }catch (error) {
            console.error("Error during logout:", error);
        }
        finally {
            setUser(null);
            clearToken();
            broadcastLogout(TAB_ID); // Broadcast logout event with tab ID
            setSessions([]); // Clear sessions on logout
        }

    },[TAB_ID]);

    const fetchActiveSessions = useCallback(async () => {
        setLoadingSessions(true);
        try{
            const data = await getActiveSessions();
            // Assuming your API returns an array or an object with a sessions property
            setSessions(data.sessions || data);
            return data;
        }catch(err){
            console.error("Failed to fetch sessions:",err);
            // Optional: you might want to clear sessions or set an error state here
            throw err;
        }finally{
            setLoadingSessions(false);
        }
    }, []);

  // -----------------------------
  // ADMIN: FETCH ALL USERS
  // -----------------------------

    const fetchAllUsers =  useCallback(async () => {
        try{
            const users = await getAllUsers();
            return users;
        }catch (err){
            console.error("Failed to fetch users:",err);
            throw err;
        }
    }, []);

  // -----------------------------
  // DELETE USER (Admin Feature)
  // -----------------------------

    const deleteUser = useCallback(async (userId) =>{

        try{
            // Example: await api.delete(`/admin/users/{userId}`);
            console.log(`User ${userId} delete`);
            return true;
        }catch(err){
            console.error("Delete failed", err);
            throw err;
        }
    },[]);

  // -----------------------------
  // UPDATE USER ROLE (Admin Feature)
  // -----------------------------

    const updateUserRole = useCallback(async (userId, newRole) =>{

        try{
            //Example: await api.patch(`/admin/users/${userId}`, {role: newRole});
            console.log(`user ${userId} role updated to ${newRole}`);
            return true;
        }catch(err){
            console.error("Role update failed", err);
            throw err;
        }
    },[]);

  // -----------------------------
  // SYNC ACROSS TABS
  // -----------------------------

    useEffect(() => {
        const syncAuthEvent = (event) => {

            console.log("Received BroadcastChannel message:", event.data);
            
            const {type, user, sender,token} = event.data || {};

            //if (sender === TAB_ID) return; // Ignore messages from the same tab (optional, for debugging)

            if (type === 'LOGOUT') {
                console.log("Cross‑tab LOGOUT – clearing session");
                handleDeadSession();
                setSessions([]); // Clear sessions on logout
               
            }
            else if (type === 'LOGIN') {
                console.log("Cross‑tab LOGIN – refreshing auth state");
                if(token) setToken(token); // Update token if provided (optional, for immediate use in other tabs)
                if(user) setUser(user); // Update user state with provided info if available
                else initializeAuth(); // Re-run auth initialization to update state with new user info
            }
            
        };
        authChannel.addEventListener('message',syncAuthEvent);
        return () =>authChannel.removeEventListener('message', syncAuthEvent);
    

    },[handleDeadSession, initializeAuth, TAB_ID]); // Listen for auth events from other tabs and update state accordingly

  // -----------------------------
  // CONTEXT VALUE
  // -----------------------------

  const value = useMemo(() => ({
    user,
    loading,
    login: handleLogin,
    logout: handleLogout,
    fetchActiveSessions,
    sessions,
    loadingSessions,
    fetchAllUsers,
    deleteUser,
    updateUserRole
  }), [user, loading, handleLogin, handleLogout, fetchActiveSessions, sessions, loadingSessions, fetchAllUsers, deleteUser, updateUserRole]);  

    return (    
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
export const useAuth = () => useContext(AuthContext);
