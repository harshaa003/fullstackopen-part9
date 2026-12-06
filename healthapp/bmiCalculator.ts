
export const calculateBmi = (height: number, weight: number): string => {
  const bmi = weight / ((height / 100) ** 2);

  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal range';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

if (process.argv[1] === import.meta.filename) {
  try {
    const args = process.argv.slice(2);

    if (args.length !== 2) {
      throw new Error('Please provide height (cm) and weight (kg).');
    }

    const height = Number(args[0]);
    const weight = Number(args[1]);

    if (
      !Number.isFinite(height) ||
      !Number.isFinite(weight) ||
      height <= 0 ||
      weight <= 0
    ) {
      throw new Error('Height and weight must be positive numbers.');
    }

    console.log(calculateBmi(height, weight));
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
    }
    process.exitCode = 1;
  }
}
