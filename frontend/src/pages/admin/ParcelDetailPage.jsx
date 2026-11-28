import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Key, MapPin, User, Phone, Package, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';
import TrackingTimeline from '../../components/tracking/TrackingTimeline';

const VALID_TRANSITIONS = {
  PENDING: ['PICKED_UP', 'RETURNED'],
  PICKED_UP: ['IN_TRANSIT', 'FAILED_ATTEMPT', 'RETURNED'],
  IN_TRANSIT: ['OUT_FOR_DELIVERY', 'FAILED_ATTEMPT', 'RETURNED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED_ATTEMPT', 'RETURNED'],
  FAILED_ATTEMPT: ['OUT_FOR_DELIVERY', 'RETURNED'],
  DELIVERED: [],
  RETURNED: [],
};

const LOCATION_PRESETS = [
  { label: 'Accra Central Hub', locationName: 'Accra Central Hub', lat: 5.6037, lng: -0.187 },
  { label: 'Kumasi Sorting Centre', locationName: 'Kumasi Sorting Centre', lat: 6.6885, lng: -1.6244 },
  { label: 'Tamale Dispatch Branch', locationName: 'Tamale Dispatch Branch', lat: 9.4008, lng: -0.8393 },
  { label: 'Takoradi Regional Hub', locationName: 'Takoradi Regional Hub', lat: 4.9016, lng: -1.7831 },
];

export default function ParcelDetailPage() {
  const { id } = useParams();
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add-event form state
  const [nextStatus, setNextStatus] = useState('');
  const [locationName, setLocationName] = useState('Accra Central Hub');
  const [lat, setLat] = useState(5.6037);
  const [lng, setLng] = useState(-0.187);
  const [notes, setNotes] = useState('');
  const [submittingEvent, setSubmittingEvent] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(`/parcels/${id}`);
      setParcel(data.parcel);
      const allowed = VALID_TRANSITIONS[data.parcel.status] || [];
      setNextStatus(allowed[0] || '');
    } catch (err) {
      setError(err.message || 'Failed to load parcel');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  function applyPreset(preset) {
    setLocationName(preset.locationName);
    setLat(preset.lat);
    setLng(preset.lng);
  }

  async function handleAddEvent(e) {
    e.preventDefault();
    if (!nextStatus) return;
    setSubmittingEvent(true);
    try {
      await api.post(`/parcels/${id}/events`, {
        status: nextStatus,
        locationName,
        lat: Number(lat),
        lng: Number(lng),
        notes: notes.trim() || undefined,
      });
      toast.success(`Status updated to ${nextStatus.replaceAll('_', ' ')}`);
      setNotes('');
      await load();
    } catch (err) {
      toast.error(err.message || 'Failed to add tracking event');
    } finally {
      setSubmittingEvent(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl max-w-2xl">
          {error}
        </div>
        <Link
          to="/admin/parcels"
          className="inline-flex items-center gap-2 text-indigo-600 hover:underline mt-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to parcels
        </Link>
      </div>
    );
  }

  if (!parcel) return null;

  return (
    <div className="p-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin/parcels" className="p-2 rounded-lg hover:bg-slate-100 transition">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-mono">
              {parcel.trackingNumber}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={parcel.status} />
              <span className="text-xs text-slate-500">
                Created {new Date(parcel.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={load}
          className="p-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - PIN + Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
            <Key className="w-5 h-5 text-amber-600" />
            <div>
              <p className="text-xs font-medium text-amber-900 uppercase">Delivery PIN</p>
              <p className="text-xl font-mono font-bold text-amber-900 tracking-widest">
                {parcel.deliveryPin}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Tracking Timeline</h2>
            <TrackingTimeline events={parcel.trackingEvents} reverse={true} />
          </div>

          {/* Add Tracking Event Form */}
          {(VALID_TRANSITIONS[parcel.status] || []).length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <PlusCircle className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-semibold text-slate-900">Record Tracking Event</h2>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {LOCATION_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition cursor-pointer ${
                      locationName === preset.locationName
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddEvent} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Next Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      {(VALID_TRANSITIONS[parcel.status] || []).map((st) => (
                        <option key={st} value={st}>
                          {st.replaceAll('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Location Name
                    </label>
                    <input
                      type="text"
                      required
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Notes (optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Scanned at sorting hub"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingEvent}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition cursor-pointer"
                >
                  {submittingEvent ? 'Saving event...' : 'Add Tracking Event'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right column - Metadata cards */}
        <div className="space-y-4">
          <InfoCard title="Sender" icon={User}>
            <p className="font-medium text-slate-900">{parcel.senderName}</p>
            <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
              <Phone className="w-3.5 h-3.5" /> {parcel.senderPhone}
            </p>
          </InfoCard>

          <InfoCard title="Recipient" icon={User}>
            <p className="font-medium text-slate-900">{parcel.recipientName}</p>
            <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
              <Phone className="w-3.5 h-3.5" /> {parcel.recipientPhone}
            </p>
          </InfoCard>

          <InfoCard title="Route" icon={MapPin}>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-slate-400">Pickup</p>
                <p className="text-slate-900">{parcel.pickupAddress}</p>
              </div>
              <div className="border-t border-slate-100 pt-2">
                <p className="text-xs text-slate-400">Destination</p>
                <p className="text-slate-900">{parcel.destinationAddress}</p>
              </div>
            </div>
          </InfoCard>

          <InfoCard title="Delivery Details" icon={Package}>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Type</dt>
                <dd className="font-medium text-slate-900">{parcel.deliveryType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Weight</dt>
                <dd className="font-medium text-slate-900">{parcel.weightKg} kg</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">ETA</dt>
                <dd className="font-medium text-slate-900">
                  {new Date(parcel.estimatedDeliveryAt).toLocaleDateString()}
                </dd>
              </div>
              {parcel.currentCheckpoint && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Location</dt>
                  <dd className="font-medium text-slate-900">{parcel.currentCheckpoint.name}</dd>
                </div>
              )}
            </dl>
          </InfoCard>

          {parcel.delivery && (
            <InfoCard title="Assigned Agent" icon={User}>
              <p className="font-medium text-slate-900">{parcel.delivery.agent.name}</p>
              {parcel.delivery.agent.phone && (
                <p className="text-sm text-slate-500">{parcel.delivery.agent.phone}</p>
              )}
              {parcel.delivery.agent.vehicleInfo && (
                <p className="text-xs text-slate-400 mt-1">{parcel.delivery.agent.vehicleInfo}</p>
              )}
              <div className="mt-2 pt-2 border-t border-slate-100 flex gap-3 text-xs">
                <span className="text-slate-500">Attempts: {parcel.delivery.attemptCount}</span>
                <span className="text-slate-500">PIN attempts: {parcel.delivery.pinAttempts}</span>
              </div>
            </InfoCard>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-slate-400" />
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</h3>
      </div>
      {children}
    </div>
  );
}
