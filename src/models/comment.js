const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

function toCommentResponse(row) {
  return {
    id: row.id,
    issueId: row.issue_id,
    body: row.body,
    createdAt: row.created_at,
  };
}

function create(issueId, body) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO comments (id, issue_id, body, created_at)
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(id, issueId, body, now);

  return findById(id);
}

function findById(id) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM comments WHERE id = ?');
  const row = stmt.get(id);
  return row ? toCommentResponse(row) : null;
}

function findByIssueId(issueId) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC');
  return stmt.all(issueId).map(toCommentResponse);
}

module.exports = { create, findById, findByIssueId };
