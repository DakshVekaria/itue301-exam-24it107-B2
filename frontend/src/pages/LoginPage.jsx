import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, customer, role: currentRole, login, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === 'register'
          ? `${API_URL}/api/v1/auth/register`
          : `${API_URL}/api/v1/auth/login`;

      const payload =
        mode === 'register'
          ? {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              password,
              phone: phone.trim(),
            }
          : {
              email: email.trim().toLowerCase(),
              password,
            };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || 'Authentication failed. Please try again.');
        return;
      }

      const authToken = data.token || data.data?.token;
      const customerData =
        data.customer || data.user || data.data?.customer || data.data?.user;

      if (authToken && customerData) {
        login(customerData, authToken);
        navigate(customerData.role === 'agent' ? '/agent' : '/my-parcels');
        return;
      }

      if (mode === 'register') {
        setMode('login');
        setPassword('');
        setInfo('Account registered successfully. Please sign in.');
      } else {
        setError('Unexpected response from server.');
      }
    } catch {
      setError('Unable to reach the server. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container auth-page">
      <div className="card auth-card">
        <div className="card-header">
          <h1>
            {mode === 'login'
              ? 'Sign in to SwiftParcel'
              : 'Create a SwiftParcel Account'}
          </h1>
          <p className="subtitle">
            Book regional deliveries, track parcels in real time, and manage hub
            operations.
          </p>
        </div>

        {token ? (
          <div className="alert alert-info">
            <p>
              Signed in as <strong>{customer?.email}</strong> ({currentRole}).
            </p>
            <div className="inline-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  navigate(currentRole === 'agent' ? '/agent' : '/my-parcels')
                }
              >
                Go to Dashboard
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={logout}
              >
                Sign out
              </button>
            </div>
          </div>
        ) : null}

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
              setInfo('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
              setInfo('');
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {error && <div className="alert alert-error">{error}</div>}
          {info && <div className="alert alert-success">{info}</div>}

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="register-name">Full Name</label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Patel"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="register-phone">Phone Number</label>
              <input
                id="register-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
                ? 'Sign In'
                : 'Register'}
          </button>
        </form>
      </div>
    </section>
  );
}
