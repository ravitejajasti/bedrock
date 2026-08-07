const { Router } = require('express');
const Comment = require('../models/comment');
const Issue = require('../models/issue');
const { errorResponse } = require('../middleware/errorHandler');

const router = Router({ mergeParams: true });

router.post('/', (req, res) => {
  const { id: issueId } = req.params;
  const { body } = req.body;

  const issue = Issue.findById(issueId);
  if (!issue) {
    return errorResponse(res, 404, 'NOT_FOUND', `Issue '${issueId}' not found`);
  }

  if (!body || typeof body !== 'string' || body.trim() === '') {
    return errorResponse(res, 400, 'VALIDATION_ERROR', 'Comment body is required and must be a non-empty string');
  }

  const comment = Comment.create(issueId, body.trim());
  return res.status(201).json({ data: comment });
});

router.get('/', (req, res) => {
  const { id: issueId } = req.params;

  const issue = Issue.findById(issueId);
  if (!issue) {
    return errorResponse(res, 404, 'NOT_FOUND', `Issue '${issueId}' not found`);
  }

  const comments = Comment.findByIssueId(issueId);
  return res.json({ data: comments, total: comments.length });
});

module.exports = router;
