import React, { useState,useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Global.css';
import eyeOpen from '../assets/icons/eye-open.svg';
import eyeClosed from '../assets/icons/eye-closed.svg';
import { useAuth } from '../hooks/useAuth.js';

function Login() {

    const [formData, setFormData] = useState({ email: '', password: ''});
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] =useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const navigate = useNavigate();
    const { email, password } =formData;

    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const {login,user} = useAuth();

    const from = location.state?.from?.pathname || "/dashboard";

    const onChange = (e) => {

        setFormData({ ...formData, [e.target.name]: e.target.value });

        if(errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: undefined})
        }
    };

    const onSubmit = async (e) => {

        e.preventDefault();
        setErrors({});
        setSuccessMessage(''); // Clear previous success messages.

    // validacion basica 

        if(!email.trim()){
            setErrors({ email: 'Email is required'});
            emailRef.current?.focus();
            return;
        }

        if(!password.trim()){
            setErrors({ password: 'Password required'});
            passwordRef.current?.focus();
            return;
        }

        setLoading(true); 

        try{/*
                await handleLogin(email, password);

                setSuccessMessage('Login successful! Redirecting...');

                setTimeout(() => {
                    navigate(from, { replace: true });
                }, 1000);

                setFormData({ email: '', password: '' });
            
            */
            //llama a la funcion de tu apiService
            //Log in through the Context( not the raw ApiService)
            const response = await login(email, password );
            navigate(from, {replace: true}); // Redirects back to where they were.
            //console.log('LOGIN RESPONSE:',response);
            //const user = response.user;

            if(!user) throw new Error('Invalid login response from server');
            //if(response.status !== 'success') throw new Error('Invalid login response from server');

            //Set success message
            setSuccessMessage('Login successful! Redirecting...');
            setFormData({ email: '', password: ''});
            //Delay navigation slightly so user sees the message.
            /*
            setTimeout(() => {
                navigate('/dashboard');
            },1500);*/
            
            //si tiene exito, el token ya esta guardado en localStorage
            //console.log('login was successful. username:', user?.email ?? 'No email provided');
            //console.log(response.data.user?.name || 'Guest');
            //console.log(response.data.user?.role);

            
            
            //redirige al usuario a la pagina de solicitudes ( o donde sea necesario)
            //navigate('/myrequests');

        }catch (err){
        //Captura el mensaje de error robusto que lanzaste en apiService
            
        /*const errorMessage = err.response?.data?.message || err.message || 'an unknown error occurred while logging in';
            setError(errorMessage);
            
            console.log('FULL ERROR:',err);
            console.log('RESPONSE:', err.response);
            console.log('DATA:',err.response?.data);
            console.log('MESSAGE:', err.message);
                */
            let errorMessage = 'Server error. Please try again later.';
            
            if (err.response?.data?.message) errorMessage = err.response.data.message;
            else if (err.response) errorMessage = 'Invalid server response';
            else if (err.request) errorMessage = 'No response from server';
            else errorMessage = err.message || 'Unknown error';
            setErrors({general: errorMessage});
            emailRef.current?.focus();

        }finally{
            setLoading(false);
        }
};

return (
   <div className ="form-container">
       <h1> Sign in </h1>
        {/* ---ALERT MESSAGES --- */}
        {errors.general && (
            <div className=' alert alert-error'>
                <strong> Error: </strong> {errors.general}
            </div>
        )}

        {successMessage &&(
            <div className='alert alert-success'>
                {successMessage}
            </div>
        )}
            <form onSubmit ={onSubmit} noValidate>
                <div className="form-group">
                    <label> Email</label>
                    <input 
                        type="email" 
                        placeholder="Enter username or email" 
                        name="email" 
                        autoComplete='username' 
                        value={email} 
                        onChange={onChange} 
                        disabled={loading}  
                        ref={emailRef}
                    />
                    {errors.email && (<small className='error'>{errors.email}</small>)}
                </div>
                <div className ="form-group">
                    <label> Password </label>
                    {/*<input type ="password" placeholder="Enter your password" name ="password" value ={password} onChange={onChange} required />*/}
                    
                    <div className='password-wrapper'>
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter password"
                            name="password"
                            value={password}
                            onChange={onChange}
                            minLength="6"
                            className='form-control'
                            autoComplete='current-password'
                            disabled={loading}
                            ref={passwordRef}
                            />

                        <button
                            type='button'
                            className={`password-toggle-btn ${ password.length ===0 ? 'password-toggle-btn--hidden' : ''}`}
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword? 'hide password':'Show password'}
                            tabIndex={-1} //centralize tab to begin
                            disabled={loading}
                            >
                            {/* then you place a text or icon as see */}
                            <img src={showPassword ? eyeOpen : eyeClosed} alt="Toggle visibility" key={showPassword? 'open': 'closed'} />
                        </button>
                    </div>
                        {errors.password && (<small className='error'> {errors.password} </small>)}
                </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
                {/*{loading ? 'Charging...' : 'Login'}*/}
                {loading ? <span className= "spinner"></span> : "Login"}
            </button>
           
        </form>
           </div>
      );
}
export default Login; 
