import express from 'express';
import {authenticate} from '../middleware/authMiddleware.js';
import { createUser, getUserById, updateUser, deleteUser } from '../controllers/userController.js';

const router = express.Router();

// Public route
router.post('/register', createUser);

// Protected routes
router.get('/:id',authenticate, getUserById);
router.put('/:id',authenticate, updateUser);
router.delete('/:id',authenticate, deleteUser);

export default router;