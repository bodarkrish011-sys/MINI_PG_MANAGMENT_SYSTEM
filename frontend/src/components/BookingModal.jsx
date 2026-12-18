import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, IndianRupee, X, BedDouble, Clock, ArrowRight, Building2 } from 'lucide-react';

/*
  Same design language as Navbar:
  Ink #0b1220 / #111a2e · Teal #14b8a6 / #2dd4bf · Gold #f5c451 (status only) · Mist #e2e8f0 / #94a3b8
*/

export default function BookingModal({ room, isOpen, onClose, onSubmit, isSubmitting }) {
  const todayStr = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { bookingDate: todayStr } });

  useEffect(() => {
    if (isOpen) reset({ bookingDate: todayStr });
  }, [isOpen, reset, todayStr]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !room) return null;

  const bedsPercent = Math.round((room.availableBeds / room.totalCapacity) * 100) || 0;

  return (
    <div
      className="bm-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#050912]/75 p-4 backdrop-blur-md"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bm-border w-full max-w-md rounded-[22px] p-[1.5px] shadow-2xl shadow-black/60">
        <div className="bm-card overflow-hidden rounded-[20px]">
          {/* Header (logo block like the navbar) */}
          <div className="bm-head flex items-center justify-between border-b border-white/10 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="bm-logo flex h-10 w-10 items-center justify-center rounded-xl text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 id="booking-modal-title" className="text-lg font-bold tracking-tight text-white">
                  Confirm Booking Request
                </h2>
                <p className="text-xs text-slate-400">Reserve your bed in a few seconds</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="bm-close rounded-lg p-1.5 text-slate-400"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6">
            {/* Room summary chip */}
            <div className="bm-in bm-d1 bm-chip">
              <div className="bm-chip-inner p-4">
                <p className="text-sm font-bold text-white">{room.roomName}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center font-semibold text-teal-300">
                    <IndianRupee className="h-3.5 w-3.5" />
                    {room.monthlyRent.toLocaleString('en-IN')} / month
                  </span>
                  <span className="flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5 text-slate-500" />
                    {room.availableBeds} of {room.totalCapacity} beds available
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="bm-bar h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600"
                    style={{ width: `${bedsPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <div className="bm-in bm-d2">
                <label htmlFor="bookingDate" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300">
                  <Calendar className="h-4 w-4 text-teal-400" />
                  Move-in / Booking Date
                </label>
                <div className="bm-field relative">
                  <input
                    id="bookingDate"
                    type="date"
                    min={todayStr}
                    {...register('bookingDate', { required: 'Booking date is required' })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none hover:border-white/30"
                  />
                  <span className="bm-underline" />
                </div>
                {errors.bookingDate && (
                  <p className="mt-1 text-xs font-medium text-rose-400">{errors.bookingDate.message}</p>
                )}
              </div>

              <div className="bm-in bm-d3 flex items-start gap-2.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] px-3.5 py-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <p className="text-xs leading-relaxed text-slate-400">
                  Your request will be submitted with{' '}
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 font-semibold text-amber-300">
                    <span className="bm-pdot h-1.5 w-1.5 rounded-full bg-amber-300" />
                    Pending
                  </span>{' '}
                  status until an administrator approves it.
                </p>
              </div>

              <div className="bm-in bm-d4 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="bm-secondary rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bm-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && (
                    <span className="bm-loader h-4 w-4 rounded-full border-2 border-white/40 border-t-white" />
                  )}
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  {!isSubmitting && <ArrowRight className="arrow h-4 w-4" />}
                </button>
              </div>
            </form>
          </div>

          <span className="bm-line" />
        </div>
      </div>
    </div>
  );
}