import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [bookedParcel, setBookedParcel] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchHubs() {
      setHubsLoading(true);
      setHubsError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load hubs.');
        }

        const list = Array.isArray(data)
          ? data
          : data.hubs || data.data || [];

        if (isMounted) {
          setHubs(list);
          if (list.length > 0) {
            const firstOperational =
              list.find((hub) => hub.isOperational !== false) || list[0];
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setHubsError(err.message || 'Unable to load hubs.');
        }
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  const parsedWeight = parseFloat(weightKg);
  const hasValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const estimatedCharge = hasValidWeight
    ? Math.round(
        (50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1)
      )
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }
    if (!hasValidWeight || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || 'Failed to book parcel. Please try again.');
        return;
      }

      const created = data.parcel || data.data || data;
      setBookedParcel(created);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Enter shipment details below for an instant tariff estimate and
          tracking ID.
        </p>
      </div>

      <div className="card form-card">
        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {error && <div className="alert alert-error">{error}</div>}
          {hubsError && <div className="alert alert-error">{hubsError}</div>}

          {bookedParcel && (
            <div className="alert alert-success" role="status">
              <p>
                Parcel booked successfully! Your Tracking ID:{' '}
                <strong className="tracking-highlight">
                  {bookedParcel.trackingId}
                </strong>
              </p>
              {bookedParcel.charge !== undefined && (
                <p>Confirmed charge: ₹{bookedParcel.charge}</p>
              )}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
            >
              {hubsLoading ? (
                <option value="">Loading hubs…</option>
              ) : hubs.length === 0 ? (
                <option value="">No hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city})
                    {hub.isOperational === false ? ' — Offline' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Rajkot"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weight-kg">Weight (kg)</label>
              <input
                id="weight-kg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="0.1 - 30"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="service-type">Service Type</label>
              <select
                id="service-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box" aria-live="polite">
            <span className="estimate-label">
              Estimated charge: ₹{estimatedCharge}
            </span>
            <span className="estimate-formula">
              Base ₹50 + ₹20/kg{serviceType === 'express' ? ' × 1.5 Express' : ''}
            </span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || hubsLoading}
          >
            {submitting ? 'Booking Parcel…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </section>
  );
}
