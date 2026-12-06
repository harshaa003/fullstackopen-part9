import express from 'express';
import cors from 'cors';
import diagnosesData from './data/diagnoses.js';
import type { Diagnosis } from './types.js';

const app = express();

app.use(cors());

const diagnoses: Diagnosis[] = diagnosesData;

app.get('/api/ping', (_req, res) => {
  res.send('pong');
});

app.get('/api/diagnoses', (_req, res) => {
  res.json(diagnoses);
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
