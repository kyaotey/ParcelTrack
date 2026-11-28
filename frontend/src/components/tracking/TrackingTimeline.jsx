import StatusBadge from '../common/StatusBadge';

const DOT_COLORS = {
  PENDING: 'bg-amber-500',
  PICKED_UP: 'bg-blue-500',
  IN_TRANSIT: 'bg-indigo-500',
  OUT_FOR_DELIVERY: 'bg-violet-500',
  DELIVERED: 'bg-emerald-500',
  FAILED_ATTEMPT: 'bg-rose-500',
  RETURNED: 'bg-slate-500',
};

export default function TrackingTimeline({ events = [], reverse = true }) {
  if (!events.length) {
    return (
      <div className="text-center py-8 text-slate-400 text-sm">
        No tracking events yet.
      </div>
    );
  }

  const ordered = reverse ? [...events].reverse() : events;

  return (
    <ol className="relative space-y-6">
      {ordered.map((event, idx) => {
        const isLatest = idx === 0;
        const dotColor = DOT_COLORS[event.status] || 'bg-slate-400';

        return (
          <li key={event.id || idx} className="relative pl-8">
            {idx < ordered.length - 1 && (
              <span className="absolute left-3 top-6 bottom-0 w-px bg-slate-200" />
            )}

            <span
              className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                isLatest ? 'ring-4 ring-indigo-100' : ''
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full ${dotColor} ${
                  isLatest ? '' : 'opacity-60'
                }`}
              />
            </span>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={event.status} />
                <span className="text-xs text-slate-400">
                  {new Date(event.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-900">
                {event.locationName || event.checkpoint?.name || 'Unknown location'}
              </p>
              {event.notes && (
                <p className="text-sm text-slate-500 mt-0.5">{event.notes}</p>
              )}
              {event.createdBy?.role && (
                <p className="text-xs text-slate-400 mt-1">
                  by {event.createdBy.role === 'AGENT' ? 'Delivery Agent' : 'Admin'}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
