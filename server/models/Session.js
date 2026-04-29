import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const SessionSchema = new mongoose.Schema({

    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    valid: { type: Boolean, default: true },
    device: { type: String }, // Device information of the user (e.g., browser, OS)
    ip: { type: String },// IP address of the user
    refreshToken: { type: String, select: false },  // do not send the refresh token in queries by default
    userAgent: { type: String },
}, { timestamps: true }); 

// Hash the refresh token before saving
SessionSchema.pre('save', async function (next){

    if(!this.isModified('refreshToken') || !this.refreshToken) return next();
    // Use a salt round of 10
    const salt = await bcrypt.genSalt(10);
    this.refreshToken = await bcrypt.hash(this.refreshToken, salt);
    next();

});

// Add a method to compare the token
SessionSchema.methods.compareToken = async function(rawToken){
    return await bcrypt.compare(rawToken,this.refreshToken);
}

export default mongoose.model('Session', SessionSchema);