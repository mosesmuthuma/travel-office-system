import express from 'express';
import { getMyBookings, createBooking, confirmBooking , deleteBooking } from '../controllers/bookingControllers.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getMyBookings)
  .post(protect, createBooking);

router.route('/:id')
  .patch(protect, confirmBooking)
  .delete(protect, deleteBooking);

export default router;