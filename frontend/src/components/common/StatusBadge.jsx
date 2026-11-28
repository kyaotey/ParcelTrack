const STATUS_STYLES = {
  PENDING: {
    label: 'Pending',
    classes: 'bg-amber-100 text-amber-700',
  },
  PICKED_UP: {
    label: 'Picked Up',
    classes: 'bg-sky-100 text-sky-700',
  },
  IN_TRANSIT: {
    label: 'In Transit',
    classes: 'bg-indigo-100 text-indigo-700',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    classes: 'bg-violet-100 text-violet-700',
  },
  DELIVERED: {
    label: 'Delivered',
    classes: 'bg-emerald-100 text-emerald-700',
  },
  FAILED_ATTEMPT: {
    label: 'Failed Attempt',
    classes: 'bg-rose-100 text-rose-700',
  },
  RETURNED: {
    label: 'Returned',
    classes: 'bg-slate-200 text-slate-700',
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_STYLES[status] || {
    label: status || 'Unknown',
    classes: 'bg-slate-100 text-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
