/**
 * API client for the issue tracker backend.
 *
 * Address resolution order (browser runtime):
 *  1. ?endpoint= query parameter
 *  2. window.__API_BASE_URL__ injected by the host page
 *  3. The page's own origin (production default: same process serves page + API)
 */

import type {
  Issue,
  IssueStatus,
  Comment,
  StatusSummary,
  ApiResult,
  SingleResponse,
  CollectionResponse,
} from '../types';

// Expose the resolved base so the UI can show it.
export function resolveApiBase(): string {
  const params = new URLSearchParams(window.location.search);
  const qp = params.get('endpoint');
  if (qp) return qp.replace(/\/$/, '');

  const injected = (window as { __API_BASE_URL__?: string }).__API_BASE_URL__;
  if (injected) return injected.replace(/\/$/, '');

  return window.location.origin;
}

const API_V1 = '/api/v1';

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let res: Response;
  try {
    res = await fetch(`${API_V1}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      code: 'NETWORK_ERROR',
      message: err instanceof Error ? err.message : 'Network request failed',
    };
  }

  if (res.ok) {
    const data = (await res.json()) as T;
    return { ok: true, data };
  }

  // Try to parse the error envelope
  let code = 'UNKNOWN_ERROR';
  let message = `HTTP ${res.status}`;
  try {
    const envelope = (await res.json()) as {
      error?: { code?: string; message?: string };
    };
    if (envelope.error) {
      code = envelope.error.code ?? code;
      message = envelope.error.message ?? message;
    }
  } catch {
    // response body was not JSON; keep defaults
  }

  return { ok: false, status: res.status, code, message };
}

// ── Issues ─────────────────────────────────────────────────────────────────

export async function fetchIssues(
  status?: string,
): Promise<ApiResult<CollectionResponse<Issue>>> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return request('GET', `/issues${qs}`);
}

export async function fetchIssue(
  id: string,
): Promise<ApiResult<SingleResponse<Issue>>> {
  return request('GET', `/issues/${encodeURIComponent(id)}`);
}

export async function createIssue(
  title: string,
  description: string,
): Promise<ApiResult<SingleResponse<Issue>>> {
  return request('POST', '/issues', { title, description });
}

export async function updateIssueStatus(
  id: string,
  status: IssueStatus,
): Promise<ApiResult<SingleResponse<Issue>>> {
  return request('PATCH', `/issues/${encodeURIComponent(id)}/status`, {
    status,
  });
}

// ── Comments ───────────────────────────────────────────────────────────────

export async function fetchComments(
  issueId: string,
): Promise<ApiResult<CollectionResponse<Comment>>> {
  return request('GET', `/issues/${encodeURIComponent(issueId)}/comments`);
}

export async function createComment(
  issueId: string,
  body: string,
): Promise<ApiResult<SingleResponse<Comment>>> {
  return request('POST', `/issues/${encodeURIComponent(issueId)}/comments`, {
    body,
  });
}

// ── Summary ────────────────────────────────────────────────────────────────

export async function fetchSummary(): Promise<ApiResult<StatusSummary>> {
  return request('GET', '/summary');
}
