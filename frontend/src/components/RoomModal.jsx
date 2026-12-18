import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Building2, IndianRupee, Users, BedDouble, ArrowRight } from 'lucide-react';

// Styles reuse the bm-* classes from the BookingModal section in index.css (no new CSS needed)
const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 hover:border-white/30';

function Field({ icon: Icon, label, error, children }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300">
        <Icon className="h-4 w-4 text-teal-400" />
        {label}
      </label>
      <div className="bm-field relative">
        {children}
        <span className="bm-underline" />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-400">{error.message}</p>}
    </div>
  );
}

export default function RoomModal({ isOpen, onClose, onSubmit, initialRoom, isSubmitting }) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      roomName: '',
      monthlyRent: '',
      totalCapacity: '',
      availableBeds: '',
    },
  });

  const totalCapacityVal = watch('totalCapacity');

  useEffect(() => {
    if (isOpen) {
      if (initialRoom) {
        reset({
          roomName: initialRoom.roomName,
          monthlyRent: initialRoom.monthlyRent,
          totalCapacity: initialRoom.totalCapacity,
          availableBeds: initialRoom.availableBeds,
        });
      } else {
        reset({
          roomName: '',
          monthlyRent: '',
          totalCapacity: 2,
          availableBeds: 2,
        });
      }
    }
  }, [isOpen, initialRoom, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="bm-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#050912]/75 p-4 backdrop-blur-md"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <div className="bm-border w-full max-w-md rounded-[22px] p-[1.5px] shadow-2xl shadow-black/60">
        <div className="bm-card overflow-hidden rounded-[20px]">
          {/* Header */}
          <div className="bm-head flex items-center justify-between border-b border-white/10 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="bm-logo flex h-10 w-10 items-center justify-center rounded-xl text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 id="room-modal-title" className="text-lg font-bold tracking-tight text-white">
                  {initialRoom ? 'Edit Room Details' : 'Add New PG Room'}
                </h2>
                <p className="text-xs text-slate-400">
                  {initialRoom ? 'Update rent, capacity and beds' : 'Set up a room for new tenants'}
                </p>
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

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
            <div className="bm-in bm-d1">
              <Field icon={Building2} label="Room Name" error={errors.roomName}>
                <input
                  type="text"
                  placeholder="e.g., Room 302 - Deluxe Twin"
                  {...register('roomName', {
                    required: 'Room name is required',
                    minLength: { value: 2, message: 'Minimum 2 characters' },
                  })}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="bm-in bm-d2">
              <Field icon={IndianRupee} label="Monthly Rent (INR)" error={errors.monthlyRent}>
                <input
                  type="number"
                  min="0"
                  step="100"
                  placeholder="e.g., 8500"
                  {...register('monthlyRent', {
                    required: 'Monthly rent is required',
                    min: { value: 0, message: 'Rent cannot be negative' },
                    valueAsNumber: true,
                  })}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="bm-in bm-d3 grid grid-cols-2 gap-4">
              <Field icon={Users} label="Total Capacity" error={errors.totalCapacity}>
                <input
                  type="number"
                  min="1"
                  {...register('totalCapacity', {
                    required: 'Total capacity is required',
                    min: { value: 1, message: 'At least 1 bed' },
                    valueAsNumber: true,
                  })}
                  className={inputClass}
                />
              </Field>

              <Field icon={BedDouble} label="Available Beds" error={errors.availableBeds}>
                <input
                  type="number"
                  min="0"
                  {...register('availableBeds', {
                    required: 'Available beds is required',
                    min: { value: 0, message: 'Cannot be negative' },
                    validate: (val) =>
                      Number(val) <= Number(totalCapacityVal) || 'Cannot exceed capacity',
                    valueAsNumber: true,
                  })}
                  className={inputClass}
                />
              </Field>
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
                {isSubmitting ? 'Saving...' : initialRoom ? 'Save Changes' : 'Create Room'}
                {!isSubmitting && <ArrowRight className="arrow h-4 w-4" />}
              </button>
            </div>
          </form>

          <span className="bm-line" />
        </div>
      </div>
    </div>
  );
}