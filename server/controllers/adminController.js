//adminController.js
import User from '../models/User.js';
import Session from '../models/Session.js';

export const getAllUsers = async (req,res) => {
    try{
        const users = await User.find().select('-password'); // don't send password
        return res.status(200).json({status: 'success', users });
    }catch (error){
        return res.status(500).json({ 
            status: 'error',
            message: 'Error fetching users', 
            error: error.message

        });
    }

};

export const deleteUser = async (req,res)=>{

    try{
        const { userId } = req.params;
       
        //Admin can not delete themself.
        if (req.user.userId === userId) return res.status(403).json({status: 'error', message: 'You cannot delete your own account'});

        //Delete user.
        const user = await User.findByIdAndDelete(userId);

        if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

        // Invalidate all sessions of the removed user.
        await Session.updateMany(
            { user: userId},
            { valid: false, invalidateBy: req.user.userId, invalidatedAt: new Date() }
        );

        return res.status(200).json({ status: 'success', message: 'User deleted successfully'});
    }catch (error){
        return res.status(500).json({ status: 'error', message: 'Error deleting user', error: error.message });
    }
};

// get all active sessions 

export const getAllSessions = async (req,res) => {

    try {
        const sessions = await Session.find({ valid: true}).populate('user', 'email role');
        return res.status(200).json({ status: 'success', sessions });
        
    }catch (error){
        return res.status(500).json({ status: 'error', message: 'Error fetching sessions ', error: error.message });

    }
};

//invalidate especific session

export const invalidateSession = async (req,res) =>{

    try{
        const {sessionId }= req.params;

        const session = await Session.findOneAndUpdate(
            {_id: sessionId, valid:true}, // Only active sessions
            { valid: false, invalidateBy: req.user.userId, invalidatedAt: new Date() },
            { new: true}
            );

        if(!session )return res.status(404).json({  status: 'error', message: 'Session not found or already invalid' });

        return res.status(200).json({
            status: 'success',
            message: 'Session invalidated successfully'
        });

    }catch (error){
        return res.status(500).json({ status: 'error', message: 'Error invalidating session', error: error.message });
    }
};

export const adminTest=(req,res) =>{
//si la solicitud llega aqui el usuario es admin
    res.status(200).json({
        message: 'Welcome Admin! this is a restricted area',
        user: req.user.firstName
    });
};

// --- Controlador para que un Admin cree un Usuario ---
// @desc    Admin creates a new user (employee, admin, client)
// @route   POST /api/users/create
// @access  Private/Admin

export const createUser = async (req, res) => {
    // 💡 Aquí el admin puede establecer el rol (role)
    const { firstName, lastName, email, phone, password, role, address } = req.body; 

    // 1. Validaciones básicas
    if (!firstName || !email || !phone || !password) {
        return res.status(400).json({ message: 'Please include firstName, email, phone, and password' });
    }

    try {
        // 2. Verificar duplicados (teléfono y email)
        const userExistsPhone = await User.findOne({ phone });
        if (userExistsPhone) {
            return res.status(400).json({ message: 'User with this phone number already exists' });
        }
        const userExistsEmail = await User.findOne({ email: email.toLowerCase() });
        if (userExistsEmail) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // 3. Generar userName a partir del email (o dejarlo opcional)
        const emailParts = email.split('@');
        const generatedUserName = emailParts.length > 0 ? emailParts[0] : null;

        // 4. Crear el nuevo usuario (la contraseña se hashea automáticamente en el modelo)
        const newUser = await User.create({
            firstName,
            lastName,
            userName: generatedUserName,
            email: email.toLowerCase(),
            password, // La contraseña se hashea en el pre-save hook del modelo
            phone,
            address,
            // 💡 Permite al admin establecer el rol (por defecto 'client' si no se envía)
            role: role || 'client' 
        });

        res.status(201).json({
            message: `User ${newUser.email} created successfully with role ${newUser.role}.`,
            user: {
                _id: newUser._id,
                firstName: newUser.firstName,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error(error);
        // Manejar errores de unicidad de MongoDB o errores del servidor
        if (error.code === 11000) {
            return res.status(400).json({ message: 'A user with this email or username already exists.' });
        }
        res.status(500).json({ message: 'Server error during user creation', error: error.message });
    }
};