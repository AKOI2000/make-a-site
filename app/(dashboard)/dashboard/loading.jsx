// Shown while any dashboard page loads (overview, websites, editor, create),
// so it stays generic: a heading and a panel.
export default function DashboardLoading() {
  return (
    <div className="dashboard-loading" aria-busy="true">
      <span className="dashboard-loading__label" role="status">
        Loading
      </span>
      <div className="dashboard-loading__title" />
      <div className="dashboard-loading__line" />
      <div className="dashboard-loading__panel" />
    </div>
  );
}
