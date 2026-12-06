
import { z } from 'zod';
import { Gender } from './types.js';
import type { NewPatientEntry } from './types.js';

const newPatientEntrySchema = z.object({
  name: z.string().refine((value) => value.trim().length > 0, {
    message: 'Name cannot be empty',
  }),
  occupation: z.string().refine((value) => value.trim().length > 0, {
    message: 'Occupation cannot be empty',
  }),
  ssn: z.string().refine((value) => value.trim().length > 0, {
    message: 'SSN cannot be empty',
  }),
  dateOfBirth: z.string().refine((value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, {
    message: 'Invalid date of birth',
  }),
  gender: z.enum([Gender.Male, Gender.Female, Gender.Other]),
});

export const toNewPatientEntry = (object: unknown): NewPatientEntry => {
  const result = newPatientEntrySchema.safeParse(object);

  if (!result.success) {
    throw new Error(result.error.message);
  }

  return result.data;
};
