// Small shared pieces used across pages.
export const Severity = ({ value }) => <span className={`sev sev-${value}`}>{value}</span>;
export const Status = ({ value }) => <span className={`status status-${value}`}>{value.replace('_', ' ')}</span>;

export const ErrorBanner = ({ message }) => (message ? <p className="error" role="alert">{message}</p> : null);

export const Empty = ({ children }) => <p className="empty">{children}</p>;

export function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export const fmtDate = (d) =>
  new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
