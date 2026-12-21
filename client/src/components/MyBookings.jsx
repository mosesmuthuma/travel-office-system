import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Compass, CheckCircle2, Clock } from 'lucide-react';
import API from '../services/api';
import { formatKES } from '../utils/formatCurrency';

export default function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const res = await API.get('/bookings');
        const list =
          res.data?.data?.bookings ||
          res.data?.bookings ||
          res.data?.data ||
          res.data ||
          [];
        setBookings(Array.isArray(list) ? list : []);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate('/login');
          return;
        }
        setError(err.response?.data?.message || 'Could not load your bookings.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  const handleDeleteBooking = async (bookingId) => {
    try {
      await API.delete(`/bookings/${bookingId}`);
      setBookings((prev) =>
        prev.filter((item) => (item._id || item.id) !== bookingId)
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete booking.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            My Bookings
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track your pending and confirmed Kenyan safari, coastal, and mountain reservations in KES.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/tours')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>Explore Kenyan Tours</span>
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">
          Loading your bookings...
        </div>
      )}

      {!loading && error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <h2 className="text-lg font-bold text-slate-900">No bookings yet</h2>
          <p className="text-sm text-slate-600">
            Browse Kenyan tour packages and select a tour to see your reservations here.
          </p>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking, idx) => {
            const tourObj =
              typeof booking.tour === 'object' && booking.tour ? booking.tour : {};
            const title = tourObj.title || booking.tourTitle || 'Kenyan Tour Package';
            const locationName = tourObj.location || booking.location || 'Kenya';
            const guestsCount = booking.guests || booking.quantity || 1;
            const unitPrice = Number(tourObj.price || booking.price || 0);
            const totalAmount = Number(
              booking.totalPrice || booking.totalAmount || unitPrice * guestsCount
            );
            const status = booking.status || 'pending';
            const isPending = String(status).toLowerCase().includes('pend');
            const dateLabel = booking.createdAt
              ? new Date(booking.createdAt).toLocaleDateString('en-KE', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Recent';
            const bookingId = booking._id || booking.id;

            return (
              <div
                key={bookingId || idx}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-bold text-slate-900">{title}</h2>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isPending
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isPending ? (
                        <Clock className="w-3 h-3" />
                      ) : (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-medium text-blue-700">
                      <MapPin className="w-3.5 h-3.5" />
                      {locationName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      {guestsCount} {guestsCount === 1 ? 'Guest' : 'Guests'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {dateLabel}
                    </span>
                    {booking.paymentMethod && (
                      <span className="uppercase font-semibold text-slate-700">
                        {booking.paymentMethod}
                      </span>
                    )}
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <span className="block text-xs text-slate-500">
                    {isPending ? 'Amount Due' : 'Total Paid'}
                  </span>
                  <span className="text-lg font-extrabold text-slate-900">
                    {formatKES(totalAmount)}
                  </span>

                  {bookingId && (
                    <div className="mt-2 flex flex-wrap sm:justify-end items-center gap-2">
                      {isPending && (
                        <button
                          type="button"
                          onClick={() => {
                            localStorage.setItem('pendingBookingId', bookingId);
                            if (tourObj._id) {
                              localStorage.setItem('pendingTourId', tourObj._id);
                            }
                            localStorage.setItem('pendingGuests', String(guestsCount));
                            navigate('/checkout', {
                              state: { tour: tourObj, guests: guestsCount, bookingId },
                            });
                          }}
                          className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 cursor-pointer"
                        >
                          Complete Payment
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(bookingId)}
                        className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
