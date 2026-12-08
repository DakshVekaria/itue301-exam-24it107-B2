import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const NEXT_STATUS_LABEL = {
  booked: 'Mark In-Transit',
  'in-transit': 'Mark Out for Delivery',
  'out-for-delivery': 'Mark Delivered',
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadAgentData() {
      setLoading(true);
      setError('');
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const parcelsData = await parcelsRes.json().catch(() => ({}));
        const hubsData = await hubsRes.json().catch(() => ({}));

        if (!parcelsRes.ok) {
          throw new Error(parcelsData.message || 'Failed to load parcels.');
        }
        if (!hubsRes.ok) {
          throw new Error(hubsData.message || 'Failed to load hubs.');
        }

        if (isMounted) {
          setParcels(parcelsData.parcels || []);
          setHubs(hubsData.hubs || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load agent workspace.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAgentData();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcel) => {
    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex >= FLOW.length - 1) {
      return;
    }
    const nextStatus = FLOW[currentIndex + 1];

    setError('');
    setActionMessage('');
    setBusyId(parcel._id);
    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcel._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message || 'Failed to update parcel status.');
        return;
      }

      const updated = data.parcel;
      setParcels((prev) =>
        prev.map((item) =>
          item._id === updated._id
            ? { ...item, status: updated.status }
            : item
        )
      );
      setActionMessage(
        `Parcel ${parcel.trackingId} moved to "${updated.status}".`
      );
    } catch {
      setError('Unable to reach server while updating parcel status.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleHub = async (hubId) => {
    setError('');
    setActionMessage('');
    setBusyId(hubId);
    try {
      const response = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.message || 'Failed to toggle hub status.');
        return;
      }

      const updatedHub = data.hub;
      setHubs((prev) =>
        prev.map((h) => (h._id === updatedHub._id ? updatedHub : h))
      );
      setActionMessage(
        `${updatedHub.name} is now ${updatedHub.isOperational ? 'Operational' : 'Offline'}.`
      );
    } catch {
      setError('Unable to reach server while toggling hub.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Operations Panel</h1>
        <p className="subtitle">
          Advance parcel delivery statuses and toggle hub operational status.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      {loading ? (
        <div className="card loading-state" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Loading parcels and hubs…</span>
        </div>
      ) : (
        <>
          <div className="card">
            <h2 className="section-title">Parcel Status Updates</h2>
            {parcels.length === 0 ? (
              <p className="subtitle">No parcels found in the system yet.</p>
            ) : (
              <div className="agent-list">
                {parcels.map((parcel) => {
                  const nextLabel = NEXT_STATUS_LABEL[parcel.status];
                  return (
                    <div key={parcel._id} className="agent-row">
                      <div className="agent-row-info">
                        <strong className="parcel-tracking-id">
                          {parcel.trackingId}
                        </strong>
                        <span className="subtitle">
                          {parcel.originHubId?.city || 'Hub'} →{' '}
                          {parcel.destinationCity} · {parcel.weightKg} kg (
                          {parcel.serviceType}) · ₹{parcel.charge}
                        </span>
                        {parcel.customerId?.email && (
                          <span className="agent-meta">
                            Customer: {parcel.customerId.name} (
                            {parcel.customerId.email})
                          </span>
                        )}
                      </div>
                      <div className="agent-row-actions">
                        <span className="status-badge-plain">
                          {parcel.status}
                        </span>
                        {nextLabel ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                          >
                            {busyId === parcel._id ? 'Updating…' : nextLabel}
                          </button>
                        ) : (
                          <span className="agent-done-text">Final state</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="section-title">Hub Operational Controls</h2>
            <div className="agent-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="agent-row">
                  <div className="agent-row-info">
                    <strong>{hub.name}</strong>
                    <span className="subtitle">
                      {hub.city} — {hub.pincode}
                    </span>
                  </div>
                  <div className="agent-row-actions">
                    <span
                      className={`hub-badge ${hub.isOperational ? 'hub-on' : 'hub-off'}`}
                    >
                      {hub.isOperational ? 'Operational' : 'Offline'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={busyId === hub._id}
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      {busyId === hub._id ? 'Saving…' : 'Toggle Status'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
