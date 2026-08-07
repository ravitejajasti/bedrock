import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { fetchIssue, fetchComments } from '../api/client';
import type { Issue, Comment } from '../types';
import { StatusBadge } from './StatusBadge';
import { StatusControl } from './StatusControl';
import { CommentForm } from './CommentForm';
import { AlertBanner } from './AlertBanner';

export function IssueDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [issueLoading, setIssueLoading] = useState(true);
  const [issueError, setIssueError] = useState<{
    code: string;
    message: string;
  } | null>(null);

  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState<{
    code: string;
    message: string;
  } | null>(null);

  const loadIssue = useCallback(async () => {
    if (!id) return;
    setIssueLoading(true);
    setIssueError(null);
    const result = await fetchIssue(id);
    if (result.ok) {
      setIssue(result.data.data);
    } else {
      setIssueError({ code: result.code, message: result.message });
      if (result.status === 404) {
        // Optionally redirect after a moment
      }
    }
    setIssueLoading(false);
  }, [id]);

  const loadComments = useCallback(async () => {
    if (!id) return;
    setCommentsLoading(true);
    setCommentsError(null);
    const result = await fetchComments(id);
    if (result.ok) {
      setComments(result.data.data);
    } else {
      setCommentsError({ code: result.code, message: result.message });
    }
    setCommentsLoading(false);
  }, [id]);

  useEffect(() => {
    void loadIssue();
    void loadComments();
  }, [loadIssue, loadComments]);

  if (!id) {
    return <AlertBanner message="Invalid issue URL." variant="error" />;
  }

  return (
    <div className="issue-detail">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb__link">
          ← Issues
        </Link>
        {issue && (
          <>
            <span className="breadcrumb__sep" aria-hidden="true">/</span>
            <span className="breadcrumb__current" title={issue.title}>
              {issue.title}
            </span>
          </>
        )}
      </nav>

      {/* Issue not found */}
      {issueError && issueError.code === 'NOT_FOUND' && (
        <div>
          <AlertBanner
            message="This issue does not exist."
            code={issueError.code}
            variant="error"
          />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => navigate('/')}
            >
              Back to Issues
            </button>
          </div>
        </div>
      )}

      {/* Generic issue load error */}
      {issueError && issueError.code !== 'NOT_FOUND' && (
        <div>
          <AlertBanner
            message={issueError.message}
            code={issueError.code}
            variant="error"
          />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => void loadIssue()}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {issueLoading && <IssueDetailSkeleton />}

      {/* Loaded issue */}
      {!issueLoading && issue && (
        <>
          <div className="card">
            <div className="card__body">
              <div className="issue-detail__header">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--space-3)',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                  }}
                >
                  <h1 className="issue-detail__title">{issue.title}</h1>
                </div>
                <div className="issue-detail__meta">
                  <span className="issue-detail__id">#{issue.id}</span>
                  <StatusBadge status={issue.status} />
                  <span className="timestamp">
                    Created{' '}
                    {new Date(issue.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {issue.updatedAt !== issue.createdAt && (
                    <span className="timestamp">
                      · Updated{' '}
                      {new Date(issue.updatedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  )}
                </div>
              </div>

              <hr className="divider" />

              {issue.description ? (
                <p className="issue-detail__description">{issue.description}</p>
              ) : (
                <p className="issue-detail__description-placeholder">
                  No description provided.
                </p>
              )}
            </div>
          </div>

          {/* Status control */}
          <StatusControl
            issue={issue}
            onStatusChanged={(updated) => {
              setIssue(updated);
            }}
          />

          {/* Comments section */}
          <section aria-labelledby="comments-heading">
            <div className="card">
              <div className="card__header">
                <h2 className="card__title" id="comments-heading">
                  Comments
                  {comments.length > 0 && (
                    <span
                      style={{
                        marginLeft: '8px',
                        fontSize: 'var(--text-sm)',
                        fontWeight: 400,
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      ({comments.length})
                    </span>
                  )}
                </h2>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => void loadComments()}
                  disabled={commentsLoading}
                  aria-label="Refresh comments"
                  title="Refresh comments"
                >
                  {commentsLoading ? (
                    <span className="loading-spinner" />
                  ) : (
                    '↻'
                  )}
                </button>
              </div>
              <div className="card__body">
                {commentsError && (
                  <AlertBanner
                    message={commentsError.message}
                    code={commentsError.code}
                    variant="error"
                  />
                )}

                {commentsLoading && !commentsError && (
                  <div aria-busy="true">
                    {[0, 1].map((i) => (
                      <div
                        key={i}
                        style={{
                          marginBottom: 'var(--space-3)',
                          padding: 'var(--space-3)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      >
                        <div
                          className="skeleton skeleton--sm"
                          style={{ width: '30%', marginBottom: 'var(--space-2)' }}
                        />
                        <div
                          className="skeleton skeleton--line"
                          style={{ width: '80%' }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {!commentsLoading && !commentsError && (
                  <div className="comments-section">
                    {comments.length === 0 ? (
                      <p className="comment-empty">
                        No comments yet. Be the first to comment.
                      </p>
                    ) : (
                      <ul
                        className="comment-list"
                        aria-label={`${comments.length} comment${comments.length === 1 ? '' : 's'}`}
                      >
                        {comments.map((comment) => (
                          <CommentItem key={comment.id} comment={comment} />
                        ))}
                      </ul>
                    )}

                    <hr className="divider" />

                    <CommentForm
                      issueId={issue.id}
                      onCommentAdded={() => void loadComments()}
                    />
                  </div>
                )}

                {/* Show form even when there's a comments error so users can still post */}
                {commentsError && (
                  <>
                    <hr className="divider" />
                    <CommentForm
                      issueId={issue.id}
                      onCommentAdded={() => void loadComments()}
                    />
                  </>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function CommentItem({ comment }: { comment: Comment }) {
  const createdAt = new Date(comment.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <li className="comment">
      <div className="comment__header">
        <span className="comment__id">#{comment.id}</span>
        <span aria-hidden="true" style={{ color: 'var(--color-border)' }}>
          ·
        </span>
        <time className="comment__time" dateTime={comment.createdAt}>
          {createdAt}
        </time>
      </div>
      <p className="comment__body">{comment.body}</p>
    </li>
  );
}

function IssueDetailSkeleton() {
  return (
    <div className="card" aria-busy="true" aria-label="Loading issue">
      <div className="card__body">
        <div
          className="skeleton skeleton--lg"
          style={{ width: '70%', marginBottom: 'var(--space-3)' }}
        />
        <div
          className="skeleton skeleton--sm"
          style={{ width: '40%', marginBottom: 'var(--space-4)' }}
        />
        <div className="skeleton skeleton--line" style={{ width: '100%' }} />
        <div className="skeleton skeleton--line" style={{ width: '90%' }} />
        <div className="skeleton skeleton--line" style={{ width: '60%' }} />
      </div>
    </div>
  );
}
