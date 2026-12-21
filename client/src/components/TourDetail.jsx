import API from '../services/api';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Clock,
  Users,
  ArrowLeft,
  ShieldCheck,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';
import { getTourById } from '../services/tourService';
import { formatKES } from '../utils/formatCurrency';

export default function TourDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [guests, setGuests] = useState('1');
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setMessage('');
      const response = await getTourById(id);
      setTour(response.data.data || response.data);
    } catch {
      setMessage('Could not load tour details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const numericGuests = Math.max(1, parseInt(guests, 10) || 1);

  const handleBookingClick = async () => {
    if (!tour || bookingLoading) return;

    try {
      setBookingLoading(true);
      setBookingError('');
      const tourId = tour._id || tour.id;
      const totalPrice = (Number(tour.price) || 0) * numericGuests;

      const res = await API.post('/bookings', {
        tour: tourId,
        tourId,
        guests: numericGuests,
        quantity: numericGuests,
        totalPrice,
        currency: 'KES',
        status: 'pending',
      });

      const created = res.data?.data || res.data;
      const bookingId = created?._id || created?.id;

      if (bookingId) {
        localStorage.setItem('pendingBookingId', bookingId);
      }
      localStorage.setItem('pendingTourId', tourId);
      localStorage.setItem('pendingGuests', String(numericGuests));

      navigate('/checkout', {
        state: { tour, guests: numericGuests, bookingId },
      });
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        navigate('/login');
        return;
      }

      const backendMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not create pending booking.';

      if (status === 409) {
        setBookingError(backendMsg);
        fetchDetails();
      } else {
        setBookingError(backendMsg);
      }
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto animate-pulse space-y-6">
        <div className="h-8 w-40 bg-slate-200 rounded-xl" />
        <div className="h-80 bg-white rounded-2xl border border-slate-200" />
      </div>
    );
  }

  if (message || !tour) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <p className="text-rose-600 font-semibold">{message || 'Tour not found.'}</p>
        <button
          onClick={() => navigate('/tours')}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
        >
          Back to Kenyan Tours
        </button>
      </div>
    );
  }

  const totalKES = (Number(tour.price) || 0) * numericGuests;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <button
        onClick={() => navigate('/tours')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Kenyan Tours</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Tour Details Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="h-72 sm:h-80 w-full bg-slate-100 relative">
            <img
              src={
                tour.image ||
                'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80'
              }
              alt={tour.title}
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/75 text-white text-xs font-semibold backdrop-blur-xs">
              <MapPin className="w-3.5 h-3.5" />
              {tour.location || 'Kenya'}
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                <Clock className="w-3.5 h-3.5" />
                {tour.duration} Days / {Math.max(1, tour.duration - 1)} Nights
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                <Sparkles className="w-3.5 h-3.5" />
                KWS Park Fees &amp; Guide Included
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {tour.title}
            </h1>

            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {tour.description}
            </p>
          </div>
        </div>

        {/* Right Booking & KES Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Rate Per Traveler
              </span>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {formatKES(tour.price)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Number of Travelers
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGuests(String(Math.max(1, numericGuests - 1)))}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                >
                  -
                </button>
                <div className="relative flex-1">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    onBlur={() => setGuests(String(numericGuests))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setGuests(String(Math.min(20, numericGuests + 1)))}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 space-y-2 border border-slate-100">
              <div className="flex justify-between text-xs text-slate-500">
                <span>
                  {formatKES(tour.price)} &times; {guests}{' '}
                  {numericGuests === 1 ? 'traveler' : 'travelers'}
                </span>
                <span>{formatKES(totalKES)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-sm font-bold text-slate-900">Total (KES)</span>
                <span className="text-xl font-extrabold text-blue-600">
                  {formatKES(totalKES)}
                </span>
              </div>
            </div>

            {bookingError && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                {bookingError}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <motion.button
              type="button"
              disabled={bookingLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleBookingClick}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{bookingLoading ? 'Checking Seats...' : 'Proceed to Checkout'}</span>
            </motion.button>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Pay via M-Pesa, Card, or Bank Transfer</span>
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
