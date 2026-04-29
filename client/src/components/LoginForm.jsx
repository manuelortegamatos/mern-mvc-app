import {useState, useContext } from 'react';
import {AuthContext } from '../contexts/AuthContext.js';

export default function LoginForm(){

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { handleLogin }= useContext(AuthContext);

    const submit = async (e) => {

        e.preventDefault();

        try{
            await handleLogin(email,password);
            alert('Logged in!');
        }catch (err){
            alert('Login failed: '+err.message);
        }
    };

    return (
        <form onSubmit ={submit}>

            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder='Email' required />
            <input type="password" value={password} onChange={ e => setPassword(e.target.value)} placeholder='Password' required/>
            <button type='submit'> Login</button>
        </form>

    );

}