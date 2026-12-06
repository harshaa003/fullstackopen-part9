
import { Gender } from './types.js';
import type { NewPatientEntry } from './types.js';

const isString = (value: unknown): value is string =>
  typeof value === 'string';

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

const isGender = (value: unknown): value is Gender =>
  isString(value) &&
  Object.values(Gender).some((gender) => gender === value);

const parseName = (value: unknown): string => {
  if (!isString(value) || value.trim().length === 0) {
    throw new Error('Incorrect or missing name');
  }

  return value;
};

const parseOccupation = (value: unknown): string => {
  if (!isString(value) || value.trim().length === 0) {
    throw new Error('Incorrect or missing occupation');
  }

  return value;
};

const parseSsn = (value: unknown): string => {
  if (!isString(value) || value.trim().length === 0) {
    throw new Error('Incorrect or missing ssn');
  }

  return value;
};

const parseDateOfBirth = (value: unknown): string => {
  if (!isString(value) || !isValidDate(value)) {
    throw new Error('Incorrect or missing date of birth');
  }

  return value;
};

const parseGender = (value: unknown): Gender => {
  if (!isGender(value)) {
    throw new Error('Incorrect or missing gender');
  }

  return value;
};

export const toNewPatientEntry = (object: unknown): NewPatientEntry => {
  if (!object || typeof object !== 'object') {
    throw new Error('Incorrect or missing data');
  }

  if (
    !('name' in object) ||
    !('occupation' in object) ||
    !('ssn' in object) ||
    !('dateOfBirth' in object) ||
    !('gender' in object)
  ) {
    throw new Error('Missing required patient fields');
  }

  return {
    name: parseName(object.name),
    occupation: parseOccupation(object.occupation),
    ssn: parseSsn(object.ssn),
    dateOfBirth: parseDateOfBirth(object.dateOfBirth),
    gender: parseGender(object.gender),
  };
};

