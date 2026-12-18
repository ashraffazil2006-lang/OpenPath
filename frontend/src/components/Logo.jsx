import { Link } from 'react-router-dom';

/**
 * OpenPath brand mark: a simple winding path from one dot to another.
 */
export default function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className={`op-brand ${light ? 'op-brand-light' : ''}`} aria-label="OpenPath home">
      <svg className="op-brand-mark" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="12" fill={light ? '#FFFEE8' : '#0E4F4A'} />
        <path
          d="M11 28c3.5-1 4.5-5 6.5-8.5C19.5 15.5 23 12 29 12"
          fill="none"
          stroke={light ? '#0E4F4A' : '#FFFEE8'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="11" cy="28" r="2.6" fill={light ? '#0E4F4A' : '#FFFEE8'} />
        <circle cx="29" cy="12" r="2.6" fill={light ? '#0E4F4A' : '#FFFEE8'} />
        <path d="M22 30h8" stroke={light ? '#3F8A82' : '#9FD3CA'} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="op-brand-text">OpenPath</span>
    </Link>
  );
}
