import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  Compass,
  CalendarCheck,
  TrendingUp,
  Plus,
  X,
  MapPin,
  Clock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import API from '../services/api';
import { formatKES } from '../utils/formatCurrency';

const monthlyBookingData = [
  { month: 'Jan', bookings: 42, revenue: 1680000 },
  { month: 'Feb', bookings: 55, revenue: 2200000 },
  { month: 'Mar', bookings: 68, revenue: 2720000 },
  { month: 'Apr', bookings: 61, revenue: 2440000 },
  { month: 'May', bookings: 84, revenue: 3360000 },
  { month: 'Jun', bookings: 96, revenue: 3840000 },
  { month: 'Jul', bookings: 128, revenue: 5120000 },
  { month: 'Aug', bookings: 142, revenue: 5680000 },
];

const categoryData = [
  { name: 'Wildlife Safari', value: 45, color: '#2563EB' },
  { name: 'Coastal & Beach', value: 28, color: '#10B981' },
  { name: 'Mountain Trekking', value: 17, color: '#6366F1' },
  { name: 'Cultural & Rift Valley', value: 10, color: '#F59E0B' },
];

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

export default function AdminDashboard() {
  const [tours, setTours] = useState([]);
  const [loadingTours, setLoadingTours] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    duration: '',
    location: '',
    image: '',
  });

  const loadTours = async () => {
    try {
      setLoadingTours(true);
      const res = await API.get('/tours');
      setTours(res.data.data || res.data || []);
    } catch {
      setTours([]);
    } finally {
      setLoadingTours(false);
    }
  };

  useEffect(() => {
    loadTours();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await API.post('/tours', formData);
      setMessage('Kenyan tour package published successfully!');
      setFormData({
        title: '',
        description: '',
        price: '',
        duration: '',
        location: '',
        image: '',
      });
      await loadTours();
      setTimeout(() => {
        setMessage('');
        setModalOpen(false);
      }, 1200);
    } catch {
      setMessage('Could not create tour. Check your server connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const avgPackagePrice =
    tours.length > 0
      ? tours.reduce((sum, t) => sum + (Number(t.price) || 0), 0) / tours.length
      : 42500;

  const estimatedTotalRevenue =
    tours.length > 0
      ? tours.reduce((sum, t) => sum + (Number(t.price) || 0) * 14, 0)
      : 4875320;

  const kpiCards = [
    {
      label: 'TOTAL TOUR REVENUE',
      value: formatKES(estimatedTotalRevenue),
      trend: '+15.3% this season',
      bg: 'bg-emerald-50/80 border-emerald-100',
      iconBg: 'bg-emerald-500 text-white',
      trendColor: 'text-emerald-700',
      icon: Wallet,
    },
    {
      label: 'ACTIVE TOUR PACKAGES',
      value: tours.length || 12,
      trend: '+4 Kenyan circuits',
      bg: 'bg-blue-50/80 border-blue-100',
      iconBg: 'bg-blue-600 text-white',
      trendColor: 'text-blue-700',
      icon: Compass,
    },
    {
      label: 'AVG PACKAGE PRICE',
      value: formatKES(avgPackagePrice),
      trend: 'All rates in KES',
      bg: 'bg-indigo-50/80 border-indigo-100',
      iconBg: 'bg-indigo-600 text-white',
      trendColor: 'text-indigo-700',
      icon: TrendingUp,
    },
    {
      label: 'CONFIRMED BOOKINGS',
      value: '248',
      trend: '+12.4% vs last month',
      bg: 'bg-amber-50/80 border-amber-100',
      iconBg: 'bg-amber-500 text-white',
      trendColor: 'text-amber-700',
      icon: CalendarCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Kenya Tours Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor safari bookings, Kenyan Shilling (KES) revenue, and active tour packages.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Tour Package</span>
        </motion.button>
      </div>

      {/* Top 4 Pastel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              whileHover={{ y: -3 }}
              className={`rounded-2xl border p-5 flex items-center justify-between shadow-2xs ${card.bg}`}
            >
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  {card.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1.5">
                  {card.value}
                </p>
                <p className={`text-xs font-medium mt-1.5 ${card.trendColor}`}>
                  {card.trend}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${card.iconBg}`}
              >
                <Icon className="w-6 h-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Bookings & KES Revenue Trend */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Monthly Safari Bookings Overview
              </h2>
              <p className="text-xs text-slate-500">
                Peak wildlife migration & coastal holiday booking volume
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
              KES Billing Active
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyBookingData}>
                <defs>
                  <linearGradient id="safariBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value, name) =>
                    name === 'revenue' ? [formatKES(value), 'Revenue'] : [value, 'Bookings']
                  }
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#safariBlue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Kenyan Tour Categories Donut */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">Tour Categories</h2>
            <p className="text-xs text-slate-500">Distribution across Kenya circuits</p>
          </div>

          <div className="h-48 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-400 font-medium">Circuits</span>
              <span className="text-lg font-extrabold text-slate-900">100%</span>
            </div>
          </div>

          <div className="space-y-2 mt-2">
            {categoryData.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-slate-600 font-medium">{cat.name}</span>
                </div>
                <span className="font-bold text-slate-800">{cat.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Live Kenyan Tour Packages Table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Active Kenyan Tour Packages
            </h2>
            <p className="text-xs text-slate-500">
              Live database packages priced in Kenyan Shillings (KES)
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {tours.length} {tours.length === 1 ? 'Package' : 'Packages'} Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3.5 px-6">Tour Package</th>
                <th className="py-3.5 px-6">Destination</th>
                <th className="py-3.5 px-6">Duration</th>
                <th className="py-3.5 px-6">Rate (KES)</th>
                <th className="py-3.5 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loadingTours ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400">
                    Loading Kenyan tour packages...
                  </td>
                </tr>
              ) : tours.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-500">
                    No tours in database yet. Click <strong>+ New Tour Package</strong> above to add your first Kenyan tour!
                  </td>
                </tr>
              ) : (
                tours.map((tour) => (
                  <tr key={tour._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            tour.image ||
                            'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={tour.title}
                          className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{tour.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                            {tour.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-blue-600" />
                        {tour.location || 'Kenya'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {tour.duration} Days
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      {formatKES(tour.price)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        <Sparkles className="w-3 h-3" />
                        Active
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Animated Modal for Creating a New Kenyan Tour */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Create Kenyan Tour Package
                  </h3>
                  <p className="text-xs text-slate-500">
                    Publish a new tour priced in Kenyan Shillings (KES)
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {message && (
                <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tour Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Maasai Mara 3-Day Big Five Safari"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows="3"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    placeholder="Game drives, full-board camp accommodation, park entry fees..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Price (KES)
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      placeholder="45000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      required
                      placeholder="3"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Destination / Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Narok County, Kenya"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Publishing...' : 'Publish Tour (KES)'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}