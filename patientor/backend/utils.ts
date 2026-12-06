import { z } from 'zod';
import { Gender, HealthCheckRating } from './types.js';
import type { EntryWithoutId, NewPatientEntry } from './types.js';

const nonEmptyString = (label: string) =>
  z.string().refine((value) => value.trim().length > 0, {
    message: `${label} cannot be empty`,
  });

const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const dateString = (label: string) =>
  z.string().refine(isValidDate, {
    message: `Invalid ${label}`,
  });

const newPatientEntrySchema = z.object({
  name: nonEmptyString('Name'),
  occupation: nonEmptyString('Occupation'),
  ssn: nonEmptyString('SSN'),
  dateOfBirth: dateString('date of birth'),
  gender: z.enum([Gender.Male, Gender.Female, Gender.Other]),
});

export const toNewPatientEntry = (object: unknown): NewPatientEntry => {
  const result = newPatientEntrySchema.safeParse(object);

  if (!result.success) {
    throw new Error(result.error.message);
  }

  return result.data;
};

const baseEntrySchema = z.object({
  description: nonEmptyString('Description'),
  date: dateString('date'),
  specialist: nonEmptyString('Specialist'),
  diagnosisCodes: z.array(z.string()).optional(),
});

const hospitalEntrySchema = baseEntrySchema.extend({
  type: z.literal('Hospital'),
  discharge: z.object({
    date: dateString('discharge date'),
    criteria: nonEmptyString('Discharge criteria'),
  }),
});

const occupationalHealthcareEntrySchema = baseEntrySchema.extend({
  type: z.literal('OccupationalHealthcare'),
  employerName: nonEmptyString('Employer name'),
  sickLeave: z.object({
    startDate: dateString('sick leave start date'),
    endDate: dateString('sick leave end date'),
  }).optional(),
});

const healthCheckEntrySchema = baseEntrySchema.extend({
  type: z.literal('HealthCheck'),
  healthCheckRating: z.union([
    z.literal(HealthCheckRating.Healthy),
    z.literal(HealthCheckRating.LowRisk),
    z.literal(HealthCheckRating.HighRisk),
    z.literal(HealthCheckRating.CriticalRisk),
  ]),
});

const newEntrySchema = z.discriminatedUnion('type', [
  hospitalEntrySchema,
  occupationalHealthcareEntrySchema,
  healthCheckEntrySchema,
]);

export const toNewEntry = (object: unknown): EntryWithoutId => {
  const result = newEntrySchema.safeParse(object);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        const path = issue.path.join('.');
        return path ? `${path}: ${issue.message}` : issue.message;
      })
      .join('; ');
    throw new Error(message || result.error.message);
  }

  return result.data;
};
