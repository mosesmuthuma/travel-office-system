import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        tour: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Tour',
            required: true,
        },
        bookingDate: {
            type: Date,
            default: Date.now,
        },
        guests: {
            type: Number,
            required: true,
            default: 1,
        },
        totalPrice: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'cancelled'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

// Add indexes for fast querying by user or tour
bookingSchema.index({ user: 1 });
bookingSchema.index({ tour: 1 });

export default mongoose.model('Booking', bookingSchema);