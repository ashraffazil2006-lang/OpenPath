import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute';

const mockUseAuth = vi.fn();
vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderWithRoutes() {
  return render(
    <MemoryRouter initialEntries={['/dashboard/reviewer']}>
      <Routes>
        <Route path="/login" element={<div>LOGIN_PAGE</div>} />
        <Route path="/dashboard/learner" element={<div>LEARNER_DASH</div>} />
        <Route
          path="/dashboard/reviewer"
          element={
            <ProtectedRoute allowedRole="REVIEWER">
              <div>REVIEWER_DASH</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('waits while session is initializing instead of redirecting to login', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, user: null, initializing: true });
    renderWithRoutes();
    expect(screen.queryByText('LOGIN_PAGE')).not.toBeInTheDocument();
    expect(screen.getByText(/checking your session/i)).toBeInTheDocument();
  });

  it('redirects guests to login', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, user: null, initializing: false });
    renderWithRoutes();
    expect(screen.getByText('LOGIN_PAGE')).toBeInTheDocument();
  });

  it('blocks wrong role and sends user to own dashboard', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, user: { role: 'LEARNER' }, initializing: false });
    renderWithRoutes();
    expect(screen.getByText('LEARNER_DASH')).toBeInTheDocument();
  });

  it('allows correct role', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, user: { role: 'REVIEWER' }, initializing: false });
    renderWithRoutes();
    expect(screen.getByText('REVIEWER_DASH')).toBeInTheDocument();
  });
});
