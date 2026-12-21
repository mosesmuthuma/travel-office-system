import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Tour from '../models/Tour.js';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';

// Get logged in user's bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id }).populate('tour');
    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const { tour, tourId, date, guests = 1, quantity, status } = req.body;
    const resolvedTourId = tour || tourId;
    const rawGuests = Number(guests || quantity || 1);

    if (!resolvedTourId) {
      return res.status(400).json({
        success: false,
        message: 'Tour ID is required',
      });
    }

    if (!Number.isInteger(rawGuests) || rawGuests < 1) {
      return res.status(400).json({
        success: false,
        message: 'Guests must be a whole number of at least 1',
      });
    }

    const existingTour = await Tour.findById(resolvedTourId);
if (!existingTour) {
  return res.status(404).json({
    success: false,
    message: 'Tour not found',
  });
}

const guestCount = Number(rawGuests)

const updatedTour = await Tour.findOneAndUpdate(
  {
    _id: resolvedTourId,
    availableSeats: { $gte: guestCount },
  },
  [
    {
      $set: {
        availableSeats: { $subtract: ['$availableSeats', guestCount] },
      },
    },
  ],
  { returnDocument: 'after', updatePipeline: true }
);

    if (!updatedTour) {
      return res.status(409).json({
        success: false,
        message: 'Tour not found or not enough seats available',
      });
    }

    const totalPrice = updatedTour.price * rawGuests;

    let newBooking;
    try {
      newBooking = await Booking.create({
        status: 'pending',
        paymentMethod: req.body.paymentMethod,
        currency: req.body.currency || 'KES',
        user: req.user._id,
        tour: updatedTour._id,
        bookingDate: date || Date.now(),
        guests: rawGuests,
        totalPrice,
      });
    } catch (createError) {
      // Restore seats if creating the booking fails
      await Tour.findByIdAndUpdate(updatedTour._id, {
        $inc: { availableSeats: rawGuests },
      });
      throw createError;
    }

    return res.status(201).json({
      success: true,
      data: newBooking,
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        status: 'confirmed',
        ...(req.body.paymentMethod ? { paymentMethod: req.body.paymentMethod } : {}),
        ...(req.body.mpesaPhone ? { mpesaPhone: req.body.mpesaPhone } : {}),
      },
      { new: true }
    ).populate('user tour');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user?.email && !booking.confirmationEmailSent) {
      try {
        await sendEmail({
          email: booking.user.email,
          subject: `Booking Confirmed: ${booking.tour?.title || 'Tour'}`,
          message: `Your booking for ${booking.tour?.title || 'your tour'} is confirmed.`,
          html: `<p>Your booking for <strong>${booking.tour?.title || 'your tour'}</strong> is confirmed.</p>`,
        });
        booking.confirmationEmailSent = true;
        await booking.save();
      } catch (emailError) {
        console.error('Confirmation email failed:', emailError);
      }
    }

    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// Delete a booking
export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this booking' });
    }

    await booking.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Booking removed',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};