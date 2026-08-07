import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusSummaryPanel } from '../components/StatusSummaryPanel';
import { IssueList } from '../components/IssueList';
import { CreateIssueForm } from '../components/CreateIssueForm';

export function HomePage() {
  const navigate = useNavigate();
  const [listRefreshKey, setListRefreshKey] = useState(0);
  const [summaryRefreshKey, setSummaryRefreshKey] = useState(0);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleIssueCreated = (issueId: string) => {
    // Refresh the list and summary after creating
    setListRefreshKey((k) => k + 1);
    setSummaryRefreshKey((k) => k + 1);
    setShowCreateForm(false);
    // Navigate to the new issue
    navigate(`/issues/${issueId}`);
  };

  return (
    <div>
      {/* Summary always visible at the top */}
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <StatusSummaryPanel refreshKey={summaryRefreshKey} />
      </div>

      <div className="page-columns">
        {/* Main: issue list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <IssueList refreshKey={listRefreshKey} />
        </div>

        {/* Sidebar: create form / toggle button */}
        <div>
          {!showCreateForm ? (
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => setShowCreateForm(true)}
              style={{ width: '100%' }}
            >
              + New Issue
            </button>
          ) : (
            <CreateIssueForm
              onCreated={handleIssueCreated}
              onCancel={() => setShowCreateForm(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
