import React, {useEffect, useState} from 'react';
import {getActiveSessions, logout } from '../api/auth.js';
import '../../styles/ActiveSessions.css'; 

const ActiveSessions = () =>{

    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSessions = async () => {
        try{
            const data = await getActiveSessions();
            setSessions(data);
            
        }catch(err){
            console.error("Failed to fetch sessions", err);
        }finally{
            setLoading(false);
        }

    };

    useEffect(() =>{
        fetchSessions();
    },[]);

    if(loading) return <p> Loading active sessions...</p>;

    return(
        <div className="sessions-container">
            <h2>Active Sessions</h2>
            <p> You are currently logged into these devices:</p>

            <ul className="sessions-list">
                {sessions.map((session) =>(
                    <li key={session._id} className = "session-item">
                        <div>
                            <strong>{session.device || "Unkndown Device"}</strong>
                            <div className="session-metadata">
                                IP: {session.ip} . Las active {new Date(session.updatedAt).toLocaleString()}
                            </div>
                        </div>
                        <span className={session.valid ? "status-active": "status-expired"}>
                            {session.valid ? ". Active": "Expired"}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );

};

export default ActiveSessions;