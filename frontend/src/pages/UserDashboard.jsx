import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BedDouble,
  Building2,
  Calendar,
  Clock,
  Filter,
  IndianRupee,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import useCountUp from '../hooks/useCountup';
import RoomCard from '../components/RoomCard';
import BookingModal from '../components/BookingModal';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';

// Styles live in src/index.css (ud-* and ad-* classes, see components.css)

const RENT_PRESETS = [
  { label: 'All Rents', min: '', max: '' },
  { label: 'Under ₹7,000', min: '', max: '7000' },
  { label: '₹7,000 - ₹10,000', min: '7000', max: '10000' },
  { label: 'Above ₹10,000', min: '10000', max: '' },
];

const inputClass =
  'ad-input w-full rounded-xl border border-white/15 bg-white/5 py-2 text-sm text-white outline-none placeholder:text-slate-500 hover:border-white/30';

function HeroStat({ label, value, valueClass }) {
  const shown = useCountUp(value);
  return (
    <div className="ad-stat px-5 py-2.5">
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className={`text-xl font-bold ${valueClass}`}>{shown}</p>
    </div>
  );
}

export default function UserDashboard() {
  const { user } = useAuthStore();
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [bookings, setBookings] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);

  const [search, setSearch] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const fetchRooms = useCallback(async () => {
    setLoadingRooms(true);
    try {
      const params = { page, limit: 6 };
      if (search.trim()) params.search = search.trim();
      if (minRent !== '') params.minRent = minRent;
      if (maxRent !== '') params.maxRent = maxRent;
      if (availableOnly) params.availableOnly = 'true';

      const { data } = await api.get('/rooms', { params });
      setRooms(data.rooms || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load PG rooms'));
    } finally {
      setLoadingRooms(false);
    }
  }, [page, search, minRent, maxRent, availableOnly]);

  const fetchMyBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load your bookings'));
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRooms();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRooms]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const handleBookClick = (room) => {
    if (room.availableBeds <= 0) {
      toast.error('No beds are available in this room');
      return;
    }
    setSelectedRoom(room);
  };

  const handleBookingSubmit = async (formData) => {
    if (!selectedRoom) return;
    setSubmittingBooking(true);
    try {
      const { data } = await api.post('/bookings', {
        roomId: selectedRoom._id,
        bookingDate: formData.bookingDate,
      });
      toast.success(data.message || 'Booking request submitted');
      setSelectedRoom(null);
      fetchMyBookings();
      fetchRooms();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not submit booking request'));
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      const { data } = await api.delete(`/bookings/${bookingId}`);
      toast.success(data.message || 'Booking cancelled');
      fetchMyBookings();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to cancel booking'));
    }
  };

  const applyRentPreset = (min, max) => {
    setMinRent(min);
    setMaxRent(max);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setMinRent('');
    setMaxRent('');
    setAvailableOnly(false);
    setPage(1);
  };

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length;

  return (
    <main className="ad-page mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="ad-panel ad-in mb-8 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <span className="ud-orb a" />
        <span className="ud-orb b" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
            Resident Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Find Your Ideal PG Room, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            Browse real-time bed availability, compare monthly rent, and track booking approvals.
          </p>
        </div>
        <div className="relative flex shrink-0 gap-3">
          <HeroStat label="Pending" value={pendingCount} valueClass="text-amber-300" />
          <HeroStat label="Approved" value={approvedCount} valueClass="text-teal-300" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left/Main Column: Available Rooms */}
        <section className="lg:col-span-8">
          <div className="ad-panel ad-in ad-d1 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-teal-400" />
                <h2 className="text-lg font-bold text-white">Available PG Rooms</h2>
                <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2.5 py-0.5 text-xs font-semibold text-teal-300">
                  {pagination.total} found
                </span>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="ad-btn ghost inline-flex items-center gap-1.5 self-start rounded-lg px-2.5 py-1.5 text-xs font-semibold sm:self-auto"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>

            {/* Search & Rent Filters */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search room by name..."
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>

              <div className="relative sm:col-span-3">
                <IndianRupee className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="number"
                  min="0"
                  value={minRent}
                  onChange={(e) => {
                    setMinRent(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Min rent"
                  className={`${inputClass} pl-8 pr-3`}
                />
              </div>

              <div className="relative sm:col-span-3">
                <IndianRupee className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="number"
                  min="0"
                  value={maxRent}
                  onChange={(e) => {
                    setMaxRent(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Max rent"
                  className={`${inputClass} pl-8 pr-3`}
                />
              </div>

              <div className="flex items-center sm:col-span-1 sm:justify-end">
                <button
                  type="button"
                  title="Only show rooms with open beds"
                  onClick={() => {
                    setAvailableOnly((prev) => !prev);
                    setPage(1);
                  }}
                  className={`ad-pill flex w-full items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold ${
                    availableOnly ? 'is-active' : ''
                  }`}
                >
                  <Filter className="h-4 w-4" />
                  <span className="sm:hidden">Available Only</span>
                </button>
              </div>
            </div>

            {/* Quick Rent Preset Pills */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {RENT_PRESETS.map((preset) => {
                const active = minRent === preset.min && maxRent === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyRentPreset(preset.min, preset.max)}
                    className={`ad-pill rounded-full px-3 py-1 text-xs font-medium ${
                      active ? 'is-active' : ''
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Room Cards Grid */}
          <div className="mt-5">
            {loadingRooms ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="ad-skeleton h-60 rounded-2xl border border-white/10" />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="ad-in rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-10 text-center">
                <BedDouble className="ud-float mx-auto h-10 w-10 text-teal-400/60" />
                <h3 className="mt-3 text-base font-semibold text-white">
                  No rooms match your filters
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Try adjusting your search keyword or monthly rent range.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {rooms.map((room, i) => (
                  <RoomCard
                    key={room._id}
                    room={room}
                    index={i}
                    onBook={handleBookClick}
                    userRole={user?.role}
                  />
                ))}
              </div>
            )}

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </section>

        {/* Right Column: My Booking History */}
        <aside className="lg:col-span-4">
          <div className="ad-panel ad-in ad-d2 p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-teal-400" />
                <h2 className="text-lg font-bold text-white">My Bookings</h2>
              </div>
              <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2.5 py-0.5 text-xs font-semibold text-teal-300">
                {bookings.length}
              </span>
            </div>

            {loadingBookings ? (
              <div className="mt-4 space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="ad-skeleton h-24 rounded-xl" />
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="py-10 text-center">
                <Calendar className="ud-float mx-auto h-9 w-9 text-teal-400/60" />
                <p className="mt-2.5 text-sm font-medium text-slate-200">No booking requests yet</p>
                <p className="mt-1 text-xs text-slate-400">
                  Select an available room to submit your first request.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {bookings.map((booking, i) => (
                  <div
                    key={booking._id}
                    className="ud-book rounded-xl p-3.5"
                    style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {booking.roomId?.roomName || 'Room unavailable'}
                        </p>
                        {booking.roomId && (
                          <p className="mt-0.5 text-xs font-semibold text-teal-300">
                            ₹{booking.roomId.monthlyRent.toLocaleString('en-IN')} / mo
                          </p>
                        )}
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
                      <span>
                        Move-in:{' '}
                        <strong className="text-slate-200">
                          {new Date(booking.bookingDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </strong>
                      </span>

                      {booking.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(booking._id)}
                          className="ad-btn danger inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold"
                        >
                          <Trash2 className="h-3 w-3" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <BookingModal
        room={selectedRoom}
        isOpen={Boolean(selectedRoom)}
        onClose={() => setSelectedRoom(null)}
        onSubmit={handleBookingSubmit}
        isSubmitting={submittingBooking}
      />
    </main>
  );
}