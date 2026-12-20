// Pure helpers used by the dashboard. No database access, so they are unit-testable.
const SEVERITIES = ['SEV1', 'SEV2', 'SEV3'];

// [{_id:'SEV1',count:2}] -> {SEV1:2,SEV2:0,SEV3:0}
function severityCounts(rows = []) {
  const out = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
  rows.forEach((r) => {
    if (r._id in out) out[r._id] = r.count;
  });
  return out;
}

// Milliseconds -> minutes rounded to 1 decimal. Returns null when there is no data.
function msToMinutes(ms) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return null;
  return Math.round((ms / 60000) * 10) / 10;
}

// Share of deployments that failed or were rolled back, as a percentage (0-100).
function changeFailureRate(rows = []) {
  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  const bad = (counts.failed || 0) + (counts.rolled_back || 0);
  return Math.round((bad / total) * 1000) / 10;
}

module.exports = { SEVERITIES, severityCounts, msToMinutes, changeFailureRate };
