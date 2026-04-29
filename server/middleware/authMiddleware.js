// authMiddleware.js
import {verifyAccessToken} from '../utils/jwt.js';
import Session from '../models/Session.js';

export const authenticate = async (req, res, next) => {

    try{
        const authHeader = req.headers['authorization'];
        if(!authHeader||!authHeader.startsWith('Bearer ')) return res.status(401).json({ status: 'error', message: 'Authorization header missing or invalid' });
        
        // Extract token from header
        const token = authHeader.split(' ')[1];

        // Verify token 
        const decoded = verifyAccessToken(token);

        if(!decoded || !decoded.userId || !decoded.sessionId )   return res.status(401).json({ status: 'error', message: 'Invalid token' });

        // Check if session is valid
        //const session = await Session.findById(decoded.sessionId);
        const session = await Session.findOne({
            _id: decoded.sessionId,
            userId: decoded.userId,
            valid: true,

        });
        
        if(!session)  return res.status(401).json({ status: 'error', message: 'Invalid session' });
        // Attach user info to request object
        req.user = {
            userId: decoded.userId,
            sessionId: decoded.sessionId,
            role: decoded.role
        };

       // if(req.user.role !== 'admin') 
       //     return res.status(403).json({ status: 'error', message: 'Forbidden: Insufficient permissions' });
        
        next();

    }catch (error) {
        if(error.name === 'TokenExpiredError') return res.status(401).json({ status: 'error', message: 'Token expired' });
        return res.status(401).json({ status: 'error', message: 'Authentication failed' });
    }
};  

