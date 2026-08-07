import { useEffect, useState, useCallback } from 'react';
import { fetchSummary } from '../api/client';
import type { StatusSummary } from '../types';
import { AlertBanner } from './AlertBanner';

interface Props {
  /** Increment to force a re-fetch from outside the component */
  refreshKey?: number;
}

export function StatusSummaryPanel({ refreshKey = 0 }: Props) {
  const [summary, setSummary] = useState<StatusSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code: string; message: string } | null>(
    null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchSummary();
    if (result.ok) {
      setSummary(result.data);
    } else {
      setError({ code: result.code, message: result.message });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  return (
    <section aria-labelledby="summary-heading">
      <div className="card">
        <div className="card__header">
          <h2 className="card__title" id="summary-heading">
            Status Summary
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => void load()}
            disabled={loading}
            aria-label="Refresh summary"
            title="Refresh"
          >
            {loading ? <span className="loading-spinner" /> : '↻'}
          </button>
        </div>
        <div className="card__body">
          {error && !loading && (
            <AlertBanner
              message={error.message}
              code={error.code}
              className="summary-error"
            />
          )}
          {loading && !summary && <SummarySkeleton />}
          {!loading && !error && summary && (
            <SummaryTiles summary={summary} />
          )}
          {!loading && summary && error && (
            // Show stale data with a warning overlay
            <SummaryTiles summary={summary} stale />
          )}
        </div>
      </div>
    </section>
  );
}

function SummaryTiles({
  summary,
  stale = false,
}: {
  summary: StatusSummary;
  stale?: boolean;
}) {
  return (
    <div
      className="summary-grid"
      aria-label="Issue counts by status"
      style={{ opacity: stale ? 0.6 : 1 }}
    >
      <Tile status="open" count={summary.open} label="Open" />
      <Tile
        status="in_progress"
        count={summary.in_progress}
        label="In Progress"
      />
      <Tile status="done" count={summary.done} label="Done" />
    </div>
  );
}

function Tile({
  status,
  count,
  label,
}: {
  status: string;
  count: number;
  label: string;
}) {
  return (
    <div
      className={`summary-tile summary-tile--${status}`}
      role="status"
      aria-label={`${label}: ${count}`}
    >
      <div className="summary-tile__count">{count}</div>
      <div className="summary-tile__label">{label}</div>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="summary-grid" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="summary-tile">
          <div
            className="skeleton skeleton--lg"
            style={{ width: '48px', margin: '0 auto var(--space-1)' }}
          />
          <div
            className="skeleton skeleton--sm"
            style={{ width: '60%', margin: '0 auto' }}
          />
        </div>
      ))}
    </div>
  );
}
