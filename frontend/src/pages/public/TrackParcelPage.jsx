import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Package, Search, MapPin, Calendar, Truck, AlertCircle, LogIn } from 'lucide-react';
import { api } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';
import TrackingTimeline from '../../components/tracking/TrackingTimeline';

const SAMPLE_TRACKING_NUMBERS = [
  'PT-20261127-0001',
  'PT-20261127-0003',
  'PT-20261127-0004',
  'PT-20261127-0005',
];

export default function TrackParcelPage() {
  const { trackingNumber: paramTn } = useParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(paramTn || '');
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function lookupParcel(tn) {
    const clean = tn.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setParcel(null);
    try {
      const data = await api.get(`/tracking/${encodeURIComponent(clean)}`);
      setParcel(data.parcel);
    } catch (err) {
      setError(err.message || 'Parcel not found');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (paramTn) {
      setQuery(paramTn);
      lookupParcel(paramTn);
    }
  }, [paramTn]);

  function handleSubmit(e) {
    e.preventDefault();
    const clean = query.trim().toUpperCase();
    if (!clean) return;
    if (clean === (paramTn || '').toUpperCase()) {
      lookupParcel(clean);
    } else {
      navigate(`/track/${encodeURIComponent(clean)}`);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Public Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/track" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">ParcelTrack</span>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition"
          >
            <LogIn className="w-4 h-4" />
            Staff Login
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Hero Search Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Track your parcel
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Enter your ParcelTrack tracking number to view live shipment status and checkpoint history.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. PT-20261127-0003"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono uppercase"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer"
            >
              {loading ? 'Searching...' : 'Track Parcel'}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Try sample:</span>
            {SAMPLE_TRACKING_NUMBERS.map((tn) => (
              <button
                key={tn}
                type="button"
                onClick={() => navigate(`/track/${tn}`)}
                className="px-2.5 py-1 text-xs font-mono bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 rounded-md transition cursor-pointer"
              >
                {tn}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent mb-3" />
            <p className="text-sm text-slate-500">Looking up shipment...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-900">{error}</p>
            <p className="text-xs text-slate-500 mt-1">
              Check the tracking number and try again.
            </p>
          </div>
        )}

        {!loading && !error && parcel && (
          <div className="space-y-6">
            {/* Summary Banner */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                    Tracking Number
                  </p>
                  <h2 className="text-2xl font-bold font-mono text-slate-900 mt-0.5">
                    {parcel.trackingNumber}
                  </h2>
                </div>
                <StatusBadge status={parcel.status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Current Checkpoint</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {parcel.currentCheckpoint?.name || 'Origin Registered'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Estimated Delivery</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {new Date(parcel.estimatedDeliveryAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Service & Weight</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {parcel.deliveryType.replace('_', ' ')} • {parcel.weightKg} kg
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Two-column Timeline & Route/Map */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Shipment Journey
                </h3>
                <TrackingTimeline events={parcel.trackingEvents} reverse={false} />
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-4">
                    Route Details
                  </h3>
                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-400">From</p>
                      <p className="font-medium text-slate-900">{parcel.senderName}</p>
                      <p className="text-slate-600">{parcel.pickupAddress}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{parcel.senderPhone}</p>
                    </div>
                    <div className="border-t border-slate-100 pt-4">
                      <p className="text-xs text-slate-400">To</p>
                      <p className="font-medium text-slate-900">{parcel.recipientName}</p>
                      <p className="text-slate-600">{parcel.destinationAddress}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{parcel.recipientPhone}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
                  <MapPin className="w-7 h-7 text-indigo-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-900">Interactive Route Map</p>
                  <p className="text-xs text-slate-500 mt-1">
                    MapLibre GL JS route & checkpoint pins coming on Day 3.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
