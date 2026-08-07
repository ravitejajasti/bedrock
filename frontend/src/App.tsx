import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { resolveApiBase } from './api/client';
import { HomePage } from './pages/HomePage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import './styles/global.css';

const apiBase = resolveApiBase();

function AppHeader() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="app-header">
      <Link to="/" className="app-header__title">
        {!isHome && (
          <span aria-hidden="true" style={{ marginRight: '8px', fontWeight: 400 }}>
            ←
          </span>
        )}
        Issue Tracker
      </Link>
      <span
        className="app-header__endpoint"
        title={`API base: ${apiBase}`}
        aria-label={`Connected to ${apiBase}`}
      >
        API: {apiBase}
      </span>
    </header>
  );
}

function AppRoutes() {
  return (
    <>
      <AppHeader />
      <main className="app-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/issues/:id" element={<IssueDetailPage />} />
          <Route
            path="*"
            element={
              <div>
                <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-3)' }}>
                  Page not found
                </h1>
                <Link to="/" className="btn btn--primary">
                  Back to Issues
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <AppRoutes />
      </div>
    </BrowserRouter>
  );
}
