import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client.js';
import { Empty, ErrorBanner } from '../components/ui.jsx';

const blank = { name: '', environment: 'production', description: '' };

export default function Services() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/services').then((r) => setServices(r.data.data)).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api.put(`/services/${editing}`, form);
      else await api.post('/services', form);
      setForm(blank);
      setEditing(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const startEdit = (s) => {
    setEditing(s._id);
    setForm({ name: s.name, environment: s.environment, description: s.description || '' });
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    setError('');
    try {
      await api.delete(`/services/${s._id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <h1>Services</h1>
      <ErrorBanner message={error} />
      <form className="inline-form" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={set('name')} required /></label>
        <label>
          Environment
          <select value={form.environment} onChange={set('environment')}>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </select>
        </label>
        <label className="grow">Description<input value={form.description} onChange={set('description')} /></label>
        <button className="primary">{editing ? 'Save changes' : 'Add service'}</button>
        {editing && <button type="button" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</button>}
      </form>

      {services.length === 0 ? (
        <Empty>No services yet. Add the first service your team runs.</Empty>
      ) : (
        <table>
          <thead><tr><th>Name</th><th>Environment</th><th>Description</th><th /></tr></thead>
          <tbody>
            {services.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td><td>{s.environment}</td><td>{s.description}</td>
                <td className="actions">
                  <button className="link" onClick={() => startEdit(s)}>Edit</button>
                  <button className="link danger" onClick={() => remove(s)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
