import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav
      style={{
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        padding: '0.85rem 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          style={{ color: '#38bdf8', fontWeight: 700, fontSize: '1.15rem', textDecoration: 'none' }}
        >
          MediSlot Clinic
        </Link>

        {!token && (
          <Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none', fontSize: '0.95rem' }}>
            Login
          </Link>
        )}

        {token && (
          <>
            <Link to="/book" style={{ color: '#e2e8f0', textDecoration: 'none', fontSize: '0.95rem' }}>
              Book Appointment
            </Link>
            <Link
              to="/my-appointments"
              style={{ color: '#e2e8f0', textDecoration: 'none', fontSize: '0.95rem' }}
            >
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link
                to="/doctor"
                style={{ color: '#fbbf24', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600 }}
              >
                Doctor Panel
              </Link>
            )}
          </>
        )}
      </div>

      {token && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            {user?.name} ({role})
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
