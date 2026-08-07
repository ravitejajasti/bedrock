import { useState } from 'react';
import { updateIssueStatus } from '../api/client';
import type { Issue, IssueStatus } from '../types';
import { STATUS_LABELS, STATUS_TRANSITIONS } from '../types';
import { StatusBadge } from './StatusBadge';
import { AlertBanner } from './AlertBanner';

interface Props {
  issue: Issue;
  onStatusChanged: (updated: Issue) => void;
}

export function StatusControl({ issue, onStatusChanged }: Props) {
  const [advancing, setAdvancing] = useState(false);
  const [error, setError] = useState<{
    code: string;
    message: string;
    variant: 'error' | 'warning';
  } | null>(null);

  const nextStatus = STATUS_TRANSITIONS[issue.status as IssueStatus];

  const handleAdvance = async () => {
    if (!nextStatus) return;

    setAdvancing(true);
    setError(null);

    const result = await updateIssueStatus(issue.id, nextStatus);

    if (result.ok) {
      onStatusChanged(result.data.data);
    } else {
      // 409 = illegal transition (conflict)
      const variant = result.status === 409 ? 'warning' : 'error';
      setError({ code: result.code, message: result.message, variant });
    }

    setAdvancing(false);
  };

  return (
    <div className="status-control" aria-label="Issue status">
      <div className="status-control__row">
        <span className="status-control__label">Status</span>
        <StatusBadge status={issue.status as IssueStatus} />
        {nextStatus && (
          <>
            <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>
              →
            </span>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => void handleAdvance()}
              disabled={advancing}
              aria-busy={advancing}
              aria-label={`Advance status to ${STATUS_LABELS[nextStatus]}`}
            >
              {advancing ? (
                <>
                  <span className="loading-spinner" aria-hidden="true" />
                  Updating…
                </>
              ) : (
                <>
                  Mark as{' '}
                  <span style={{ fontWeight: 600 }}>
                    {STATUS_LABELS[nextStatus]}
                  </span>
                </>
              )}
            </button>
          </>
        )}
        {!nextStatus && (
          <span
            style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}
          >
            No further transitions
          </span>
        )}
      </div>

      {error && (
        <AlertBanner
          message={error.message}
          code={error.code}
          variant={error.variant}
        />
      )}
    </div>
  );
}
