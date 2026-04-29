import { useEffect, useState } from 'react';
import '../styles/Global.css';
import '../styles/generatePassBtn.css';
import eyeOpen from '../assets/icons/eye-open.svg';
import eyeClosed from '../assets/icons/eye-closed.svg';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import {registerUser} from '../api/authService.js';

const Register =() => {
//1. initialize state for registration inputs 
   const [formData, setFormData] = useState({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      password2: '',// for password confirmation
      phone: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
});

const [errors,setErrors] = useState({});
const [serverError, setServerError] = useState('');
const [loading, setLoading] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const [showPassword2,setShowPassword2] = useState(false);
const { firstName,lastName, email, password,phone, password2,street,city,state,zipCode,country} = formData;
const [isGenerated, setIsGenerated] = useState(false);

//2. handle input changes

const onChange =(e) => {
    const { name, value } = e.target;

    //Update state
    setFormData((prev) =>{
      const newData = { ...prev, [name]: value };

      //If the main password is cleared, clear the confirmation passwrod too
      if( name=== "password" && value === ""){
        newData.password2="";
        setIsGenerated(false);
      }
      //Real-time password matching logic
      if (name=== "password" || name ==="password2"){
        if(newData.password2 && newData.password !== newData.password2){
          setErrors((prevErr) =>({  ...prevErr, password2: " Passwords do not match"}));
        }else {
          setErrors((prevErr)=> {
            const {password2, ...rest} = prevErr;
            return rest;
          });
        }
      }
      return newData;
    });

    if(serverError) setServerError('');

    //Clear field-specific error as user types

    if (errors[name]) {
      setErrors((prev) =>{
        const { [name]: removed, ...rest } = prev;
        return rest;
        });
      }
};

    /*const {name, value} = e.target;
    //Actualizamos el estado de forma segura
      setFormData((prev) => ({ ...prev, [name]: value}));
       // ({ ...prev, [name]: value}));
    
       if(serverError) setServerError('');
    //setFormData({ ...formData, [e.target.name]: e.target.value });

      const pass = name === "password" ? value : formData.password;
      const confirmPass = name === "password2" ? value : formData.password2;
     
    // logica de validacion interna 
    // comparamos los valores dentro del nuevo estado para que sea exacto
      if(name === "password" || name==="password2"){
        // usamos el valor actual(value) y el valor del otro campo desde el estado previo


          if(confirmPass !== "" && pass !== confirmPass){
              setErrors((prev) => ({ ...prev, password2: "Passwords do not match"}));
          } else {
            setErrors((prev) =>{
              const newErrors ={...prev};
              delete newErrors.password2;
              return newErrors;
            });
          }
       }
      //limpiar error especifico del campo si el usuario empieza a corregirlo
      if(errors[name]){

          setErrors(prev => {
          const newErrors ={...prev };
          delete newErrors[name];
          return newErrors;
        });

    }*/


const isValidEmail = (email) => /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,4})+$/.test(email);

const isValidPhone = (phone) => { 
  // eliminar espacios para validar
  const cleaned = phone.replace(/\s/g,''); 
  return /^\+?\d{7,15}$/.test(cleaned); 
};

const isValidZip = (zip) => /^\d{4,10}$/.test(zip); // ZIP code opcional 4-10 dígitos

const validateForm = () => {

    const newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';

    if(!formData.email.trim()) newErrors.email ="Email is required";
    else if (!isValidEmail(formData.email)) newErrors.email = 'Invalid email';
    
    if(!formData.phone.trim()) newErrors.phone ="Phone is required";
    else if (!isValidPhone(formData.phone)) newErrors.phone = 'Invalid phone number';

    if (!formData.password) newErrors.password= "Password is required";
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if(!formData.password2) newErrors.password2 ="Please confirm your password";
    else if (formData.password !== formData.password2) newErrors.password2 = 'Passwords do not match';

    if (!formData.street.trim()) newErrors.street = 'Street is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    
    if(!formData.zipCode.trim()) newErrors.zipCode ="ZIP code is required";
    else if (!isValidZip(formData.zipCode)) newErrors.zipCode = 'ZIP code invalid, must be 4-10 digits';

    if (!formData.country.trim()) newErrors.country = 'Country is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // true si no hay errores
  };

  const generateSecurePassword= () =>{
    // Creating a random 8-charater hex string (16 hex chars total)
    const array = new Uint8Array(8);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2,'0')).join('');
  };

  const handleGenerate = () => {
    const newPass = generateSecurePassword();
    if(isGenerated){
      setFormData( prev => ({...prev, password: '', password2: ''}));
      setIsGenerated(false);
      setShowPassword(false);
      setShowPassword2(false);
    }else{
      setFormData(prev => ({ ...prev, password: newPass, password2: newPass}));
      setIsGenerated(true);
      setShowPassword(true);
      setShowPassword2(true);
    }
    setErrors(prev =>{
      const {password,password2, ...rest} = prev;
      return rest;
    });
  };
//3. handle form submission 
const onSubmit = async(e) => {

    e.preventDefault();
    if(!validateForm()) return;

   try {
    //passwords match, proceed with registration logic
    //*** placeholder for the API call (step 3b) ***
    setLoading(true);
    setServerError('');

    const submitData = {
      firstName,
      lastName,
      email,
      password,
      phone,
      address: {street,city,state,zipCode,country},
    };

    // Send the set of data to back-end side.
    {/*const res = await axios.post(`${process.env.VITE_API_URL}/api/auth/register`,submitData);
    axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, submitData);*/}
    
    //use the correct ENV variable based on your project (Vite vs CRA)
    
    //import.meta.env?.VITE_API_URL ||

    const res = await registerUser(submitData);
    console.log('user registered: ', res.data);
    alert(`user ${firstName}registered successfullly!`);
    
    await new Promise((resolve) => setTimeout(resolve,1500));
    //console.log('Register from submitted:',{firstname,email,password});
    //alert(`Attempting to register user: ${firstName}`);

    //Clean the whole form when submit 
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        password2: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
      });

    }catch(err){
        /*
        const message = err.response?.data?.message;

        if(err.response) setServerError(message ? String(message):'Registration failed. Please try again');

        else if (err.request) setServerError('Network error. Please check your connection.');

        else setServerError('An error occurred. Please try again.');
        */

        // Log the full error object for inspection

        console.error("Full Axios error:", err);
        console.error("Error Code:", err.code);
        console.error("Request Confr:", err.config?.url);

        if(err.response){
          // Server responded with an error status (4xx, 5xx)
          console.error("Server Response Error:", err.response.status,err.response.data);
          setServerError(err.response.data?.message || `Server error(${err.response.status}). Please try again.`);

        } else if(err.request){
          // Request was made but no response received (NETWORK ERROR)
          console.error("no response received. Network error details:", err.request);
          setServerError('Network error. Please check your connection and ensure the server is running');
        } else {
          //Error in setting up the request
          console.error("Request setup error:", err.message);
          setServerError('An error occurred. Please try again.');
        }

    }finally{
        setLoading(false);
    }
};
{/*
    useEffect(() =>{

      if(serverError || Object.keys(errors).length > 0){
        console.log('serverError type:', typeof serverError, 'value:', serverError);
        
        }
        
      if(Object.keys(errors).length > 0){

          console.log('errors:',errors);

          Object.entries(errors).forEach(([key,value]) =>{
            if(typeof value === 'object') console.error(`Error ${key} is an object:`, value);
      
          });
      }

    }, [serverError,errors]);
  
    
 */}
    //verify if any error is an object
  

return (
    
    <div className ="form-container">
        <h1> Create Account </h1>
        <p> Register a new account </p>
      {serverError &&(
        <div className="alert alert-danger">
           {serverError }
        </div>
      )}

    <form onSubmit ={onSubmit} noValidate>
        {/* Form's field*/}
      <div className="form-group">
        <label htmlFor="firstName"> First Name</label>
        <input
          id='firstName' 
          type="text"
          placeholder="Your first name"
          name="firstName"
          value={firstName}
          onChange={onChange}
          required
          className={errors.firstName ? 'form-control is-invalid' : 'form-control'}
        />
        {errors.firstName && <small className="error">{errors.firstName}</small>}
    </div>

      <div className="form-group">
        <label htmlFor="lastName"> Last Name</label>
        <input
          id='lastName' 
          type="text"
          placeholder="Your last name"
          name="lastName"
          value={lastName}
          onChange={onChange}
          required
          className={errors.lastName ? 'form-control is-invalid' : 'form-control'}
        />
        {errors.lastName && <small className="error">{errors.lastName}</small>}
    </div>

    <PhoneInput
      country={'us'}
      enableSearch
      autoFormat
      /*onlyCountries={['us', 'do', 'mx', 'es']}*/
      value={formData.phone}

      onChange={(value) => { 
          const phoneValue = value.startsWith('+')? value :`+${value}`
        setFormData((prev) => ({
          ...prev,
          phone: phoneValue,
        }));
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.phone;
          return newErrors;
        });

      }}
      inputProps={{
        name: 'phone',
        required: true,
        className: errors.phone ? 'form-control is-invalid phone-input': 'form-control phone-input',
      }}
      containerClass="phone-input-container"
      buttonClass="phone-input-button"
      dropdownClass='phone-input-dropdown'
    />

    {errors.phone && <small className="error">{errors.phone}</small>}

     {/* 
    <div className='form-group'>
      <label htmlFor='phone'> Phone Number</label>
      <input 
      type='text'
      placeholder='Phone'
      name='phone'
      value={phone}
      onChange={onChange}
      required
      className={errors.phone ? 'form-control is-invalid' : 'form-control'}
      />
        {errors.phone && <small className="error">{errors.phone}</small>}
    </div>
*/}
    <div className="form-group">
        <label htmlFor="email"> Email Address </label>
        <input
          id='email'
          type="email"
          placeholder="Enter email"
          autoComplete='email'
          name="email"
          value={email}
          onChange={onChange}
          required
          className={errors.email ? 'form-control is-invalid' : 'form-control'}
        />
        {errors.email && <small className="error">{errors.email}</small>}
      </div>

    <div className="form-group">
      <label htmlFor="password"> Password </label>

      <div className='password-wrapper'>
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          placeholder="Create password"
          name="password"
          value={password}
          onChange={onChange}
          required
          readOnly={isGenerated}
          minLength="6"
          className={`form-control ${isGenerated ? 'generated-field': ''}`}
          autoComplete='new-password'
        />
        {/* Generate password button */}

        <button
          type="button"
          className="generate-pass-btn"
          onClick={handleGenerate}
          title="Generate secure password"
        ></button>
          <button
            type='button'
            className={`password-toggle-btn ${ password.length ===0 ? 'password-toggle-btn--hidden' : ''}`}
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword? 'hide password':'Show password'}
            tabIndex={-1} //centralize tab to begin
             >
             {/* then you place a text or icon as see */}
             <img src={showPassword ? eyeOpen : eyeClosed} alt="Toggle visibility" key={showPassword? 'open': 'closed'} />
          </button>

          </div>
          {errors.password && <small className="error">{errors.password}</small>}
        </div>
         
      {/* Only show Confirm password if the first paswwrd field has content */}
      {password.length > 0 && (
      <div className="form-group fade-in">
        <label htmlFor="password2"> Confirm Password </label>
          <div className='password-wrapper'>
            <input 
              id='password2'
              type={showPassword2 ? "text" : "password"}
              placeholder="Confirm password"
              name="password2"
              value={password2}
              onChange={onChange}
              className={`form-control ${isGenerated ? 'generated-field' : ''}`}
              required
              readOnly={isGenerated}
              minLength="6"
              autoComplete='new-password'
              
            />

            <button 
              type='button'
              className={`password-toggle-btn ${ password2.length ===0 ? 'password-toggle-btn--hidden' : ''}`}
              onClick={() => setShowPassword2(!showPassword2)}
              aria-label={showPassword2? 'hide password':'Show password'}
              tabIndex='-1'
            >
                <img src={showPassword2 ? eyeOpen: eyeClosed} alt="Toggle visibility" key={showPassword2 ? 'open' : 'closed'} />
            </button>
          </div>
        {errors.password2 && <small className="error">{errors.password2}</small>}
      </div> )}

      <div className='form-group'>
          <label htmlFor='address'> Address </label>

          <input type="text" placeholder='Street' name='street' value={street} onChange={onChange} required className={errors.street ? 'form-control is-invalid' : 'form-control'}/>
          {errors.street && <small className="error">{errors.street}</small>}

            <div className='address-row'>
                <div className='input-unit'>
                  <input type="text" placeholder='City' name='city' value={city} onChange={onChange} required className={errors.city ? 'form-control is-invalid' : 'form-control'}/>
                  {errors.city && <small className="error">{errors.city}</small>}
                </div>

                <div className='input-unit'>
                  <input type='text' placeholder='State' name='state' value={state} onChange={onChange} required className={errors.state ? 'form-control is-invalid' : 'form-control'}/>
                 {errors.state && <small className="error">{errors.state}</small>}
                </div>
                
                <div className='input-unit'>
                  <input type='text' placeholder='ZIP Code' name='zipCode' value={zipCode} onChange={onChange} required className={errors.zipCode ? 'form-control is-invalid' : 'form-control'}/>
                  {errors.zipCode && <small className="error">{errors.zipCode}</small>}
                </div>
                
          </div>
          <input type='text' placeholder='Country' name='country' value={country} onChange={onChange} required className={ errors.country ? 'form-control is-invalid' : 'form-control'}/>
          {errors.country && <small className="error">{errors.country}</small>}
      </div>

      <button 
      type= "submit"
      className={`btn btn-primary ${loading|| Object.keys(errors).length > 0 ? 'btn-disabled' : ''}`}
      disabled={loading || Object.keys(errors).length > 0} 
      >
        
        {loading? 'Registering...': 'Register'}
        
      </button>
      </form>
    </div>

  );
};

export default Register;
