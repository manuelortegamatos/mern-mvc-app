export const admin =(req,res, next) => {

    if (!req.user ) return res.status(401).json({ status: 'error', message: 'User not authenticated' });

    if(req.user.role !== 'admin') return res.status(403).json({ status: 'error', message: 'Forbidden: Insufficient permissons'});

    if (!req.user.id) return res.status(400).json({ status: 'error', message: 'Invalid user data'});

    next();// Everything is correct then go to the controller.
};