const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
};

function toIssueResponse(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function create(title, description) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO issues (id, title, description, status, created_at, updated_at)
    VALUES (?, ?, ?, 'open', ?, ?)
  `);
  stmt.run(id, title, description || '', now, now);

  return findById(id);
}

function findAll(status) {
  const db = getDb();

  if (status) {
    const stmt = db.prepare('SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC');
    return stmt.all(status).map(toIssueResponse);
  }

  const stmt = db.prepare('SELECT * FROM issues ORDER BY created_at DESC');
  return stmt.all().map(toIssueResponse);
}

function findById(id) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM issues WHERE id = ?');
  const row = stmt.get(id);
  return row ? toIssueResponse(row) : null;
}

function updateStatus(id, newStatus) {
  const db = getDb();
  const now = new Date().toISOString();

  const stmt = db.prepare('UPDATE issues SET status = ?, updated_at = ? WHERE id = ?');
  stmt.run(newStatus, now, id);

  return findById(id);
}

function getSummary() {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT status, COUNT(*) as count FROM issues GROUP BY status
  `);
  const rows = stmt.all();

  const summary = { open: 0, in_progress: 0, done: 0 };
  for (const row of rows) {
    summary[row.status] = row.count;
  }
  return summary;
}

module.exports = {
  VALID_STATUSES,
  ALLOWED_TRANSITIONS,
  create,
  findAll,
  findById,
  updateStatus,
  getSummary,
};
