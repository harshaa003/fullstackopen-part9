
import express from 'express';
import { calculateBmi } from './bmiCalculator.ts';

const app = express();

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

const PORT = 3003;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
