
import express from 'express';
import { calculateBmi } from './bmiCalculator.ts';
import { calculateExercises } from './exerciseCalculator.ts';

const app = express();

// Middleware to read JSON request bodies
app.use(express.json());

app.get('/hello', (_req, res) => {
  res.send('Hello Full Stack!');
});

app.get('/bmi', (req, res) => {
  const height = req.query.height;
  const weight = req.query.weight;

  if (
    typeof height !== 'string' ||
    typeof weight !== 'string' ||
    height.trim() === '' ||
    weight.trim() === ''
  ) {
    return res.status(400).json({
      error: 'malformatted parameters'
    });
  }

  const heightNumber = Number(height);
  const weightNumber = Number(weight);

  if (
    !Number.isFinite(heightNumber) ||
    !Number.isFinite(weightNumber) ||
    heightNumber <= 0 ||
    weightNumber <= 0
  ) {
    return res.status(400).json({
      error: 'malformatted parameters'
    });
  }

  return res.json({
    weight: weightNumber,
    height: heightNumber,
    bmi: calculateBmi(heightNumber, weightNumber)
  });
});

app.post('/exercises', (req, res) => {
  const body = req.body as {
    daily_exercises?: unknown;
    target?: unknown;
  };

  if (
    body.daily_exercises === undefined ||
    body.target === undefined
  ) {
    return res.status(400).json({
      error: 'parameters missing'
    });
  }

  if (
    !Array.isArray(body.daily_exercises) ||
    body.daily_exercises.length === 0
  ) {
    return res.status(400).json({
      error: 'malformatted parameters'
    });
  }

  const target = Number(body.target);
  const dailyExercises = body.daily_exercises.map(Number);

  if (
    !Number.isFinite(target) ||
    target <= 0 ||
    !dailyExercises.every((hours: number) => Number.isFinite(hours) && hours >= 0) ||
    body.daily_exercises.some(
      (hours: unknown) => typeof hours === 'string' && hours.trim() === ''
    )
  ) {
    return res.status(400).json({
      error: 'malformatted parameters'
    });
  }

  return res.json(calculateExercises(dailyExercises, target));
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
