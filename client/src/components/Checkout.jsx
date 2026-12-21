import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Smartphone, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import API from '../services/api';
import { formatKES } from '../utils/formatCurrency';

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  const stateTour = location.state?.tour || null;
  const stateGuests = location.state?.guests || null;
  const stateBookingId = location.state?.bookingId || null;

  const [tour, setTour] = useState(stateTour);
  const [guests, setGuests] = useState(
    Number(stateGuests || localStorage.getItem('pendingGuests') || 1)
  );
  const [bookingId, setBookingId] = useState(
    stateBookingId || localStorage.getItem('pendingBookingId') || ''
  );
  const [totalAmount, setTotalAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPendingCheckout = async () => {
      try {
        setLoading(true);
        setError('');

        const savedBookingId = stateBookingId || localStorage.getItem('pendingBookingId') || '';
        const savedTourId = localStorage.getItem('pendingTourId') || '';
        const savedGuests = Number(stateGuests || localStorage.getItem('pendingGuests') || 1) || 1;

        const res = await API.get('/bookings');
        const list =
          res.data?.data?.bookings ||
          res.data?.bookings ||
          res.data?.data ||
          res.data ||
          [];
        const bookingsArray = Array.isArray(list) ? list : [];

        const pendingBookings = bookingsArray.filter((b) =>
          String(b.status || '').toLowerCase().includes('pend')
        );

        const matchedPending =
          pendingBookings.find((b) => String(b._id || b.id) === String(savedBookingId)) ||
          pendingBookings[0] ||
          null;

        if (matchedPending) {
          const matchedId = matchedPending._id || matchedPending.id;
          const tourObj =
            typeof matchedPending.tour === 'object' && matchedPending.tour
              ? matchedPending.tour
              : stateTour;
          const resolvedGuests =
            Number(matchedPending.guests || matchedPending.quantity || savedGuests) || 1;
          const unitPrice = Number(tourObj?.price || matchedPending.price || 0);
          const resolvedTotal = Number(
            matchedPending.totalPrice || matchedPending.totalAmount || unitPrice * resolvedGuests
          );

          setBookingId(matchedId);
          localStorage.setItem('pendingBookingId', matchedId);
          setGuests(resolvedGuests);
          setTotalAmount(resolvedTotal);

          if (tourObj && (tourObj.title || tourObj._id)) {
            setTour(tourObj);
          } else if (savedTourId) {
            const tourRes = await API.get(`/tours/${savedTourId}`);
            const fetchedTour = tourRes.data?.data || tourRes.data;
            setTour(fetchedTour || null);
            if (!resolvedTotal && fetchedTour?.price) {
              setTotalAmount(Number(fetchedTour.price) * resolvedGuests);
            }
          }
          return;
        }

        // Fallback if a tour was passed directly without a pending booking record yet
        if (stateTour) {
          setTour(stateTour);
          setGuests(savedGuests);
          setTotalAmount((Number(stateTour.price) || 0) * savedGuests);
          return;
        }

        if (savedTourId) {
          const tourRes = await API.get(`/tours/${savedTourId}`);
          const fetchedTour = tourRes.data?.data || tourRes.data;
          setTour(fetchedTour || null);
          setGuests(savedGuests);
          setTotalAmount((Number(fetchedTour?.price) || 0) * savedGuests);
          return;
        }

        setTour(null);
        setBookingId('');
        setTotalAmount(0);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate('/login');
          return;
        }
        setError(err.response?.data?.message || 'Could not load pending payment details.');
      } finally {
        setLoading(false);
      }
    };

    loadPendingCheckout();
  }, [navigate, stateBookingId, stateGuests, stateTour]);

  const clearPendingStorage = () => {
    localStorage.removeItem('pendingBookingId');
    localStorage.removeItem('pendingTourId');
    localStorage.removeItem('pendingGuests');
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (paymentMethod === 'mpesa' && !mpesaPhone.trim()) {
      setError('Please enter an M-Pesa phone number (e.g., 0712345678).');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      let activeBookingId = bookingId;

      if (!activeBookingId && tour) {
        const tourId = tour._id || tour.id;
        const createRes = await API.post('/bookings', {
          tour: tourId,
          tourId,
          guests,
          quantity: guests,
          totalPrice: totalAmount || (Number(tour.price) || 0) * guests,
          currency: 'KES',
          status: 'pending',
        });
        const created = createRes.data?.data || createRes.data;
        activeBookingId = created?._id || created?.id || '';
      }

      if (!activeBookingId) {
        setError('No pending booking found to confirm.');
        return;
      }

     
    if (paymentMethod === 'card') {
  const { data } = await API.post('/payments/create-checkout-session', {
    bookingId: activeBookingId,
    tourName: tour?.title || tour?.name,
    price: totalAmount / guests,
    guests,
    location: tour?.location || '',
  });

  if (data?.url) {
    clearPendingStorage();
    window.location.href = data.url;
    return;
  }
}

// Keep your existing M-Pesa / fallback patch here if needed
await API.patch(`/bookings/${activeBookingId}`, {
  status: 'confirmed',
  paymentMethod,
  ...(paymentMethod === 'mpesa' ? { mpesaPhone: mpesaPhone.trim() } : {}),
});

clearPendingStorage();
setTour(null);
setBookingId('');
setTotalAmount(0);
setBooked(true);

      setTimeout(() => {
        navigate('/my-bookings');
      }, 1200);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || 'Could not confirm payment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Payments &amp; Confirmation
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Confirm your pending tour reservation in Kenyan Shillings (KES).
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/my-bookings')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Bookings</span>
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">
          Loading pending payment...
        </div>
      )}

      {!loading && error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {!loading && booked && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h2 className="text-lg font-bold text-emerald-900">Payment Confirmed</h2>
          <p className="text-sm text-emerald-700">
            Your booking is now confirmed and cleared from pending payments. Redirecting to My Bookings...
          </p>
        </div>
      )}

      {!loading && !booked && !tour && !bookingId && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900">No Pending Tours to Pay</h2>
          <p className="text-sm text-slate-600">
            Select a tour package or pick a pending booking from My Bookings to complete payment.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/tours')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Browse Tours
            </button>
            <button
              type="button"
              onClick={() => navigate('/my-bookings')}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              View My Bookings
            </button>
          </div>
        </div>
      )}

      {!loading && !booked && (tour || bookingId) && (
        <form
          onSubmit={handleConfirmPayment}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-2xs"
        >
          <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 mb-1">
                Pending Payment
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {tour?.title || 'Pending Tour Reservation'}
              </h2>
              <p className="text-xs text-slate-600">
                {tour?.location || 'Kenya'} • {guests} {guests === 1 ? 'Guest' : 'Guests'}
              </p>
            </div>
            <div className="sm:text-right">
              <span className="block text-xs text-slate-500">Total Amount</span>
              <span className="text-xl font-extrabold text-slate-900">
                {formatKES(totalAmount || (Number(tour?.price) || 0) * guests)}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800">
              Select Payment Method
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('mpesa')}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left cursor-pointer ${
                  paymentMethod === 'mpesa'
                    ? 'border-blue-600 bg-blue-50/60 text-blue-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-sm font-bold">M-Pesa (KES)</div>
                  <div className="text-xs text-slate-500">Pay via Safaricom M-Pesa</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-blue-600 bg-blue-50/60 text-blue-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <div className="text-sm font-bold">Debit / Credit Card</div>
                  <div className="text-xs text-slate-500">Visa / Mastercard in KES</div>
                </div>
              </button>
            </div>
          </div>

          {paymentMethod === 'mpesa' && (
            <div className="space-y-1.5">
              <label
                htmlFor="mpesaPhone"
                className="block text-xs font-semibold text-slate-700"
              >
                M-Pesa Phone Number
              </label>
              <input
                id="mpesaPhone"
                type="tel"
                value={mpesaPhone}
                onChange={(e) => setMpesaPhone(e.target.value)}
                placeholder="0712345678"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Updates booking status to confirmed
            </span>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Confirming...' : 'Confirm Payment'}
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
}