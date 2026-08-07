const { Router } = require('express');
const Issue = require('../models/issue');
const { errorResponse } = require('../middleware/errorHandler');

const router = Router();

router.post('/', (req, res) => {
  const { title, description } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return errorResponse(res, 400, 'VALIDATION_ERROR', 'Title is required and must be a non-empty string');
  }

  const issue = Issue.create(title.trim(), description || '');
  return res.status(201).json({ data: issue });
});

router.get('/', (req, res) => {
  const { status } = req.query;

  if (status !== undefined) {
    if (!Issue.VALID_STATUSES.includes(status)) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', `Invalid status '${status}'. Must be one of: ${Issue.VALID_STATUSES.join(', ')}`);
    }
  }

  const issues = Issue.findAll(status);
  return res.json({ data: issues, total: issues.length });
});

router.get('/:id', (req, res) => {
  const issue = Issue.findById(req.params.id);
  if (!issue) {
    return errorResponse(res, 404, 'NOT_FOUND', `Issue '${req.params.id}' not found`);
  }
  return res.json({ data: issue });
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body;

  if (!status || typeof status !== 'string') {
    return errorResponse(res, 400, 'VALIDATION_ERROR', 'Status is required and must be a string');
  }

  if (!Issue.VALID_STATUSES.includes(status)) {
    return errorResponse(res, 400, 'VALIDATION_ERROR', `Invalid status '${status}'. Must be one of: ${Issue.VALID_STATUSES.join(', ')}`);
  }

  const issue = Issue.findById(req.params.id);
  if (!issue) {
    return errorResponse(res, 404, 'NOT_FOUND', `Issue '${req.params.id}' not found`);
  }

  const allowed = Issue.ALLOWED_TRANSITIONS[issue.status];
  if (!allowed.includes(status)) {
    return errorResponse(res, 409, 'ILLEGAL_TRANSITION', `Cannot transition from '${issue.status}' to '${status}'. Allowed transitions: ${allowed.length ? allowed.join(', ') : 'none'}`);
  }

  const updated = Issue.updateStatus(req.params.id, status);
  return res.json({ data: updated });
});

module.exports = router;
