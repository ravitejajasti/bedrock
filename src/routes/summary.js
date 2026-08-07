const { Router } = require('express');
const Issue = require('../models/issue');

const router = Router();

router.get('/', (req, res) => {
  const summary = Issue.getSummary();
  return res.json({ data: summary });
});

module.exports = router;
