import express from 'express';
import {
  createCheckoutSession,
  stripeWebhook,
} from '../controllers/paymentControllers.js';

const router = express.Router();

// Must receive the raw body for Stripe signature verification
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
);

router.post('/create-checkout-session', createCheckoutSession);

export default router;