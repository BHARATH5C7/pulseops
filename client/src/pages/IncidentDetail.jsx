import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client.js';
import { ErrorBanner, Severity, Status, fmtDate } from '../components/ui.jsx';

// Mirrors the server's workflow so the UI only offers moves the API will accept.
const NEXT = {
  open: [['investigating', 'Start investigating'], ['resolved', 'Mark resolved']],
  investigating: [['resolved', 'Mark resolved'], ['open', 'Move back to open']],
  resolved: [['investigating', 'Reopen']],
};

export default function IncidentDetail() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get(`/incidents/${id}`).then((r) => setIncident(r.data.data)).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, [id]);

  const move = async (status) => {
    setError('');
    try {
      await api.patch(`/incidents/${id}/status`, { status, comment });
      setComment('');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!incident) return error ? <ErrorBanner message={error} /> : <p>Loading…</p>;

  return (
    <>
      <p><Link to="/incidents">← All incidents</Link></p>
      <h1>{incident.title}</h1>
      <p className="meta">
        <Severity value={incident.severity} /> <Status value={incident.status} /> on {incident.service?.name} ({incident.service?.environment}), reported by {incident.reportedBy?.name}
      </p>
      {incident.description && <p>{incident.description}</p>}
      <ErrorBanner message={error} />

      <div className="inline-form">
        <label className="grow">Comment for this change<input value={comment} onChange={(e) => setComment(e.target.value)} /></label>
        {NEXT[incident.status].map(([status, text]) => (
          <button key={status} className={status === 'resolved' ? 'primary' : ''} onClick={() => move(status)}>{text}</button>
        ))}
      </div>

      <h2>Timeline</h2>
      <ol className={`timeline sev-line-${incident.severity}`}>
        {[...incident.timeline].reverse().map((t, i) => (
          <li key={i}>
            <div><Status value={t.status} /> <time>{fmtDate(t.at)}</time></div>
            <p>{t.comment}{t.by?.name ? ` — ${t.by.name}` : ''}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
