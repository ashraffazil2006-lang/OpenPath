/**
 * Shown while the app checks a saved JWT with the backend.
 */
export default function FullPageLoader({ label = 'Loading...' }) {
  return (
    <div className="op-page-loader" role="status" aria-live="polite">
      <span className="op-spinner op-spinner-lg" aria-hidden="true"></span>
      <p>{label}</p>
    </div>
  );
}
