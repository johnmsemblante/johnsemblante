export default function WorkLoading() {
  return <div className="work-app-loading" role="status" aria-live="polite">
    <span className="work-app-loading-icon" aria-hidden="true">▦</span>
    <strong>Opening Work</strong>
    <span>Loading the portfolio…</span>
  </div>;
}
