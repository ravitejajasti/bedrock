export type IssueStatus = 'open' | 'in_progress' | 'done';

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  issueId: string;
  body: string;
  createdAt: string;
}

export interface StatusSummary {
  open: number;
  in_progress: number;
  done: number;
}

// API response envelopes matching the shared contract
export interface SingleResponse<T> {
  data: T;
}

export interface CollectionResponse<T> {
  data: T[];
  total: number;
}

export interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
  };
}

// Union for API call results
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code: string; message: string };

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
};

export const STATUS_TRANSITIONS: Record<IssueStatus, IssueStatus | null> = {
  open: 'in_progress',
  in_progress: 'done',
  done: null,
};

export const STATUS_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];
