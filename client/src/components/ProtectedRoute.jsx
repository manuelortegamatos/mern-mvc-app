// ProtectedRoute.jsx
import {Navigate,useLocation } from 'react-router-dom';
import {useAuth} from '../hooks/useAuth.js';

export default function ProtectedRoute({ children, adminOnly = false}) {

    const { user, loading } = useAuth();
    const location= useLocation();

    //1. If the 'Reader' is till checking the token, show nothing or a spinner.
    // Wait for the reader to finish (Prevents "flickering to login")
    if(loading) return(
        <div className='flex justify-center items-center h-screen'> 
         <p> Loading session...</p> </div>) ;

    //2. If no user is found after loading, redirect to login
    // We save the 'current location' so we can send them back after they log in.
    // 'state' remembers where they were (e.g., /dashboard)
    if(!user)  return <Navigate to='/login' state ={{ from: location}} replace />;

    //3. Logged in, but trying to access an Admin page without permission?
    
    if(adminOnly && user.role !== 'admin'){
        console.warn("Access denied: Admin privieges required.");
        return <Navigate to="/unauthorized" replace />;
    }

    //4. If user exists, render the private component.
    // if it reaches up to here everything is fine.
    return  children;
}

