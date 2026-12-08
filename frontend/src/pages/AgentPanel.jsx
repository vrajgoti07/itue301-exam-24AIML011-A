// frontend/src/pages/AgentPanel.jsx
import { ShieldCheck, Truck, Clock } from 'lucide-react';
import { Skeleton } from '../components/Skeleton';

/**
 * Lazy-loaded Agent workspace (emits its own JS chunk during Vite build).
 * Intentionally concise so route-based code splitting yields a distinct AgentPanel chunk.
 */
export default function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <div className="agent-badge">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Dispatch Operations</span>
          </div>
          <h1 className="page-title">Agent Panel</h1>
          <p className="page-subtitle">
            Manage hub availability and advance active parcels through forward-only delivery stages.
          </p>
        </div>
      </div>

      {/* Placeholder Status Update Card */}
      <div className="surface-card mb-4">
        <div className="section-heading">
          <Truck size={18} className="text-brand" aria-hidden="true" />
          <h2>Parcel Status Updates</h2>
        </div>
        <p className="agent-placeholder-text">
          Forward-only status transitions (<code>booked</code> → <code>in-transit</code> →{' '}
          <code>out-for-delivery</code> → <code>delivered</code>) are enforced via{' '}
          <code>PATCH /api/v1/parcels/:id/status</code>. Interactive dispatch controls will connect
          here.
        </p>
      </div>

      {/* Placeholder Dispatch Queue Table */}
      <div className="surface-card">
        <div className="section-heading">
          <Clock size={18} className="text-brand" aria-hidden="true" />
          <h2>Active Dispatch Queue (Preview)</h2>
        </div>

        <div className="table-wrap">
          <table className="agent-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Destination</th>
                <th>Current Stage</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3].map((row) => (
                <tr key={row}>
                  <td>
                    <Skeleton width="140px" height="16px" />
                  </td>
                  <td>
                    <Skeleton width="100px" height="16px" />
                  </td>
                  <td>
                    <Skeleton width="90px" height="22px" radius="999px" />
                  </td>
                  <td>
                    <Skeleton width="110px" height="30px" radius="8px" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
