import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="op-not-found">
      <div className="op-container op-not-found-inner">
        <span className="op-pill">
          <i className="bi bi-signpost" aria-hidden="true"></i>
          404
        </span>
        <h1>This path does not exist.</h1>
        <p>The page you are looking for may have moved, or the link was typed incorrectly.</p>
        <Link to="/" className="op-btn op-btn-primary op-btn-lg">
          Back to home
          <i className="bi bi-arrow-right" aria-hidden="true"></i>
        </Link>
      </div>
    </section>
  );
}
