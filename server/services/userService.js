import User from '../models/User.js';

// Create a new user
const createUserService = async (userData) => {
  try { 
    const exist = await User.findOne({ email: userData.email }); 
    if (exist) {
      throw new Error('User with this email already exists');
    }
    const user = new User(userData);
    await user.save();
    return user; 

  } catch (error) {
    console.error('Error creating user:', error); // Log the error for debugging
    const serverErrorMessage = error.response && error.response.data ? error.response.data : error.message;
    throw new Error('Error creating user: ' + serverErrorMessage);
  }
};

// Get user by ID
const getUserByIdService = async (id) => {
  try {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
}   
    catch (error) {
    console.error('Error fetching user:', error); // Log the error for debugging
    const serverErrorMessage = error.response && error.response.data ? error.response.data : error.message;
    throw new Error('Error fetching user: ' + serverErrorMessage);
  }
};

// Update user details
const updateUserService = async (id, updateData) => {
  try {
    const user = await User.findByIdAndUpdate(id, updateData, { new: true });
    if (!user) {
      throw new Error('User not found');
    }   return user;                
  } catch (error) {
    console.error('Error updating user:', error); // Log the error for debugging
    const serverErrorMessage = error.response && error.response.data ? error.response.data : error.message;
    throw new Error('Error updating user: ' + serverErrorMessage);
  } 
};

// Delete a user
const deleteUserService = async (id) => {
  try {
    const user = await User.findByIdAndDelete(id);  

    if (!user) {
      throw new Error('User not found');
    }
    return user; 

    } catch (error) {
        console.error('Error deleting user:', error); // Log the error for debugging
        const serverErrorMessage = error.response && error.response.data ? error.response.data : error.message;
        throw new Error('Error deleting user: ' + serverErrorMessage);
    }   
};

export { createUserService, getUserByIdService, updateUserService, deleteUserService };

