import { useState } from 'react';
import { createComment } from '../api/client';
import { AlertBanner } from './AlertBanner';

interface Props {
  issueId: string;
  onCommentAdded: () => void;
}

export function CommentForm({ issueId, onCommentAdded }: Props) {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<{
    code: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedBody = body.trim();
    if (!trimmedBody) {
      setClientError('Comment body cannot be empty.');
      return;
    }

    setClientError(null);
    setServerError(null);
    setSubmitting(true);

    const result = await createComment(issueId, trimmedBody);

    if (result.ok) {
      setBody('');
      onCommentAdded();
    } else {
      setServerError({ code: result.code, message: result.message });
    }

    setSubmitting(false);
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      aria-label="Add a comment"
    >
      <div className="form-stack">
        {clientError && (
          <AlertBanner message={clientError} variant="error" />
        )}
        {serverError && (
          <AlertBanner
            message={serverError.message}
            code={serverError.code}
            variant="error"
          />
        )}

        <div className="form-field">
          <label htmlFor={`comment-body-${issueId}`} className="form-label form-label--required">
            Add Comment
          </label>
          <textarea
            id={`comment-body-${issueId}`}
            className={`form-textarea${clientError ? ' form-textarea--error' : ''}`}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (clientError) setClientError(null);
            }}
            placeholder="Write a comment…"
            rows={3}
            disabled={submitting}
            aria-required="true"
            aria-invalid={clientError ? 'true' : undefined}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? (
              <>
                <span className="loading-spinner" aria-hidden="true" />
                Posting…
              </>
            ) : (
              'Post Comment'
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
