const express = require('express');
const cors = require('cors');
const path = require('path');
const validateJson = require('./middleware/validateJson');
const { notFound, globalErrorHandler } = require('./middleware/errorHandler');
const issuesRouter = require('./routes/issues');
const commentsRouter = require('./routes/comments');
const summaryRouter = require('./routes/summary');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/v1/issues', validateJson, issuesRouter);
  app.use('/api/v1/issues/:id/comments', validateJson, commentsRouter);
  app.use('/api/v1/summary', summaryRouter);

  const publicDir = process.env.PUBLIC_DIR || path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  app.use('/api/*', notFound);

  app.get('*', (req, res) => {
    const indexPath = path.join(publicDir, 'index.html');
    const fs = require('fs');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    return res.status(200).send('Issue Tracker API is running. Frontend not yet deployed.');
  });

  app.use(globalErrorHandler);

  return app;
}

module.exports = createApp;
