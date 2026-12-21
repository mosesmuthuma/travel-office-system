import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Search, ArrowUpRight, Compass } from 'lucide-react';
import API from '../services/api';
import { formatKES } from '../utils/formatCurrency';

export default function TourList() {
  const outletContext = useOutletContext();
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(outletContext?.searchQuery || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (typeof outletContext?.searchQuery === 'string') {
      setSearch(outletContext.searchQuery);
    }
  }, [outletContext?.searchQuery]);

 const fetchTours = async () => {
  try {
    setLoading(true);
    setError('');
    const res = await API.get('/tours');
    setTours(res.data.data || res.data || []);
  } catch {
    setError('Could not load Kenyan tours. Please try again.');
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchTours();
}, []);

const [appliedFilters, setAppliedFilters] = useState({
  minPrice: '',
  maxPrice: '',
  sort: '',
});

const handleFilterSubmit = (e) => {
  e.preventDefault();
  setAppliedFilters({ minPrice, maxPrice, sort });
};

const handleReset = () => {
  setSearch('');
  setMinPrice('');
  setMaxPrice('');
  setSort('');
  setAppliedFilters({ minPrice: '', maxPrice: '', sort: '' });
};

const visibleTours = useMemo(() => {
  const normalize = (v = '') => String(v).toLowerCase().replace(/[^a-z0-9]/g, '');
  const q = normalize(search);
  const min = appliedFilters.minPrice === '' ? null : Number(appliedFilters.minPrice);
  const max = appliedFilters.maxPrice === '' ? null : Number(appliedFilters.maxPrice);

  const filtered = tours.filter((tour) => {
    const haystack = normalize(
      `${tour.title || ''} ${tour.location || ''} ${tour.description || ''}`
    );
    const price = Number(tour.price ?? tour.priceKes ?? 0);

    const matchSearch = !q || haystack.includes(q);
    const matchMin = min === null || Number.isNaN(min) || price >= min;
    const matchMax = max === null || Number.isNaN(max) || price <= max;
    return matchSearch && matchMin && matchMax;
  });

  const sorted = [...filtered];
  if (appliedFilters.sort === 'price_asc') {
    sorted.sort((a, b) => Number(a.price ?? a.priceKes ?? 0) - Number(b.price ?? b.priceKes ?? 0));
  }
  if (appliedFilters.sort === 'price_desc') {
    sorted.sort((a, b) => Number(b.price ?? b.priceKes ?? 0) - Number(a.price ?? a.priceKes ?? 0));
  }
  if (appliedFilters.sort === 'duration_asc') {
    sorted.sort((a, b) => Number(a.duration ?? a.days ?? 0) - Number(b.duration ?? b.days ?? 0));
  }
  return sorted;
}, [tours, search, appliedFilters]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Explore Kenyan Tour Packages
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Safaris, coastal escapes, and mountain treks priced transparently in Kenyan Shillings (KES).
        </p>
      </div>

      {/* Filter Bar */}
      <form
  onSubmit={handleFilterSubmit}
  className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-2xs"
>
  <div className="relative min-w-[220px] flex-1">
    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    <input
      type="text"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search Maasai Mara, Diani, Amboseli..."
      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
    />
  </div>

  <input
    type="number"
    min="0"
    value={minPrice}
    onChange={(e) => setMinPrice(e.target.value)}
    placeholder="Min KES"
    className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
  />

  <input
    type="number"
    min="0"
    value={maxPrice}
    onChange={(e) => setMaxPrice(e.target.value)}
    placeholder="Max KES"
    className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
  />

  <select
    value={sort}
    onChange={(e) => setSort(e.target.value)}
    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
  >
    <option value="">Sort By</option>
    <option value="price_asc">Price: Low to High</option>
    <option value="price_desc">Price: High to Low</option>
    <option value="duration_asc">Shortest Trip</option>
  </select>

  <button
    type="submit"
    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
  >
    Filter
  </button>

  {(search || appliedFilters.minPrice || appliedFilters.maxPrice || appliedFilters.sort) && (
    <button
      type="button"
      onClick={handleReset}
      className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
    >
      Reset
    </button>
  )}
</form>

      {/* Error / Loading / Empty States */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-white border border-slate-200/80 animate-pulse p-4 space-y-4"
            >
              <div className="h-40 rounded-xl bg-slate-100" />
              <div className="h-4 w-2/3 rounded bg-slate-100" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : visibleTours.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-3">
          <Compass className="w-10 h-10 text-blue-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">No matching Kenyan tours found</h2>
          <p className="text-sm text-slate-500">
            Try clearing your price filters or searching another destination.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleTours.map((tour, idx) => (
            <motion.div
              key={tour._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.35 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate(`/tours/${tour._id}`)}
              className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={
                      tour.image ||
                      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={tour.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-xs font-bold text-slate-900 shadow-2xs">
                    {formatKES(tour.price)}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-blue-600 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {tour.location || 'Kenya'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {tour.duration} Days
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {tour.title}
                  </h3>

                  <p className="text-sm text-slate-500 line-clamp-2">
                    {tour.description}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-blue-600">
                <span>View Tour & Book</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}