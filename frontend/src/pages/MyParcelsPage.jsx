import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load parcels');
        }

        const data = await response.json();
        const list = Array.isArray(data)
          ? data
          : data.parcels || data.data || [];

        if (isMounted) {
          setParcels(list);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const target = parcels.find((parcel) => parcel.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setActionError(data.message || 'Unable to cancel parcel.');
        return;
      }

      const updatedParcel = data.parcel || data.data || data;

      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === updatedParcel._id || parcel.trackingId === trackingId
            ? updatedParcel
            : parcel
        )
      );
    } catch {
      setActionError('Unable to cancel parcel. Please try again.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header toolbar">
        <div>
          <h1>My Parcels</h1>
          <p className="subtitle">
            Track active shipments and cancel bookings prior to dispatch.
          </p>
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Filter by status</label>
          <select
            id="status-filter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading ? (
        <div className="card loading-state" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Loading your parcels…</span>
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <p>
            {parcels.length === 0
              ? 'No parcels booked yet.'
              : `No parcels with status "${statusFilter}".`}
          </p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
