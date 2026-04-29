import mongoose from 'mongoose';

const ServiceRequestSchema = new mongoose.Schema({

    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Referencia al cliente

    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true}, // reference to the Service model 

    serviceType: { type: String, enum: ['garage', 'house', 'office', 'other'], required: true },

    description: { type: String },

    location: {
        address: { type: String, required: true },
        notes: { type: String }
    },

    requestedDate: { type: Date, required: true },

    status: { type: String, enum: ['pending', 'scheduled', 'in_progress', 'completed', 'cancelled'], default: 'pending' },

    price: { type: Number }, // Opcional, para que lo asigne el admin

    finalPrice: { type: Number, required: true }, // this value is calculated in your node.js app based on service baseprice and other factors

    notesAdmin: { type: String }, // Notas solo para el admin

    createdAt: { type: Date, default: Date.now },

    updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model('ServiceRequest', ServiceRequestSchema);