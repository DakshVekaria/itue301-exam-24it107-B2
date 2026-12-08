export default function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Operations Panel</h1>
        <p className="subtitle">
          Authorized delivery agent workspace for parcel status transitions and
          hub operations.
        </p>
      </div>

      <div className="card">
        <h2>Parcel Status Updates</h2>
        <p className="subtitle">
          Status update controls (booked → in-transit → out-for-delivery →
          delivered) and hub toggle tools will be connected here.
        </p>
      </div>
    </section>
  );
}

