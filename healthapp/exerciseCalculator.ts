
interface ExerciseResult {
  periodLength: number;
  trainingDays: number;
  success: boolean;
  rating: number;
  ratingDescription: string;
  target: number;
  average: number;
}

export const calculateExercises = (
  dailyHours: number[],
  target: number
): ExerciseResult => {
  const periodLength = dailyHours.length;
  const trainingDays = dailyHours.filter(hours => hours > 0).length;
  const totalHours = dailyHours.reduce((sum, hours) => sum + hours, 0);
  const average = totalHours / periodLength;
  const success = average >= target;

  let rating: number;
  let ratingDescription: string;

  if (average >= target) {
    rating = 3;
    ratingDescription = 'excellent';
  } else if (average >= target * 0.5) {
    rating = 2;
    ratingDescription = 'not too bad but could be better';
  } else {
    rating = 1;
    ratingDescription = 'bad';
  }

  return {
    periodLength,
    trainingDays,
    success,
    rating,
    ratingDescription,
    target,
    average
  };
};

// Run the command-line calculator only when this file is executed directly.
if (process.argv[1] === import.meta.filename) {
  try {
    const args = process.argv.slice(2);

    if (args.length < 2) {
      throw new Error('Provide a target and at least one daily exercise value.');
    }

    const numbers = args.map(Number);
    const [target, ...dailyHours] = numbers;

    if (!numbers.every(Number.isFinite)) {
      throw new Error('All arguments must be valid numbers.');
    }

    if (target <= 0 || dailyHours.some(hours => hours < 0)) {
      throw new Error('Target must be positive and daily hours cannot be negative.');
    }

    console.log(calculateExercises(dailyHours, target));
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
    }
    process.exitCode = 1;
  }
}
