import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { Empty, ErrorBanner, Pager, Severity, Status, fmtDate } from '../components/ui.jsx';

export default function Incidents() {
  const [services, setServices] = useState([]);
  const [rows, setRows] = useState({ data: [], page: 1, pages: 1 });
  const [filters, setFilters] = useState({ q: '', status: '', severity: '', page: 1 });
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ service: '', title: '', severity: 'SEV2', description: '' });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/incidents', { params }).then((r) => setRows(r.data)).catch((e) => setError(errorMessage(e)));
  }, [filters]);

  useEffect(() => { api.get('/services').then((r) => setServices(r.data.data)); }, []);
  useEffect(() => { load(); }, [load]);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.q === search ? f : { ...f, q: search, page: 1 })), 350);
    return () => clearTimeout(t);
  }, [search]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const filter = (k) => (e) => setFilters({ ...filters, [k]: e.target.value, page: 1 });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/incidents', form);
      setForm({ ...form, title: '', description: '' });
      setFilters({ ...filters, page: 1 });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <h1>Incidents</h1>
      <ErrorBanner message={error} />
      <form className="inline-form" onSubmit={submit}>
        <label>
          Service
          <select value={form.service} onChange={set('service')} required>
            <option value="">Select a service</option>
            {services.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.environment})</option>)}
          </select>
        </label>
        <label className="grow">Title<input value={form.title} onChange={set('title')} required minLength={3} /></label>
        <label>
          Severity
          <select value={form.severity} onChange={set('severity')}>
            <option value="SEV1">SEV1 – outage</option>
            <option value="SEV2">SEV2 – degraded</option>
            <option value="SEV3">SEV3 – minor</option>
          </select>
        </label>
        <label className="grow">Details<input value={form.description} onChange={set('description')} /></label>
        <button className="primary">Open incident</button>
      </form>

      <div className="filters">
        <input type="search" placeholder="Search titles" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search incidents" />
        <select value={filters.status} onChange={filter('status')} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>
        <select value={filters.severity} onChange={filter('severity')} aria-label="Filter by severity">
          <option value="">All severities</option>
          <option value="SEV1">SEV1</option>
          <option value="SEV2">SEV2</option>
          <option value="SEV3">SEV3</option>
        </select>
      </div>

      {rows.data.length === 0 ? (
        <Empty>No incidents match. Clear the filters or open a new incident above.</Empty>
      ) : (
        <table>
          <thead><tr><th>Severity</th><th>Title</th><th>Service</th><th>Status</th><th>Opened</th></tr></thead>
          <tbody>
            {rows.data.map((i) => (
              <tr key={i._id}>
                <td><Severity value={i.severity} /></td>
                <td><Link to={`/incidents/${i._id}`}>{i.title}</Link></td>
                <td>{i.service?.name}</td><td><Status value={i.status} /></td><td>{fmtDate(i.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={rows.page} pages={rows.pages} onChange={(page) => setFilters({ ...filters, page })} />
    </>
  );
}
