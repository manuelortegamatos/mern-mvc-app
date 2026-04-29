// server/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
    // --- Campos de Nombre y Apellido ---
    firstName: { // Nuevo nombre del campo 'name'
        type: String,
        required: [true, 'First name is required'],
        trim: true

    },
    lastName: { // Nuevo campo 'lastName'
        type: String,
        required: [true, 'Last name is required'],
        trim: true
        // No es requerido
    },
    // --- Nuevo campo userName ---
    userName: { // Se generará a partir del email si existe
        type: String,
        // No es requerido por defecto. Puede ser null.
        unique: true, // Si existe, debe ser único
        sparse: true, // Permite múltiples documentos con 'userName: null'
    },
    // --- Email (opcional, como habíamos definido) ---
    email: {
        type: String,
        required: false,
        unique:true,
        sparse:true, //Allows multiple documents to have a null email
        lowercase: true,
        trim: true,
        match: [/^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/, 'Please use a valid email address']
            
        // unique: true, // Lo manejaremos en el controlador si se proporciona
        // No es requerido
    },
    // --- Password (condicional al email, como habíamos definido) ---
    password: {
        type: String,
        //require: [true, 'Password is required'],
        select: false, // do not send the hashed password in queries by default
        // No es requerido. Puede ser null.
        required: function (){
            //"this" refers to the document being validated/saved
            //if this.email has a value, password is required (returns true)
            //if this.email. is null/undefined, password is NOT required (returns false)
            return !!this.email; // When email is typed you have to fill out password
        },
        minlength: 6,

    },
    // --- Otros campos (iguales) ---
    phone: {
        type: String,
        required: true,
        unique: true,
        sparse: true,
        trim: true,
        match: [/^\+?\d{7,15}$/, 'Please provide a valid phone number'],

    },

    refreshToken: {     
        type: String,
        select: false, // do not send the refresh token in queries by default
    },
    
    address: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required:true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true },
    },
    role: {
        type: String,
        enum: ['client', 'admin'],
        default: 'client'
    },/*
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }, */
    
},{
    timestamps: true,
    toJSON: { virtuals: true }, // ensure virtuals are included when converting to json
    toObject: { virtuals: true } // ensure virtuals are included when converting to object
});

// Middleware para capitalizar el nombre y apellido antes de guardar
const capitalize = (str) =>{
    if (!str) return str;
    return str.trim().toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

// Middleware de Mongoose para hashear la contraseña ANTES de guardar
UserSchema.pre('save', async function(next) {

    // Capitalizamos el nombre y apellido antes de guardar
    if(this.firstName) this.firstName = capitalize(this.firstName);
    if(this.lastName) this.lastName = capitalize(this.lastName);

    // Formateamos la dirección si ha sido modificada
    if(this.isModified('address')) {
        if(this.address.street) this.address.street = capitalize(this.address.street);
        if(this.address.city) this.address.city = capitalize(this.address.city);
        if(this.address.state) this.address.state = capitalize(this.address.state);
        if(this.address.country) this.address.country = capitalize(this.address.country);
    }
    // Solo hashea si la contraseña ha sido modificada Y SI SU VALOR NO ES NULO/UNDEFINED

    if (!this.isModified('password') || !this.password) return next();
    
    try{
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    }
    catch(error){
        next(error); // pass any hashing error to Mongoose
    }

});

// virtual fied definition 
// this virtual property allows you to call user.bookings to get all associated userservice records.

UserSchema.virtual('bookings', {

    ref: 'ServiceRequest', // the model to use
    localField: '_id', // the field in this model (user) to mathc
    foreignField: 'user', // the field in the Userservice model to look for
    justOne: false // indicates we expect an array of bookings, not just one
    
});

// Método para comparar contraseñas
UserSchema.methods.matchPassword = async function(enteredPassword) {

    if (!this.password)  return false; // Si el usuario no tiene contraseña almacenada
    
    return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', UserSchema);