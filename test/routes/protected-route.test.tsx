
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../../src/routes/protected-route';

describe('ProtectedRoute', () => {
  const TestProtectedComponent = () => <div>Protected Content</div>;
  const TestLoginComponent = () => <div>Login Page</div>;

  test('renders outlet when session exists', () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/login" element={<TestLoginComponent />} />
          <Route element={<ProtectedRoute session={{ user: '123' }} />}>
            <Route path="/protected" element={<TestProtectedComponent />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  test('redirects to login when no session exists', () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/login" element={<TestLoginComponent />} />
          <Route element={<ProtectedRoute session={null} />}>
            <Route path="/protected" element={<TestProtectedComponent />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
