// jwt.js
import jwt from 'jsonwebtoken';
import {ACCESS_SECRET,REFRESH_SECRET } from "../config/env.js";

export const signAccessToken = (payload) => {
    return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m', algorithm: 'HS256' });
}

export const signRefreshToken = (payload) => {
    return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d', algorithm: 'HS256' });
}

export const verifyRefreshToken = (token) => {
    try {

        const payload = jwt.verify(token, REFRESH_SECRET, {algorithms: ['HS256']});
        if (!payload || !payload.userId || !payload.sessionId) {
            throw new Error("Invalid refresh token payload");
        }
        return payload;
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new Error("Refresh token expired");
        }
        if (error.name === 'JsonWebTokenError') {
            throw new Error("Invalid refresh token");
        }   
        throw new Error("Invalid refresh token");
    }
};

export const verifyAccessToken = (token) => {
    try {
        const payload =jwt.verify(token, ACCESS_SECRET, {algorithms: ['HS256']});    
        if (!payload.userId || !payload.sessionId) {
            throw new Error("Invalid access token payload");
        }
        return payload;
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new Error("Access token expired");
        }
        if (error.name === 'JsonWebTokenError') {
            throw new Error("Invalid access token");
        }
        throw new Error("Invalid access token");
    }
};
export const setRefreshTokenCookie = (res, token) => {

    //const token = signRefreshToken(payload);
    res.cookie('refreshToken', token, {
        httpOnly: true, 
        secure: true, // Set to true in production with HTTPS
        sameSite: 'none',
        path: '/', // Only send this cookie to the refresh endpoint
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

export const clearRefreshTokenCookie = (res) => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: true, // Set to true in production with HTTPS
        sameSite: 'none',   
        path: '/' // Ensure this matches the path used when setting the cookie
    });
}