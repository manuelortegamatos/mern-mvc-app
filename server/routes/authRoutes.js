// authRoutes.js
import express from 'express';

import {
    login,
    logout,
    logoutAllSessions,
    getActiveSessions,
    refreshAccessToken,
    getCurrentUser
} from '../controllers/authController.js';

import { getAllUsers,deleteUser,getAllSessions,invalidateSession} from '../controllers/adminController.js';
import { authenticate} from '../middleware/authMiddleware.js';
import {admin} from '../middleware/adminMiddleware.js';

const router = express.Router();
/*---------------PUBLIC ROUTES ----------------------------*/
//Login user
router.post('/login', login);

//Refresh access token using refresh token cookie
router.post('/refresh', refreshAccessToken);

/* ---------------PROTECTED USER ROUTES ------------------- */

//Get active sessions for logged-in user
router.get('/sessions', authenticate, getActiveSessions);
//Logout from current session
router.post('/logout', authenticate, logout);
//Logout from all sesssions for the user
router.post('/logout-all', authenticate, logoutAllSessions);

//Get current user profile

router.get('/me',authenticate,getCurrentUser);

/*
router.get("/test", (req, res) => {
  res.json({ ok: true });
});*/

/*----------------ADMIN-ONLY ROUTES----------------------- */
//Only admin
router.post('/admin-action',authenticate,admin, (req,res) => {    

    res.json({ message: 'Admin action performed'});

});
//Manage users
router.get('/admin/users',authenticate,admin, getAllUsers);
router.delete('/admin/users/:userId',authenticate,admin,deleteUser);

//Manage sessions
router.get('/admin/sessions',authenticate,admin,getAllSessions);
router.delete('/admin/sessions/:sessionId',authenticate,admin,invalidateSession);

export default router;