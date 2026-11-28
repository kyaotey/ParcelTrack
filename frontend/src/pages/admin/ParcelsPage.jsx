import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Boxes, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';

const STATUS_FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PICKED_UP', label: 'Picked Up' },
  { key: 'IN_TRANSIT', label: 'In Transit' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
  { key: 'FAILED_ATTEMPT', label: 'Failed Attempt' },
  { key: 'RETURNED', label: 'Returned' },
];

export default function ParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const navigate = useNavigate();

  async function fetchParcels() {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/parcels');
      setParcels(data.parcels || []);
    } catch (err) {
      setError(err.message || 'Failed to load parcels');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchParcels();
  }, []);

  const statusCounts = useMemo(() => {
    const counts = { ALL: parcels.length };
    for (const p of parcels) {
      counts[p.status] = (counts[p.status] || 0) + 1;
    }
    return counts;
  }, [parcels]);

  const filteredParcels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parcels.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.trackingNumber.toLowerCase().includes(q) ||
        p.recipientName.toLowerCase().includes(q) ||
        p.senderName.toLowerCase().includes(q) ||
        p.destinationAddress.toLowerCase().includes(q)
      );
    });
  }, [parcels, search, statusFilter]);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Parcels</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage registered shipments, inspect statuses, and view tracking history.
          </p>
        </div>
        <button
          onClick={fetchParcels}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search & Status Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-6 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tracking number, sender, recipient, or destination..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map(({ key, label }) => {
            const active = statusFilter === key;
            const count = statusCounts[key] || 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                    active ? 'bg-indigo-500 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent mb-3" />
          <p className="text-sm text-slate-500">Loading parcels...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl border border-rose-200 shadow-sm p-8 text-center">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-900">{error}</p>
          <button
            onClick={fetchParcels}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Boxes className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-sm font-medium text-slate-900">No parcels match your filter</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search query or selecting a different status.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Tracking #</th>
                  <th className="py-3.5 px-4">Recipient</th>
                  <th className="py-3.5 px-4">Destination</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Agent</th>
                  <th className="py-3.5 px-4">Created</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredParcels.map((parcel) => (
                  <tr
                    key={parcel.id}
                    onClick={() => navigate(`/admin/parcels/${parcel.id}`)}
                    className="hover:bg-slate-50/80 transition cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {parcel.trackingNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">{parcel.recipientName}</p>
                      <p className="text-xs text-slate-500">{parcel.recipientPhone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                      {parcel.destinationAddress}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={parcel.status} />
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                      {parcel.deliveryType.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {parcel.delivery?.agent?.name || (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(parcel.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-indigo-600 font-medium text-xs">
                        View <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
