import Stripe from 'stripe';
import dotenv from 'dotenv';
import Booking from '../models/Booking.js';
import Tour from '../models/Tour.js';
import sendEmail from '../utils/sendEmail.js';

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res) => {
  try {
    const { tourName, price, guests, location, bookingId } = req.body;
    const qty = Math.max(1, Number(guests) || 1);
    const origin = req.headers.origin || 'http://localhost:5173';

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: 'bookingId is required to start checkout',
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      metadata: {
        bookingId: String(bookingId),
        userId: req.user?._id ? String(req.user._id) : '',
      },
      line_items: [
        {
          price_data: {
            currency: 'kes',
            product_data: {
              name: tourName,
              description: `Location: ${location} | Guests: ${qty}`,
            },
            unit_amount: Math.round(Number(price) * 100),
          },
          quantity: qty,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/bookings?success=true&bookingId=${bookingId}`,
      cancel_url: `${origin}/bookings?canceled=true&bookingId=${bookingId}`,
    });

    return res.status(200).json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    console.error('Stripe Error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const bookingId = session.metadata?.bookingId;

      if (bookingId) {
        const booking = await Booking.findById(bookingId).populate('user tour');
        if (booking && booking.status !== 'confirmed' && booking.status !== 'paid') {
          booking.status = 'confirmed';
          booking.paymentStatus = 'paid';
          await booking.save();

          if (booking.user?.email) {
            try {
              await sendEmail({
                email: booking.user.email,
                subject: `Booking Confirmed: ${booking.tour?.title || 'Tour'}`,
                message: `Your booking (${booking._id}) for ${booking.guests} guest(s) is confirmed.`,
              });
            } catch (mailError) {
              console.error('Confirmation email failed:', mailError.message);
            }
          }
        }
      }
    }

    if (
      event.type === 'checkout.session.expired' ||
      event.type === 'checkout.session.async_payment_failed'
    ) {
      const session = event.data.object;
      const bookingId = session.metadata?.bookingId;

      if (bookingId) {
        // Atomic transition prevents double-restoring seats if retried
        const booking = await Booking.findOneAndUpdate(
          { _id: bookingId, status: 'pending' },
          { $set: { status: 'failed', paymentStatus: 'failed' } },
          { new: false }
        );

        if (booking) {
          await Tour.findByIdAndUpdate(booking.tour, {
            $inc: { availableSeats: booking.guests },
          });
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};