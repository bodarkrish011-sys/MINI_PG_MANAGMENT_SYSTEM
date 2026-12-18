import { BedDouble, IndianRupee, Users, CalendarCheck } from 'lucide-react';

// Styles live in src/index.css (rc-* classes, see components.css)
export default function RoomCard({ room, onBook, isAdmin, userRole, index = 0 }) {
  const isFull = room.availableBeds <= 0;
  const occupiedBeds = Math.max(0, room.totalCapacity - room.availableBeds);
  const occupancyPct = room.totalCapacity > 0
    ? Math.round((occupiedBeds / room.totalCapacity) * 100)
    : 100;

  return (
    <div
      className={`rc-card ${isFull ? 'is-full' : ''}`}
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <div className="rc-inner">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="rc-title text-base font-bold text-white">{room.roomName}</h3>
              <p className="mt-1 flex items-center text-2xl font-extrabold text-white">
                <IndianRupee className="rc-price-icon h-5 w-5 text-teal-400" />
                {room.monthlyRent.toLocaleString('en-IN')}
                <span className="ml-1 text-xs font-medium text-slate-400">/ month</span>
              </p>
            </div>
            <span
              className={`rc-badge shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                isFull
                  ? 'border-rose-400/30 bg-rose-400/10 text-rose-300'
                  : 'border-teal-400/30 bg-teal-400/10 text-teal-300'
              }`}
            >
              <span className={`rc-dot ${isFull ? 'full' : ''}`} />
              {isFull ? 'Full' : `${room.availableBeds} Bed${room.availableBeds > 1 ? 's' : ''} Open`}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rc-stat flex items-center gap-2 rounded-xl p-3 text-slate-300">
              <Users className="h-4 w-4 text-teal-400" />
              <div>
                <p className="text-[11px] text-slate-500">Capacity</p>
                <p className="font-semibold text-white">{room.totalCapacity} Beds</p>
              </div>
            </div>
            <div className="rc-stat flex items-center gap-2 rounded-xl p-3 text-slate-300">
              <BedDouble className={`h-4 w-4 ${isFull ? 'text-rose-400' : 'text-amber-300'}`} />
              <div>
                <p className="text-[11px] text-slate-500">Available</p>
                <p className="font-semibold text-white">{room.availableBeds} Left</p>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-400">
              <span>Occupancy</span>
              <span>
                <span className="font-semibold text-white">{occupiedBeds}</span>/{room.totalCapacity} filled
              </span>
            </div>
            <div className="rc-track w-full overflow-hidden rounded-full">
              <div
                className={`rc-bar ${isFull ? 'full' : ''}`}
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="button"
            disabled={isFull}
            onClick={() => onBook(room)}
            className={`rc-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              isFull ? 'cursor-not-allowed text-slate-500' : 'text-white'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            {isFull
              ? 'No Beds Available'
              : isAdmin || userRole === 'Admin'
              ? 'Request Booking (Preview)'
              : 'Request Booking'}
          </button>
        </div>

        <span className="rc-line" />
      </div>
    </div>
  );
}