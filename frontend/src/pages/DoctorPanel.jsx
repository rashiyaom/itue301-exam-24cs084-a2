import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

function formatDateDDMMYYYY(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { user, token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadPanelData() {
      try {
        const [apptData, docData] = await Promise.all([
          apiRequest('/appointments/doctor', { token }),
          apiRequest('/doctors'),
        ]);
        if (active) {
          setAppointments(apptData.appointments || []);
          setDoctors(docData.doctors || []);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load doctor panel data');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPanelData();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAdvanceStatus = async (appointmentId, nextStatus) => {
    setError('');
    setMessage('');
    try {
      const data = await apiRequest(`/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setAppointments((prev) =>
        prev.map((a) =>
          a._id === appointmentId ? { ...a, status: data.appointment.status } : a
        )
      );
      setMessage(
        `Appointment ${data.appointment.appointmentNo} moved to ${data.appointment.status}.`
      );
    } catch (err) {
      setError(err.message || 'Failed to update appointment status');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    setMessage('');
    try {
      const data = await apiRequest(`/doctors/${doctorId}`, {
        method: 'PATCH',
        token,
      });
      setDoctors((prev) =>
        prev.map((d) => (d._id === doctorId ? data.doctor : d))
      );
      setMessage(
        `Updated ${data.doctor.name} availability to ${
          data.doctor.isAvailable ? 'Available' : 'Unavailable'
        } (cache invalidated).`
      );
    } catch (err) {
      setError(err.message || 'Failed to update availability');
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h2 style={{ margin: 0 }}>Doctor Panel</h2>
          <span
            style={{
              backgroundColor: '#fef3c7',
              color: '#92400e',
              padding: '0.2rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            {user?.name} · Role: {user?.role}
          </span>
        </div>
        <p style={{ color: '#475569', marginBottom: 0 }}>
          View appointments booked for you, advance patient visit statuses, and manage doctor
          availability.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ marginTop: 0 }}>Bookings For You</h3>
        {loading ? (
          <p>Loading bookings...</p>
        ) : appointments.length === 0 ? (
          <p style={{ color: '#64748b', marginBottom: 0 }}>No appointments booked for you yet.</p>
        ) : (
          appointments.map((appt) => {
            const nextStatus = NEXT_STATUS[appt.status];
            const badgeColor = STATUS_COLORS[appt.status] || '#6b7280';
            return (
              <div
                key={appt._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  padding: '0.85rem 0',
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <strong>{appt.appointmentNo}</strong>
                    <span
                      style={{
                        backgroundColor: badgeColor,
                        color: '#ffffff',
                        padding: '0.15rem 0.6rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {appt.status}
                    </span>
                    {appt.visitType === 'video' && (
                      <span
                        style={{
                          backgroundColor: '#ede9fe',
                          color: '#5b21b6',
                          padding: '0.12rem 0.45rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        VIDEO
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.92rem', color: '#334155', marginTop: '0.2rem' }}>
                    <strong>Patient:</strong> {appt.patientId?.name || 'Patient'} (
                    {appt.patientId?.phone || 'N/A'})
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.15rem' }}>
                    <strong>Date:</strong> {formatDateDDMMYYYY(appt.date)} ·{' '}
                    <strong>Time:</strong> {appt.timeSlot} ·{' '}
                    <strong>Visit:</strong> {appt.visitType} ·{' '}
                    <strong>Fee:</strong> ₹{appt.fee}
                  </div>
                </div>

                <div>
                  {nextStatus && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleAdvanceStatus(appt._id, nextStatus)}
                    >
                      Move to {nextStatus}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Doctor Availability Controls</h3>
        {loading ? (
          <p>Loading doctors...</p>
        ) : (
          doctors.map((doc) => (
            <div
              key={doc._id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: '1px solid #e2e8f0',
                gap: '1rem',
              }}
            >
              <div>
                <strong>{doc.name}</strong> — {doc.specialization} (₹{doc.consultationFee})
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: doc.isAvailable ? '#166534' : '#991b1b',
                  }}
                >
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleToggleAvailability(doc._id)}
                >
                  Toggle Availability
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
