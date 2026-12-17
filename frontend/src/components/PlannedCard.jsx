/**
 * Clearly labelled empty feature card.
 * Used on Day 1 dashboards so nobody mistakes an unfinished feature for working data.
 */
export default function PlannedCard({ icon, title, description, emptyText }) {
  return (
    <article className="op-planned-card">
      <div className="op-planned-head">
        <span className="op-icon-tile op-icon-tile-sm">
          <i className={`bi ${icon}`} aria-hidden="true"></i>
        </span>
        <span className="op-planned-badge">Planned for Day 2</span>
      </div>

      <h3>{title}</h3>
      <p>{description}</p>

      <div className="op-empty-box">
        <i className="bi bi-hourglass-split" aria-hidden="true"></i>
        <span>{emptyText}</span>
      </div>
    </article>
  );
}
