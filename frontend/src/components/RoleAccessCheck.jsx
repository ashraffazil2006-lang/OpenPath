import { useState } from 'react';
import apiClient from '../api/axiosClient';
import { getApiErrorMessage } from '../utils/apiError';

const CHECKS = [
  { key: 'learner', label: 'Learner endpoint', path: '/test/learner', icon: 'bi-mortarboard' },
  { key: 'contributor', label: 'Contributor endpoint', path: '/test/contributor', icon: 'bi-journal-plus' },
  { key: 'reviewer', label: 'Reviewer endpoint', path: '/test/reviewer', icon: 'bi-shield-check' },
];

/**
 * Live Day 1 demonstration of role-based authorization.
 * Each button calls a protected backend endpoint with the current JWT.
 * 200 = allowed for your role, 403 = signed in but wrong role.
 */
export default function RoleAccessCheck() {
  const [results, setResults] = useState({});

  async function runCheck(check) {
    setResults((previous) => ({ ...previous, [check.key]: { state: 'loading' } }));

    try {
      const response = await apiClient.get(check.path);
      setResults((previous) => ({
        ...previous,
        [check.key]: { state: 'allowed', status: response.status, message: response.data.message },
      }));
    } catch (error) {
      const status = error.response?.status;

      if (status === 403) {
        setResults((previous) => ({
          ...previous,
          [check.key]: {
            state: 'denied',
            status,
            message: error.response.data?.message || 'You do not have permission to access this resource.',
          },
        }));
      } else {
        setResults((previous) => ({
          ...previous,
          [check.key]: {
            state: 'error',
            status: status || 'network',
            message: getApiErrorMessage(error, 'Could not complete the access check.'),
          },
        }));
      }
    }
  }

  function resultLabel(result) {
    if (!result) {
      return 'Not checked';
    }
    if (result.state === 'loading') {
      return 'Checking...';
    }
    if (result.state === 'allowed') {
      return `Allowed · ${result.status}`;
    }
    if (result.state === 'denied') {
      return `Denied · ${result.status}`;
    }
    return `Error · ${result.status}`;
  }

  return (
    <section className="op-access-card" aria-labelledby="access-check-title">
      <div className="op-access-head">
        <span className="op-icon-tile op-icon-tile-sm">
          <i className="bi bi-shield-lock" aria-hidden="true"></i>
        </span>
        <div>
          <h2 id="access-check-title">Role access check</h2>
          <p>
            These buttons call live Day 1 test endpoints with your JWT. Your own role is allowed;
            the other two roles should return 403.
          </p>
        </div>
      </div>

      <div className="op-access-list">
        {CHECKS.map((check) => {
          const result = results[check.key];
          const isLoading = result?.state === 'loading';

          return (
            <div className="op-access-row" key={check.key}>
              <div className="op-access-label">
                <i className={`bi ${check.icon}`} aria-hidden="true"></i>
                <div>
                  <strong>{check.label}</strong>
                  <code>GET /api{check.path}</code>
                </div>
              </div>

              <div className="op-access-action">
                <span
                  className={`op-result-badge op-result-${result?.state || 'idle'}`}
                  role="status"
                  aria-live="polite"
                >
                  {result?.state === 'loading' && <span className="op-spinner op-spinner-xs" aria-hidden="true"></span>}
                  {resultLabel(result)}
                </span>
                <button
                  type="button"
                  className="op-btn op-btn-outline op-btn-xs"
                  onClick={() => runCheck(check)}
                  disabled={isLoading}
                >
                  Check access
                </button>
              </div>

              {result?.message && result.state !== 'loading' && (
                <p className="op-access-message">{result.message}</p>
              )}
            </div>
          );
        })}
      </div>

      <p className="op-access-foot">
        <i className="bi bi-info-circle" aria-hidden="true"></i>
        A 200 response means your role is allowed. A 403 response means you are signed in but not
        allowed to use that role&apos;s endpoint.
      </p>
    </section>
  );
}
