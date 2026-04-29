import { useEffect,useState } from "react";
import { getAllUsers} from '../api/auth.js';

export default function AdminPanel() {

    const [users,setUsers] = useState([]);

    useEffect(() => {
        const fetchUSers = async () => {
            const data = await getAllUsers();
            setUsers(data);
        };
        fetchUSers();
    }, []);

    return (
        <div>
            <h2> All users (Admin) </h2>
            <ul>
                {users.map(user => (
                    <li key= {user.id}>{user.email} -{user.role} </li>
                ))}
            </ul>
        </div>
    )
}