import { useEffect, useState } from 'react';
import api from '../api/client';

export default function AdminHistory() {
  const [logs, setLogs] = useState([]);
  const [filterId, setFilterId] = useState('');

  const fetchLogs = (userId) => {
    const url = userId ? `/admin/history?userId=${encodeURIComponent(userId)}` : '/admin/history';
    api.get(url).then(res => setLogs(res.data));
  };

  useEffect(() => { fetchLogs(); }, []);

  return (
    <main className="page-shell">
      <header className="page-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> Administration / audit</p>
          <h1>Access history</h1>
          <p className="page-description">Trace authorization changes with a clear, searchable audit trail.</p>
        </div>
        <div className="live-indicator"><span className="live-dot" /> AUDIT TRAIL</div>
      </header>

      <section className="glass glass-card">
        <div className="section-title">
          <div>
            <h2>Authorization events</h2>
            <span className="section-kicker">GRANTS &amp; REVOCATIONS</span>
          </div>
          <span className="role-chip">{logs.length} events</span>
        </div>
        <form className="toolbar" onSubmit={(event) => { event.preventDefault(); fetchLogs(filterId.trim()); }}>
          <input
            className="filter-input"
            aria-label="Filter by user ID"
            placeholder="Filter by user ID"
            value={filterId}
            onChange={event => setFilterId(event.target.value)}
          />
          <button type="submit" className="button button-primary">Filter events</button>
          {filterId && <button type="button" className="button button-quiet" onClick={() => { setFilterId(''); fetchLogs(); }}>Clear</button>}
        </form>

        <div className="table-wrap history-table">
          <table>
            <thead>
              <tr><th>User ID</th><th>Action</th><th>Reason</th><th>Performed by</th><th>Date</th></tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id}>
                  <td className="table-primary">{log.userId}</td>
                  <td><span className={`status-chip ${log.action === 'GRANTED' ? 'status-active' : 'status-revoked'}`}>{log.action}</span></td>
                  <td>{log.reason || '—'}</td>
                  <td>{log.performedBy}</td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {logs.length === 0 && <tr><td className="empty-state" colSpan="5">No access events match this filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
