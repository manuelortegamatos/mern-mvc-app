import {verifyAccessToken} from "../utils/jwt.js";
import Session from "../models/Session.js";

export const authenticate = async (req, res, next) => {

    try{
        const authHeader = req.headers['authorization'];
        if(!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ status: 'error', message: 'Authorization header missing or invalid' });
        
        const token = authHeader.split(' ')[1];
        const decoded = verifyAccessToken(token);

        if (!decoded || !decoded.userId || !decoded.sessionId)   return res.status(401).json({ status: 'error', message: 'Invalid token' });
        

        //const session = await Session.findById(decoded.sessionId);
        const session = await Session.findOne({ 
            _id: decoded.sessionId,
            user: decoded.userId,
            valid: true });

        if (!session)  return res.status(401).json({ status: 'error', message: 'Invalid session' });
        
        req.user = {
            id: decoded.userId,
            sessionId: decoded.sessionId,
            role: decoded.role || 'user',
        };
        
        next();
    } catch (error) {
        if(error.name === 'TokenExpiredError') return res.status(401).json({ status: 'error', message: 'Authentication failed' });
        return res.status(401).json({ status: 'error', message: 'Invalid token' });
    }
};