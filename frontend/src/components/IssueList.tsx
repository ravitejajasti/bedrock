import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchIssues } from '../api/client';
import type { Issue, IssueStatus } from '../types';
import { STATUS_FILTER_OPTIONS } from '../types';
import { StatusBadge } from './StatusBadge';
import { AlertBanner } from './AlertBanner';

interface Props {
  /** Increment to trigger a re-fetch (e.g. after creating an issue) */
  refreshKey?: number;
  /** Currently selected issue id for active-row highlight */
  selectedId?: string;
}

export function IssueList({ refreshKey = 0, selectedId }: Props) {
  const navigate = useNavigate();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code: string; message: string } | null>(
    null,
  );

  const load = useCallback(
    async (filter: string) => {
      setLoading(true);
      setError(null);
      const result = await fetchIssues(filter || undefined);
      if (result.ok) {
        setIssues(result.data.data);
        setTotal(result.data.total);
      } else {
        setError({ code: result.code, message: result.message });
        setIssues([]);
        setTotal(null);
      }
      setLoading(false);
    },
    [],
  );

  useEffect(() => {
    void load(statusFilter);
  }, [load, statusFilter, refreshKey]);

  const handleFilterChange = (value: string) => {
    setStatusFilter(value);
  };

  return (
    <section aria-labelledby="issues-heading">
      <div className="card">
        <div className="card__header">
          <h2 className="card__title" id="issues-heading">
            Issues
            {total !== null && (
              <span
                style={{
                  marginLeft: '8px',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 400,
                  color: 'var(--color-text-muted)',
                }}
              >
                ({total})
              </span>
            )}
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => void load(statusFilter)}
            disabled={loading}
            aria-label="Refresh issue list"
            title="Refresh"
          >
            {loading ? <span className="loading-spinner" /> : '↻'}
          </button>
        </div>

        {/* Filter bar */}
        <div
          className="filter-bar"
          role="group"
          aria-label="Filter issues by status"
        >
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`filter-chip${statusFilter === opt.value ? ' filter-chip--active' : ''}`}
              onClick={() => handleFilterChange(opt.value)}
              aria-pressed={statusFilter === opt.value}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {error && (
          <div className="card__body">
            <AlertBanner message={error.message} code={error.code} />
          </div>
        )}

        {loading && !error && (
          <ul className="issue-list" aria-busy="true" aria-label="Loading issues">
            {[0, 1, 2].map((i) => (
              <li key={i} style={{ padding: 'var(--space-4) var(--space-5)' }}>
                <div
                  className="skeleton skeleton--line"
                  style={{ width: '60%', marginBottom: 'var(--space-2)' }}
                />
                <div
                  className="skeleton skeleton--sm"
                  style={{ width: '40%' }}
                />
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && issues.length === 0 && (
          <p className="issue-list__empty">
            {statusFilter
              ? `No ${statusFilter.replace('_', ' ')} issues found.`
              : 'No issues yet. Create one to get started!'}
          </p>
        )}

        {!loading && issues.length > 0 && (
          <ul className="issue-list" aria-label="Issue list">
            {issues.map((issue) => (
              <IssueRow
                key={issue.id}
                issue={issue}
                active={issue.id === selectedId}
                onClick={() => navigate(`/issues/${issue.id}`)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function IssueRow({
  issue,
  active,
  onClick,
}: {
  issue: Issue;
  active: boolean;
  onClick: () => void;
}) {
  const createdAt = new Date(issue.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <li>
      <Link
        to={`/issues/${issue.id}`}
        className={`issue-row${active ? ' issue-row--active' : ''}`}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
      >
        <div className="issue-row__body">
          <div className="issue-row__title">{issue.title}</div>
          <div className="issue-row__meta">
            <span className="timestamp">{createdAt}</span>
            {issue.description && (
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '200px',
                  display: 'inline-block',
                }}
              >
                {issue.description}
              </span>
            )}
          </div>
        </div>
        <StatusBadge status={issue.status as IssueStatus} />
      </Link>
    </li>
  );
}
