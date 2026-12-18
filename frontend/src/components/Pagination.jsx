import { ChevronLeft, ChevronRight } from 'lucide-react';


export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const progress = Math.min(100, Math.max(0, (page / totalPages) * 100));

  return (
    <nav className="pg-wrap mt-6" aria-label="Pagination">
      <div className="pg-track">
        <div className="pg-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="pg-chip">
          <p className="pg-chip-inner px-3 py-1.5 text-xs font-medium text-slate-400">
            Page{' '}
            <span key={page} className="pg-num font-bold text-teal-300">
              {page}
            </span>{' '}
            of <span className="font-semibold text-white">{totalPages}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="pg-btn prev inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="pg-btn next inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <span className="pg-line" />
    </nav>
  );
}