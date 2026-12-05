import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
} from './storage.js';
import { analyzeResume } from './atsAnalyzer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'resume-builder-api', timestamp: new Date().toISOString() });
});

app.get('/api/resumes', async (_req, res, next) => {
  try {
    const resumes = await listResumes();
    res.json({ resumes });
  } catch (err) {
    next(err);
  }
});

app.get('/api/resumes/:id', async (req, res, next) => {
  try {
    const resume = await getResumeById(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json({ resume });
  } catch (err) {
    next(err);
  }
});

app.post('/api/resumes', async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Invalid request body' });
    }
    const created = await createResume(req.body);
    res.status(201).json({ resume: created });
  } catch (err) {
    next(err);
  }
});

app.put('/api/resumes/:id', async (req, res, next) => {
  try {
    const updated = await updateResume(req.params.id, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json({ resume: updated });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/resumes/:id', async (req, res, next) => {
  try {
    const deleted = await deleteResume(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/analyze', (req, res) => {
  const { data, jobDescription } = req.body || {};
  const report = analyzeResume(data, jobDescription);
  res.json({ report });
});

const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Resume Builder server listening on http://localhost:${PORT}`);
  });
}

export default app;
