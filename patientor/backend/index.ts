
import express from 'express';
import cors from 'cors';
import { v1 as uuid } from 'uuid';
import diagnosesData from './data/diagnoses.js';
import patientsData from './data/patients.js';
import type { Diagnosis, Entry, Patient, NonSensitivePatient } from './types.js';
import { toNewEntry, toNewPatientEntry } from './utils.js';

const app = express();

app.use(cors());
app.use(express.json());

const diagnoses: Diagnosis[] = diagnosesData;
const patients: Patient[] = patientsData;
const toNonSensitivePatient = (patient: Patient): NonSensitivePatient => {
  const { id, name, dateOfBirth, gender, occupation } = patient;

  return {
    id,
    name,
    dateOfBirth,
    gender,
    occupation,
  };
};

app.get('/api/ping', (_req, res) => {
  res.send('pong');
});

app.get('/api/diagnoses', (_req, res) => {
  res.json(diagnoses);
});

app.get('/api/patients', (_req, res) => {
  res.json(patients.map(toNonSensitivePatient));
});

app.get('/api/patients/:id', (req, res) => {
  const patient = patients.find((p) => p.id === req.params.id);

  if (!patient) {
    res.status(404).json({ error: 'Patient not found' });
    return;
  }

  res.json(patient);
});

app.post('/api/patients', (req, res) => {
  try {
    const newPatientEntry = toNewPatientEntry(req.body);

    const newPatient: Patient = {
      id: uuid(),
      ...newPatientEntry,
      entries: [],
    };

    patients.push(newPatient);

    res.json(newPatient);
  } catch (error: unknown) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Something went wrong',
    });
  }
});

app.post('/api/patients/:id/entries', (req, res) => {
  const patient = patients.find((p) => p.id === req.params.id);

  if (!patient) {
    res.status(404).json({ error: 'Patient not found' });
    return;
  }

  try {
    const newEntryData = toNewEntry(req.body);

    const newEntry: Entry = {
      id: uuid(),
      ...newEntryData,
    };

    patient.entries.push(newEntry);

    res.json(newEntry);
  } catch (error: unknown) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Something went wrong',
    });
  }
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
