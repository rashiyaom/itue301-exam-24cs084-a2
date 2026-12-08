import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function LoginPage() {
  const [loginRole, setLoginRole] = useState('patient'); // 'patient' | 'doctor'
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const switchRoleTab = (roleTab) => {
    setLoginRole(roleTab);
    setIsRegister(false);
    setError('');
    setMessage('');
  };

  const fillDemoDoctor = () => {
    setEmail('doctor@medislot.com');
    setPassword('Doctor@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, phone, password },
        });
        setMessage('Registration successful! Please sign in.');
        setIsRegister(false);
        setPassword('');
      } else {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });

        if (loginRole === 'doctor' && data.user.role !== 'doctor') {
          logout();
          setError('This account does not have doctor privileges. Please use Patient Login.');
          return;
        }

        login(data.user, data.token);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '460px', marginTop: '2.5rem' }}>
      <div className="card">
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '1.25rem',
            borderBottom: '1px solid #e2e8f0',
            paddingBottom: '0.75rem',
          }}
        >
          <button
            type="button"
            className={`btn ${loginRole === 'patient' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => switchRoleTab('patient')}
          >
            Patient Login
          </button>
          <button
            type="button"
            className={`btn ${loginRole === 'doctor' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => switchRoleTab('doctor')}
          >
            Doctor Login
          </button>
        </div>

        <h2 style={{ marginTop: 0 }}>
          {isRegister
            ? 'Register Patient Account'
            : loginRole === 'doctor'
            ? 'Doctor Portal Sign In'
            : 'Patient Sign In'}
        </h2>

        {loginRole === 'doctor' && !isRegister && (
          <div
            style={{
              backgroundColor: '#f1f5f9',
              padding: '0.65rem 0.85rem',
              borderRadius: '6px',
              marginBottom: '1rem',
              fontSize: '0.85rem',
              color: '#334155',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>
              Seeded Doctor: <code>doctor@medislot.com</code> / <code>Doctor@123</code>
            </span>
            <button
              type="button"
              onClick={fillDemoDoctor}
              className="btn btn-secondary"
              style={{ padding: '0.25rem 0.55rem', fontSize: '0.78rem' }}
            >
              Autofill
            </button>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (10 digits)</label>
                <input
                  id="phone"
                  type="text"
                  pattern="\d{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting
              ? 'Please wait...'
              : isRegister
              ? 'Register'
              : loginRole === 'doctor'
              ? 'Login as Doctor'
              : 'Login as Patient'}
          </button>
        </form>

        {loginRole === 'patient' && (
          <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setMessage('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {isRegister
                ? 'Already have an account? Sign in'
                : 'New patient? Create an account'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
