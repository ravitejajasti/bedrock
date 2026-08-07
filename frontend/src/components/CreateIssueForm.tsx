import { useState, useRef } from 'react';
import { createIssue } from '../api/client';
import { AlertBanner } from './AlertBanner';

interface Props {
  /** Called with the new issue id after successful creation */
  onCreated: (issueId: string) => void;
  onCancel?: () => void;
}

export function CreateIssueForm({ onCreated, onCancel }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<{
    code: string;
    message: string;
  } | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side guard: non-empty title
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setClientError('Title is required and cannot be empty.');
      titleRef.current?.focus();
      return;
    }

    setClientError(null);
    setServerError(null);
    setSubmitting(true);

    const result = await createIssue(trimmedTitle, description.trim());

    if (result.ok) {
      setTitle('');
      setDescription('');
      onCreated(result.data.data.id);
    } else {
      setServerError({ code: result.code, message: result.message });
    }

    setSubmitting(false);
  };

  const hasError = clientError || serverError;

  return (
    <section aria-labelledby="create-issue-heading">
      <div className="card">
        <div className="card__header">
          <h2 className="card__title" id="create-issue-heading">
            New Issue
          </h2>
        </div>
        <div className="card__body">
          <form onSubmit={(e) => void handleSubmit(e)} noValidate>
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
                <label htmlFor="issue-title" className="form-label form-label--required">
                  Title
                </label>
                <input
                  id="issue-title"
                  ref={titleRef}
                  type="text"
                  className={`form-input${hasError && !title.trim() ? ' form-input--error' : ''}`}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (clientError) setClientError(null);
                  }}
                  placeholder="Short, descriptive title"
                  maxLength={200}
                  disabled={submitting}
                  aria-required="true"
                  aria-invalid={hasError && !title.trim() ? 'true' : undefined}
                  aria-describedby={clientError ? 'title-error' : undefined}
                  autoComplete="off"
                />
                {clientError && (
                  <span id="title-error" className="form-error" role="alert">
                    {clientError}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="issue-description" className="form-label">
                  Description
                </label>
                <textarea
                  id="issue-description"
                  className="form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue in detail (optional)"
                  rows={4}
                  disabled={submitting}
                />
                <span className="form-hint">Optional. Additional context about the issue.</span>
              </div>

              <div className="form-actions">
                {onCancel && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={onCancel}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="loading-spinner" aria-hidden="true" />
                      Creating…
                    </>
                  ) : (
                    'Create Issue'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
