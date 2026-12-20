import "./loading.scss";

export default function Loading() {
  return (
    <main className="website-loading" role="status" aria-live="polite" aria-label="Loading preview">
      <div className="website-loading__content">
        <div className="website-loading__word" aria-hidden="true">
          <span className="website-loading__outline">PREVIEW</span>
          <span className="website-loading__fill">PREVIEW</span>
        </div>

        <div className="website-loading__bar" aria-hidden="true">
          <span className="website-loading__bar-fill" />
        </div>

        <p className="website-loading__note">Loading latest changes</p>
      </div>
    </main>
  );
}
