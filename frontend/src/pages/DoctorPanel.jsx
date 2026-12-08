export default function DoctorPanel() {
  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Doctor Panel</h2>
        <p style={{ color: '#475569' }}>
          Manage patient visit status updates (booked → checked-in → in-consultation → completed)
          and doctor availability from this workspace.
        </p>
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#f1f5f9',
            borderRadius: '6px',
            border: '1px dashed #94a3b8',
            color: '#334155',
          }}
        >
          <strong>Status Updates Placeholder:</strong> Patient queue and consultation status
          controls appear here for authenticated doctors.
        </div>
      </div>
    </div>
  );
}
