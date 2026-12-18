import { CheckCircle2, Clock, XCircle } from 'lucide-react';

// Styles live in src/index.css (sb-* classes, see components.css)
const STATUS_STYLES = {
  Pending: { variant: 'sb-pending', icon: Clock },
  Approved: { variant: 'sb-approved', icon: CheckCircle2 },
  Rejected: { variant: 'sb-rejected', icon: XCircle },
};

export default function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = config.icon;

  return (
    <span
      className={`sb-badge ${config.variant} inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}