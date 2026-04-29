import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth.js";
import Dashboard from '../components/Dashboard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function ProtectedPage(){
    //1. Pull evertying from AuthContext

    const {
        user,
        loading: authLoading,
        sessions,
        loadingSessions,
        fetchActiveSessions,
        logout
    } = useAuth();

    //2. We only fetch if the sessions array is empty
    useEffect(() =>{
        if (user&& sessions.length === 0){
            fetchActiveSessions().catch(console.error);
        }
    },[user,sessions.length, fetchActiveSessions]);

    // 3. UI Handlers

    if(authLoading) return <Spinner text="Authenticating..." />;
    if(!user) return <div> Please log in to view this page</div>

    return(
        <div>
            <h2> Your active sessions </h2>

            <div className="dashboard-container">
                <h1> welcome back, {user?.name || 'User'}!</h1>
                <p>Email: {user?.email}</p>
                <p>Role: {user?.role}</p>

            </div>

            {loadingSessions && <Spinner text="Updating sessions..." /> }

            <ul>
                {sessions.length ===0 ?(
                    <li>No active sessions</li>
                ):(
                    sessions.map(sess =>(
                        <li key={sess._id}>
                            <span className="device"> {sess.device}</span> -
                            <span className="ip">{sess.ip}</span>
                        </li>
                    ))
                )}
            </ul>

            <button onClick={logout}>
                Logout
            </button>

            <Dashboard sessions={sessions} />
        </div>
    );
}