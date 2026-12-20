import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import { Empty, ErrorBanner, Pager, Status, fmtDate } from '../components/ui.jsx';

export default function Deployments() {
  const [services, setServices] = useState([]);
  const [rows, setRows] = useState({ data: [], page: 1, pages: 1 });
  const [filters, setFilters] = useState({ service: '', status: '', page: 1 });
  const [form, setForm] = useState({ service: '', version: '', status: 'success', notes: '' });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/deployments', { params }).then((r) => setRows(r.data)).catch((e) => setError(errorMessage(e)));
  }, [filters]);

  useEffect(() => { api.get('/services').then((r) => setServices(r.data.data)); }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const filter = (k) => (e) => setFilters({ ...filters, [k]: e.target.value, page: 1 });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/deployments', form);
      setForm({ ...form, version: '', notes: '' });
      setFilters({ ...filters, page: 1 });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const label = (s) => `${s.name} (${s.environment})`;

  return (
    <>
      <h1>Deployments</h1>
      <ErrorBanner message={error} />
      <form className="inline-form" onSubmit={submit}>
        <label>
          Service
          <select value={form.service} onChange={set('service')} required>
            <option value="">Select a service</option>
            {services.map((s) => <option key={s._id} value={s._id}>{label(s)}</option>)}
          </select>
        </label>
        <label>Version<input value={form.version} onChange={set('version')} placeholder="v1.4.2" required /></label>
        <label>
          Result
          <select value={form.status} onChange={set('status')}>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="rolled_back">Rolled back</option>
          </select>
        </label>
        <label className="grow">Notes<input value={form.notes} onChange={set('notes')} /></label>
        <button className="primary">Log deployment</button>
      </form>

      <div className="filters">
        <select value={filters.service} onChange={filter('service')} aria-label="Filter by service">
          <option value="">All services</option>
          {services.map((s) => <option key={s._id} value={s._id}>{label(s)}</option>)}
        </select>
        <select value={filters.status} onChange={filter('status')} aria-label="Filter by result">
          <option value="">All results</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="rolled_back">Rolled back</option>
        </select>
      </div>

      {rows.data.length === 0 ? (
        <Empty>No deployments match. Log one above or clear the filters.</Empty>
      ) : (
        <table>
          <thead><tr><th>Service</th><th>Version</th><th>Result</th><th>Notes</th><th>By</th><th>When</th></tr></thead>
          <tbody>
            {rows.data.map((d) => (
              <tr key={d._id}>
                <td>{d.service?.name}</td><td>{d.version}</td><td><Status value={d.status} /></td>
                <td>{d.notes}</td><td>{d.deployedBy?.name}</td><td>{fmtDate(d.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={rows.page} pages={rows.pages} onChange={(page) => setFilters({ ...filters, page })} />
    </>
  );
}
