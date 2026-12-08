import { useEffect, useState } from 'react';
import api from '../api/client';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  const fetchUsers = () => api.get('/admin/users').then(res => setUsers(res.data));
  useEffect(() => { fetchUsers(); }, []);

  const grant = async (id) => {
    await api.put(`/admin/users/${id}/grant`, { reason: 'Approved by admin' });
    fetchUsers();
  };

  const revoke = async (id) => {
    const reason = prompt('Reason for revocation:');
    if (reason === null) return;
    await api.put(`/admin/users/${id}/revoke`, { reason });
    fetchUsers();
  };

  const activeUsers = users.filter(user => user.accessStatus === 'ACTIVE').length;
  const pendingUsers = users.filter(user => user.accessStatus === 'NOT_GRANTED').length;

  return (
    <main className="page-shell">
      <header className="page-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> Administration / identities</p>
          <h1>Identity control</h1>
          <p className="page-description">Review account access and manage authorization in one place.</p>
        </div>
        <div className="live-indicator"><span className="live-dot" /> ACCESS CONTROL</div>
      </header>

      <section className="metric-grid" aria-label="Identity counts">
        <article className="glass glass-card metric-card">
          <div className="metric-top"><span className="metric-label">Directory identities</span><span className="metric-symbol">◎</span></div>
          <p className="metric-value">{users.length}</p>
          <span className="metric-foot">Accounts in the current directory</span>
        </article>
        <article className="glass glass-card metric-card">
          <div className="metric-top"><span className="metric-label">Active access</span><span className="metric-symbol">◈</span></div>
          <p className="metric-value status-active">{activeUsers}</p>
          <span className="metric-foot">Identities with granted access</span>
        </article>
        <article className="glass glass-card metric-card">
          <div className="metric-top"><span className="metric-label">Awaiting approval</span><span className="metric-symbol">◷</span></div>
          <p className="metric-value status-not-granted">{pendingUsers}</p>
          <span className="metric-foot">Identities not yet granted access</span>
        </article>
      </section>

      <section className="glass glass-card">
        <div className="section-title">
          <div>
            <h2>Access directory</h2>
            <span className="section-kicker">IDENTITY &amp; POLICY STATUS</span>
          </div>
          <span className="role-chip">{users.length} accounts</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Identity</th><th>Role</th><th>Access state</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td>
                    <div className="table-primary">{user.name}</div>
                    <div className="table-secondary">{user.email}</div>
                  </td>
                  <td><span className="role-chip">{user.role}</span></td>
                  <td><span className={`status-chip status-${user.accessStatus?.toLowerCase().replace('_', '-')}`}>{user.accessStatus?.replace('_', ' ')}</span></td>
                  <td>
                    {user.role === 'USER' && (
                      <div className="table-actions">
                        {user.accessStatus !== 'ACTIVE' && (
                          <button className="button button-grant" onClick={() => grant(user._id)}>Grant access</button>
                        )}
                        {user.accessStatus === 'ACTIVE' && (
                          <button className="button button-revoke" onClick={() => revoke(user._id)}>Revoke</button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td className="empty-state" colSpan="4">No identities found in the directory.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
