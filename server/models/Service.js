import mongoose from 'mongoose';

const ServiceSchema = new mongoose.Schema({

    // core identification 
    name: {
        type: String,
        required: [true,'Service name is required'],
        trim: true,
        unique: true //ensures no two services have the exact same name
    },
    slug: {
        type: String,
        lowercase: true,
        unique: true,
        required: true // useful for SEO-friendly URLs (e.g., / services/basic-cleaning)
    },
    //pricing
    basePrice: {
        type: Number,
        required: [true, 'Base price is required'],
        min: [0, 'Price cannot be negative']
    },

    priceUnit: {
        type: String,
        enum: ['flat_rate', 'per_hour', 'per_unit', 'per_session'], // how the price is calculated.
        default: 'flat_rate'
    },

    description: {
        type: String,
        trim: true,
        required: [true, 'A description is required']
    },
    duration: {
        type: Number,
        min: 1,
        default: 60 // Expected service duration in minutes (optional)
    },

    //Status and management 
    isAvailable: {
        type: Boolean,
        default: true
    },
    category: {
        type: String,
        trim: true,
        required: true // e.g; cleaning, maintenance, consultation
}},
    
{
    timestamps: true // adds createdAt and updatedAt fields automatically
    

});

// add a pre-save hook to generate the slug automatically from the name

ServiceSchema.pre('save', function(next){
    if (this.isModified('name')){
        this.slug = this.name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-') //Multiple spaces -> a single hyphen
        .replace(/--+/g, '-') //Remove doble hyphen
        .replace(/[^\w-]+/g, ''); //Remove special characters 
    }
    next();
});

export default mongoose.model('Service',ServiceSchema);