//PublicOnlyRoute.jsx
import{Navigate,Outlet} from 'react-router-dom';
import {useAuth} from '../hooks/useAuth.js';

export default function PublicOnlyRoute(){
    const {user,loading} = useAuth();

    if(loading){
        return <div className='flex justify-center items-center h-screen'>Loading...</div>;
    }
    const isAuthenticated = !!user;
    // If already authenticated, redirect to dashboard, otherwise show the public route
    return !isAuthenticated ? <Outlet/> : <Navigate to="/dashboard" replace />;
}