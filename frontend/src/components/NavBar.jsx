import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-mark">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}
          {token && (
            <>
              {role === 'customer' && (
                <>
                  <Link to="/book" className="nav-link">
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className="nav-link">
                    My Parcels
                  </Link>
                </>
              )}
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="navbar-actions">
          {token ? (
            <>
              <span className="user-chip">
                {customer?.name || customer?.email || 'User'} ({role})
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <span className="nav-hint">Regional Courier Portal</span>
          )}
        </div>
      </div>
    </header>
  );
}

