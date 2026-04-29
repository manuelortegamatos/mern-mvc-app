import React from 'react';
import {Link, useNavigate} from 'react-router-dom';
import '../styles/Unauthorized.css';

const Unauthorized = () => {
    const navigate = useNavigate();

    return(
    <div className='unauthorized-container'>
        <div className='unauthorized-card'>
            <div className='lock-icon'>
                <h1> 403 - Access Denied</h1>
                <p> Oops! it looks like you do not have the neccesary permission to view this page.</p>
                <div className='button-group'>
                    <button onClick={() => navigate(-1)} className="btn-secondary"> 
                        Go back
                    </button>
                    <button onClick={() => navigate('/')} className='btn-primary'>
                        Back to Home
                    </button>
                    
                </div>
            </div>
        </div>
    </div>
    )
};

export default Unauthorized;