import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RegisterPage from '../pages/RegisterPage';
import { registerUser } from '../api/authApi';

const mockSaveSession = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    initializing: false,
    user: null,
    saveSession: mockSaveSession,
  }),
}));

vi.mock('../api/authApi', () => ({
  registerUser: vi.fn(),
}));

describe('RegisterPage', () => {
  beforeEach(() => {
    mockSaveSession.mockReset();
    registerUser.mockReset();
  });

  it('offers Learner, Content Contributor and Content Reviewer roles', () => {
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);
    const select = screen.getByLabelText(/i am registering as/i);
    const options = Array.from(select.options).map((option) => option.textContent);
    expect(options).toEqual(['Learner', 'Content Contributor', 'Content Reviewer']);
  });

  it('shows the invitation code field only for Content Reviewer', () => {
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);
    const select = screen.getByLabelText(/i am registering as/i);

    expect(screen.queryByLabelText(/reviewer invitation code/i)).not.toBeInTheDocument();
    fireEvent.change(select, { target: { value: 'REVIEWER' } });
    expect(screen.getByLabelText(/reviewer invitation code/i)).toBeInTheDocument();
    fireEvent.change(select, { target: { value: 'CONTRIBUTOR' } });
    expect(screen.queryByLabelText(/reviewer invitation code/i)).not.toBeInTheDocument();
  });

  it('automatically saves the JWT session and redirects after registration', async () => {
    registerUser.mockResolvedValue({
      message: 'Account created successfully. Welcome to OpenPath!',
      token: 'header.payload.signature',
      tokenType: 'Bearer',
      expiresInMs: 86400000,
      user: { id: 12, name: 'Asha Rao', email: 'asha@example.com', role: 'CONTRIBUTOR', preferredLanguage: 'Telugu' },
    });

    render(
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard/contributor" element={<div>CONTRIBUTOR_HOME</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Asha Rao' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'asha@example.com' } });
    fireEvent.change(screen.getByLabelText(/i am registering as/i), { target: { value: 'CONTRIBUTOR' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'StrongPass123' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'StrongPass123' } });
    fireEvent.click(screen.getByRole('button', { name: /create my account/i }));

    await waitFor(() => {
      expect(mockSaveSession).toHaveBeenCalledWith(
        'header.payload.signature',
        expect.objectContaining({ role: 'CONTRIBUTOR', email: 'asha@example.com' }),
        'Account created successfully. Welcome to OpenPath!'
      );
      expect(screen.getByText('CONTRIBUTOR_HOME')).toBeInTheDocument();
    });
  });
});
