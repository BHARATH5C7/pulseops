import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errorMessage } from '../api/client.js';
import { Empty, ErrorBanner, Status, fmtDate } from '../components/ui.jsx';

const SEV_COLORS = { SEV1: '#B3261E', SEV2: '#C77700', SEV3: '#3B6EA5' };

const formatMttr = (m) => {
  if (m === null) return '—';
  return m >= 60 ? `${(m / 60).toFixed(1)} h` : `${m} min`;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/summary').then((r) => setData(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!data) return <p>Loading…</p>;

  const chart = Object.entries(data.incidentsBySeverity).map(([name, count]) => ({ name, count }));

  return (
    <>
      <h1>Dashboard</h1>
      <div className="figures">
        <div><strong>{data.openIncidents}</strong><span>Open incidents</span></div>
        <div><strong>{formatMttr(data.mttrMinutes)}</strong><span>Average time to resolve ({data.resolvedIncidents} resolved)</span></div>
        <div><strong>{data.changeFailureRate}%</strong><span>Deployments failed or rolled back</span></div>
      </div>

      <section>
        <h2>Open incidents by severity</h2>
        {data.openIncidents === 0 ? (
          <Empty>No open incidents. <Link to="/incidents">Review past incidents</Link></Empty>
        ) : (
          <div className="chart">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chart} layout="vertical" margin={{ left: 8, right: 16 }}>
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={50} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Bar dataKey="count" name="Open incidents" radius={[0, 2, 2, 0]}>
                  {chart.map((c) => <Cell key={c.name} fill={SEV_COLORS[c.name]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section>
        <h2>Latest deployments</h2>
        {data.recentDeployments.length === 0 ? (
          <Empty>No deployments yet. <Link to="/deployments">Log your first one</Link></Empty>
        ) : (
          <table>
            <thead><tr><th>Service</th><th>Version</th><th>Result</th><th>When</th></tr></thead>
            <tbody>
              {data.recentDeployments.map((d) => (
                <tr key={d._id}>
                  <td>{d.service?.name}</td><td>{d.version}</td><td><Status value={d.status} /></td><td>{fmtDate(d.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
