import mongoose from 'mongoose';

const tourSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        duration: {
            type: Number,
            required: true,
        },
        availableSeats: {
            type: Number,
            required: true,
            min: 0,
            default: 20,
        },
        location: {
            type: String,
            required: true,
        },
        image: {
            type: String,
            default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828',
        },
    },
    { timestamps: true }
);

// Add indexes for fast sorting and filtering by price
tourSchema.index({ price: 1 });

const Tour = mongoose.model('Tour', tourSchema);
export default Tour;