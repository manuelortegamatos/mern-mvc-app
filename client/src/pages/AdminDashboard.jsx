import React, {useEffect,useState} from "react";  
import {useAuth} from '../hooks/useAuth.js';
import '../styles/AdminDashboard.css';
import Spinner from "../components/Spinner.jsx";

const AdminDashboard = () =>{
    const {user,fetchAllUsers,deleteUser,updateUserRole } = useAuth();
    const [users, setUsers ] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() =>{
        const loadUsers = async () =>{
            try{
                setLoading(true);
                const data = await fetchAllUsers();
                setUsers(data);
            }catch(err){
                setError("Failed to load useResolvedPath. Are you sure you're an admin?");
            }finally{
                setLoading(false);
            }
        };

        loadUsers();
    },[fetchAllUsers]);

    const handleDelete = async (userId) =>{
        if (window.confirm("Are you sure you want to delete this user")){
            try{
                await deleteUser(userId);
                //Update locall state so the user disappears from the list 
                setUsers(prev => prev.filter(u =>  u._id !== userId));
            }catch(err){
                console.log("could not delete user");
            }
        }
    };

    const handleToggleRole = async (userId,newRole) =>{
        //const newRole = user.role === 'admin' ? 'user' : 'admin';

        if(window.confirm(`Change user to ${newRole}?`)){
            try{
                await updateUserRole(userId, newRole);
                // Update local state to show the new role

                //Refresh local list 
                setUsers(users.map(u => u._id === userId ?{ ...u, role: newRole} : u));
                /*
                setUsers(prev => prev.map(u =>
                    u.id === user.id ? { ...u, role: newRole} : u
                ));*/
            }catch(err){
                console("Failed to change role");
            }
    }
    }

    if(loading) return <div className="admin-loader"> Loading User Database...</div>;
    if(error) return <div className="admin-error">{error}</div>;

    return(
        <div className="admin-container">
            <h1> Admin Management</h1>
            <p> below is the list of all registered users in the system</p>

            <table className="user-table">
                <thead>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>status</th>
                </thead>
                <tbody>
                    {users.map((user) =>(
                        <tr key={user.id || user._id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                                <span className={`role-badge ${user.role}`}></span>
                                {user.role}
                            </td>

                            <td className="actions-cell">
                                <button onClick={() => handleToggleRole(user)} className="btn-role" >
                                    Swap role
                                </button>
                                <button onClick={()=> handleDelete(user.id)} className="btn-delete">
                                    Delete
                                </button>
                            </td>
                            <td> {user.isActive ? Active : Inactive} </td>
                        </tr>
                        
                    ))}
                </tbody>
            </table>
        </div>


    );
};

export default AdminDashboard;