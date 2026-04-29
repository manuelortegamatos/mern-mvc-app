//my sign-up/login route controller  uses JWT for authentication
import User from "../models/User.js";
import Session from "../models/Session.js";
import {parseDevice} from "../utils/parseDevice.js";
import {
    signAccessToken,
    signRefreshToken,
    verifyRefreshToken,
    setRefreshTokenCookie,
    clearRefreshTokenCookie
} from "../utils/jwt.js";

function normalizeIp(rawIp) {
    if (!rawIp) return null;   
    
    if (rawIp.startsWith('::ffff:')) {
        return rawIp.substring(7); // Extract IPv4 from IPv6-mapped format
    }

    if (rawIp.startsWith('[')) {
        return rawIp.split(']')[0].substring(1); // Extract IPv6 from [IPv6]:port format
    }   
    
    if(rawIp.includes(':') && rawIp.includes('.')) {
        return rawIp.split(':')[0]; // Handle mixed format by taking the last segment
    }
  
    return rawIp;
}


export const login = async (req, res) => {

    console.log(req.body);
    const { email, password } = req.body; // extract email and password from request body
    console.log("SET COOKIE HEADER:", res.getHeaders());

    try{
        // Find user by email
        const user = await User.findOne({ email }).select('+password');

        if (!user)  return res.status(401).json({ status: 'error', message: 'User not found authController' });
        
        // Check if password matches
        console.log("EMAIL:", email);
        console.log("USER FOUND:", user);
        console.log(req.body);
        const isMatch = await user.matchPassword(password);
        console.log("MATCH:", isMatch);
        if (!isMatch) return res.status(401).json({ status: 'error', message: 'Invalid credentials' });

        // getting info for device and ip
        const rawUA = req.headers['user-agent'] || 'unknown';
        const deviceInfo = parseDevice(rawUA);
        const rawIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress ;
        //const ip = rawIp?.replace("::ffff:", "");
        const cleanIp = normalizeIp(rawIp); // Handle both IPv4 and IPv6 formats

        // Create a new session
        const session = await Session.create({
            userId: user._id,
            device: deviceInfo,
            ip: cleanIp || 'unknown',
            userAgent: rawUA,
        });

        // Sign JWT tokens
        const accessToken = signAccessToken({ userId: user._id, sessionId: session._id,role: user.role });
        const refreshToken = signRefreshToken({ userId: user._id, sessionId: session._id });

        //save refresh token as ttponly cookie
        //setRefreshTokenCookie(res, {userId: user._id, sessionId: session._id});
        setRefreshTokenCookie(res, refreshToken); // Pass the actual token string

        session.refreshToken = refreshToken;
        await session.save();

        // Send tokens to client
        res.status(200).json({
            status: 'success',
            accessToken,
            sessionId: session._id,
            user: {
                name: user.name,
                email:user.email,
                role: user.role
            }
        });

    } catch (error) {
        
        res.status(500).json({  message: 'Error logging in', error: error.message });
    }

}

export const getActiveSessions = async (req, res) => {
    try {
        
        const sessions = await Session.find({
            userId: req.user.userId,
            valid: true,
            })
            .select('-refreshToken') // exclude refreshToken field
            .sort({ createdAt: -1 }); // sort by creation date descending
        return res.status(200).json(sessions);
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Error fetching active sessions', error: error.message });
    }
}

export const logout = async (req, res) => {
    try {
        const { sessionId } = req.user;
        //const session =
        
        await Session.findByIdAndUpdate(sessionId, { valid: false });

        //if (!session)  return res.status(404).json({ status: 'error', message: 'Session not found' });

        //session.valid = false;
        //await session.save();
        
        clearRefreshTokenCookie(res);

        return res.status(200).json({ status: 'success', message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Error logging out', error: error.message });
    }
}

// logout from all sessions
export const logoutAllSessions = async (req, res) => {
    try {
        const result=await Session.updateMany(
            { userId: req.user.userId, valid: true },
            { valid: false }
        );
        return res.status(200).json({ status: 'success', message: 'Logged out from all sessions', closedSessions: result.modifiedCount });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Error logging out from all sessions', error: error.message });
    }
}

//refresh access token
export const refreshAccessToken = async (req, res) => {

    console.log("Refresh token request received:", req.cookies.refreshToken);
    //1. Extract token with optional chaining to prevent "undefined" crashes
    const  refreshToken = req.cookies.refreshToken;  

    if(!refreshToken) return res.status(401).json({ status: 'error', message: 'No refresh token provided' });
    try {
        
        //2. Verify the JWT signature first
        const decoded = verifyRefreshToken(refreshToken);
        //3. Find the session in DB
        const session = await Session.findById(decoded.sessionId).select('+refreshToken'); // we need the hashed token for comparison
        console.log("---- REFRESH DEBUG ----");
        console.log("Cookie:", req.cookies);
        console.log("Token:", refreshToken);
        console.log("Decoded:", decoded);
        console.log("Session:", session);
        console.log("Stored hash:", session?.refreshToken);
        console.log("Provided token matches stored hash:", session ? await session.compareToken(refreshToken) : "No session");
        console.log("-----------------------");
        if (!session || !session.valid ) {
            console.warn("Invalid session during refresh attempt:", decoded.sessionId);
            clearRefreshTokenCookie(res); // Clear cookie on invalid session
            return res.status(401).json({ status: 'error', message: 'Invalid session' });
        }

        //Comparison method 
        //This handles the bcrypt comparison between the plain token and the hashed DB version
        const isMatch = await session.compareToken(refreshToken);

        if(!isMatch){
            // Token reuse or theft attempt!
            session.valid = false;
            await session.save();
            console.warn("Invalid token during refresh attempt:", decoded.sessionId);
            return res.status(401).json({ message: 'Security Alert: Invalid Token' });
        }
        //5. Success - Generate new tokens
        const user = await User.findById(session.userId).select("role");
        const newAccessToken = signAccessToken({ userId: session.userId, sessionId: session._id , role: user.role});
        const newRefreshToken = signRefreshToken({ userId: session.userId, sessionId: session._id });

        //6. Update the session with the NEW hashed refresh token
        session.refreshToken = newRefreshToken;
        await session.save();

        //7. Set the new cookie and send response
        setRefreshTokenCookie(res, newRefreshToken); // Pass the actual token string

        return res.status(200).json({ accessToken: newAccessToken });

    } catch (error) {

        // Any JWT error(expired,tampered) lands here.
        // We return 401 to tell the frontend to stop retrying.
        console.error("Rrefresh Error:", error.message);
        return res.status(401).json({ status: 'error', message: 'Session expired' });
    }
}
// Get current user profile
export const getCurrentUser = async (req,res) =>{

    try{
        const user = await User.findById(req.user.userId).select('-password');
        
        if(!user) return res.status(404).json({ status: 'error', message: 'User not found adminController' });

        return res.status(200).json({
            status: 'success',
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }
        });

    }catch(error){
        console.error(error);
        return res.status(500).json({
            status: 'error',
            message: 'Server error'
        });

    }
};

