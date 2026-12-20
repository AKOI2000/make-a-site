import "./loading.scss";

export default function Loading() {
  return (
    <main className="website-loading" role="status" aria-live="polite" aria-label="Opening your gift">
      <div className="website-loading__content">
        <div className="website-loading__word" aria-hidden="true">
          <span className="website-loading__outline">FOR YOU</span>
          <span className="website-loading__fill">FOR YOU</span>
        </div>

        <div className="website-loading__bar" aria-hidden="true">
          <span className="website-loading__bar-fill" />
        </div>

        <p className="website-loading__note">Opening your gift</p>
      </div>
    </main>
  );
}
