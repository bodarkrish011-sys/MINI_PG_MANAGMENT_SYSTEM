import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BedDouble,
  Building2,
  Check,
  Clock,
  Edit3,
  IndianRupee,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios.js';
import RoomModal from '../components/RoomModal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Pagination from '../components/Pagination.jsx';

// Styles live in src/index.css (ad-* classes, see components.css)

function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return undefined;
    }
    let raf;
    let start;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

function StatCard({ icon: Icon, label, value, suffix = '', iconClass, valueClass, delay }) {
  const shown = useCountUp(value);
  return (
    <div className={`ad-stat ad-in p-4 ${delay}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <Icon className={`ad-ico h-4 w-4 ${iconClass}`} />
      </div>
      <p className={`mt-2 text-2xl font-bold ${valueClass}`}>
        {shown}
        {suffix}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [bookings, setBookings] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);

  const [search, setSearch] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');

  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [savingRoom, setSavingRoom] = useState(false);
  const [processingBookingId, setProcessingBookingId] = useState(null);

  const fetchRooms = useCallback(async () => {
    setLoadingRooms(true);
    try {
      const params = { page, limit: 8 };
      if (search.trim()) params.search = search.trim();
      if (maxRent !== '') params.maxRent = maxRent;

      const { data } = await api.get('/rooms', { params });
      setRooms(data.rooms || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to fetch rooms'));
    } finally {
      setLoadingRooms(false);
    }
  }, [page, search, maxRent]);

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      const { data } = await api.get('/bookings', { params });
      setBookings(data.bookings || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to fetch booking requests'));
    } finally {
      setLoadingBookings(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRooms();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRooms]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setRoomModalOpen(true);
  };

  const handleOpenEdit = (room) => {
    setEditingRoom(room);
    setRoomModalOpen(true);
  };

  const handleSaveRoom = async (formData) => {
    setSavingRoom(true);
    try {
      if (editingRoom) {
        const { data } = await api.put(`/rooms/${editingRoom._id}`, formData);
        toast.success(data.message || 'Room updated');
      } else {
        const { data } = await api.post('/rooms', formData);
        toast.success(data.message || 'Room created');
      }
      setRoomModalOpen(false);
      setEditingRoom(null);
      fetchRooms();
      fetchBookings();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save room'));
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDeleteRoom = async (room) => {
    if (!window.confirm(`Delete "${room.roomName}" and its booking history?`)) {
      return;
    }
    try {
      const { data } = await api.delete(`/rooms/${room._id}`);
      toast.success(data.message || 'Room deleted');
      fetchRooms();
      fetchBookings();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete room'));
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    setProcessingBookingId(bookingId);
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(data.message || `Booking ${status.toLowerCase()}`);
      fetchBookings();
      fetchRooms();
    } catch (error) {
      toast.error(getErrorMessage(error, `Failed to mark booking as ${status}`));
    } finally {
      setProcessingBookingId(null);
    }
  };

  const totalBeds = rooms.reduce((sum, r) => sum + (r.totalCapacity || 0), 0);
  const availableBeds = rooms.reduce((sum, r) => sum + (r.availableBeds || 0), 0);
  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;

  return (
    <main className="ad-page mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="ad-in mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
            Administration Console
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            PG Rooms & Booking Requests
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage room inventory, bed capacity, and approve or reject incoming tenant requests.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="nb-cta inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Add New Room
        </button>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Building2}
          label="Total Rooms"
          value={pagination.total}
          iconClass="text-teal-400"
          valueClass="text-white"
          delay="ad-d1"
        />
        <StatCard
          icon={Users}
          label="Page Capacity"
          value={totalBeds}
          suffix=" Beds"
          iconClass="text-slate-300"
          valueClass="text-white"
          delay="ad-d2"
        />
        <StatCard
          icon={BedDouble}
          label="Available Beds"
          value={availableBeds}
          suffix=" Open"
          iconClass="text-teal-400"
          valueClass="text-teal-300"
          delay="ad-d3"
        />
        <StatCard
          icon={Clock}
          label="Pending Requests"
          value={pendingBookings}
          iconClass="text-amber-300"
          valueClass="text-amber-300"
          delay="ad-d4"
        />
      </div>

      {/* Section 1: Booking Requests */}
      <section className="ad-panel ad-in ad-d2 mb-8 p-5">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Booking Requests</h2>
            <p className="text-xs text-slate-400">
              Approving a request atomically decreases the room&apos;s available beds by 1.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`ad-pill rounded-full px-3 py-1 text-xs font-semibold ${
                  statusFilter === st ? 'is-active' : ''
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {loadingBookings ? (
            <div className="ad-skeleton h-32 rounded-xl" />
          ) : bookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No booking requests found for the selected status.
            </p>
          ) : (
            <table className="min-w-full divide-y divide-white/10 text-left text-sm">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4 pl-3">Applicant</th>
                  <th className="py-3 pr-4">Room</th>
                  <th className="py-3 pr-4">Beds Left</th>
                  <th className="py-3 pr-4">Move-in Date</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.map((booking, i) => {
                  const isPending = booking.status === 'Pending';
                  const bedsLeft = booking.roomId?.availableBeds ?? 0;
                  const isBusy = processingBookingId === booking._id;

                  return (
                    <tr
                      key={booking._id}
                      className="ad-row"
                      style={{ animationDelay: `${Math.min(i, 10) * 45}ms` }}
                    >
                      <td className="py-3.5 pr-4 pl-3">
                        <p className="font-semibold text-white">
                          {booking.userId?.name || 'Unknown User'}
                        </p>
                        <p className="text-xs text-slate-400">{booking.userId?.email || ''}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-medium text-slate-200">
                          {booking.roomId?.roomName || 'Deleted Room'}
                        </p>
                        {booking.roomId && (
                          <p className="text-xs text-slate-400">
                            ₹{booking.roomId.monthlyRent.toLocaleString('en-IN')} / mo
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`text-xs font-semibold ${
                            bedsLeft > 0 ? 'text-teal-300' : 'text-rose-300'
                          }`}
                        >
                          {bedsLeft} / {booking.roomId?.totalCapacity ?? 0}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-300">
                        {new Date(booking.bookingDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="py-3.5 pr-3 text-right">
                        {isPending ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy || bedsLeft <= 0}
                              title={
                                bedsLeft <= 0 ? 'No beds available to approve' : 'Approve booking'
                              }
                              onClick={() => handleBookingStatus(booking._id, 'Approved')}
                              className="ad-btn approve inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleBookingStatus(booking._id, 'Rejected')}
                              className="ad-btn danger inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-slate-500">Processed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Section 2: Rooms Inventory Management */}
      <section className="ad-panel ad-in ad-d3 p-5">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Room Inventory</h2>
            <p className="text-xs text-slate-400">
              Create, edit, or remove PG rooms and monitor bed availability.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search room..."
                className="ad-input w-full rounded-xl border border-white/15 bg-white/5 py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 hover:border-white/30 sm:w-52"
              />
            </div>
            <div className="relative">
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
                className="ad-input w-full rounded-xl border border-white/15 bg-white/5 py-2 pl-8 pr-3 text-sm text-white outline-none placeholder:text-slate-500 hover:border-white/30 sm:w-36"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {loadingRooms ? (
            <div className="ad-skeleton h-32 rounded-xl" />
          ) : rooms.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No rooms found. Click &ldquo;Add New Room&rdquo; to create one.
            </p>
          ) : (
            <table className="min-w-full divide-y divide-white/10 text-left text-sm">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4 pl-3">Room Name</th>
                  <th className="py-3 pr-4">Monthly Rent</th>
                  <th className="py-3 pr-4">Total Capacity</th>
                  <th className="py-3 pr-4">Available Beds</th>
                  <th className="py-3 pr-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rooms.map((room, i) => (
                  <tr
                    key={room._id}
                    className="ad-row"
                    style={{ animationDelay: `${Math.min(i, 10) * 45}ms` }}
                  >
                    <td className="py-3.5 pr-4 pl-3 font-semibold text-white">{room.roomName}</td>
                    <td className="py-3.5 pr-4 font-medium text-slate-200">
                      ₹{room.monthlyRent.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-300">{room.totalCapacity} Beds</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          room.availableBeds > 0
                            ? 'border-teal-400/30 bg-teal-400/10 text-teal-300'
                            : 'border-rose-400/30 bg-rose-400/10 text-rose-300'
                        }`}
                      >
                        {room.availableBeds} available
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(room)}
                          className="ad-btn ghost inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoom(room)}
                          className="ad-btn danger inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      </section>

      <RoomModal
        isOpen={roomModalOpen}
        onClose={() => {
          setRoomModalOpen(false);
          setEditingRoom(null);
        }}
        onSubmit={handleSaveRoom}
        initialRoom={editingRoom}
        isSubmitting={savingRoom}
      />
    </main>
  );
}