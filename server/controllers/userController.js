//controller/userController.js

import { createUserService, getUserByIdService, updateUserService, deleteUserService } from '../services/userService.js';   
import sendWelcomeNotification from '../services/welcomeService.js';

// Create a new user and send welcome notification 
const createUser = async (req, res) => {
    try {
        const userData = req.body;  
        const user = await createUserService(userData);
        await sendWelcomeNotification(user); // Pass the password if needed for notifications
        res.status(201).json({ message: "User created successfully and welcome notification sent!", user });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
        console.error("Error creating user:", error.message); // Log the error response for debugging
    }

};

// Get user by ID
const getUserById = async (req, res) => {
    try {
        const user = await getUserByIdService(req.params.id);
        res.json(user);
    } catch (error) {
        res.status(404).json({ error: error.message });
        console.error("Error fetching user:", error.message); // Log the error response for debugging
    }
};

// Update user details
const updateUser = async (req, res) => {
    try {
        const user = await updateUserService(req.params.id, req.body);
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
        console.error("Error updating user:", error.message); // Log the error response for debugging
    }   
};

// Delete a user    
const deleteUser = async (req, res) => {
    try {
        const user = await deleteUserService(req.params.id);
        res.json({ message: 'User deleted successfully', user });
    } catch (error) {       
        res.status(404).json({ error: error.message });
    }   
};

export { createUser, getUserById, updateUser, deleteUser };