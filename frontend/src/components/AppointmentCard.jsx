import React from 'react';

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

/**
 * Formats an ISO date string or Date object as DD/MM/YYYY.
 */
function formatDateDDMMYYYY(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Presentational card for displaying a single appointment.
 */
export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1rem',
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
          <strong style={{ fontSize: '1.05rem' }}>{appointmentNo}</strong>

          <span
            style={{
              backgroundColor: badgeColor,
              color: '#ffffff',
              padding: '0.15rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            {status}
          </span>

          {visitType === 'video' && (
            <span
              style={{
                backgroundColor: '#ede9fe',
                color: '#5b21b6',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              VIDEO
            </span>
          )}
        </div>

        <div style={{ color: '#334155', fontSize: '0.95rem' }}>
          <strong>Doctor:</strong> {doctorName}
        </div>

        <div style={{ color: '#475569', fontSize: '0.88rem', marginTop: '0.2rem' }}>
          <span>
            <strong>Date:</strong> {formatDateDDMMYYYY(date)}
          </span>
          {' · '}
          <span>
            <strong>Time:</strong> {timeSlot}
          </span>
          {' · '}
          <span>
            <strong>Visit:</strong> {visitType}
          </span>
          {' · '}
          <span>
            <strong>Fee:</strong> ₹{fee}
          </span>
        </div>
      </div>

      <div>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
