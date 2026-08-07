import type { IssueStatus } from '../types';
import { STATUS_LABELS } from '../types';

interface Props {
  status: IssueStatus;
  className?: string;
}

const DOT: Record<IssueStatus, string> = {
  open: '●',
  in_progress: '◑',
  done: '✓',
};

export function StatusBadge({ status, className = '' }: Props) {
  return (
    <span
      className={`status-badge status-badge--${status} ${className}`}
      aria-label={`Status: ${STATUS_LABELS[status]}`}
    >
      <span aria-hidden="true">{DOT[status]}</span>
      {STATUS_LABELS[status]}
    </span>
  );
}
