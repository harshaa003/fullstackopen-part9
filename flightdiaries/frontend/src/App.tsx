
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { DiaryEntry, Weather, Visibility } from './types';

const weatherOptions: Weather[] = [
  'sunny',
  'rainy',
  'cloudy',
  'stormy',
  'windy',
];

const visibilityOptions: Visibility[] = [
  'great',
  'good',
  'ok',
  'poor',
];

const getErrorMessage = (data: unknown): string => {
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const backendError = data.error;

    if (Array.isArray(backendError)) {
      return backendError.map((issue: unknown) => {
        if (
          typeof issue === 'object' &&
          issue !== null &&
          'message' in issue &&
          typeof issue.message === 'string'
        ) {
          return issue.message;
        }

        return JSON.stringify(issue);
      }).join(', ');
    }

    if (typeof backendError === 'string') {
      return backendError;
    }

    return JSON.stringify(backendError);
  }

  if (typeof data === 'string') {
    return data;
  }

  return JSON.stringify(data) ?? 'Unknown error';
};

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState('');
  const [weather, setWeather] = useState<Weather>('sunny');
  const [visibility, setVisibility] = useState<Visibility>('great');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDiaries = async () => {
      try {
        const response = await fetch('/api/diaries');

        if (!response.ok) {
          throw new Error('Failed to fetch diaries');
        }

        const data: DiaryEntry[] = await response.json();
        setDiaries(data);
      } catch (error: unknown) {
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('An unknown error occurred');
        }
      }
    };

    void fetchDiaries();
  }, []);

  const submitNewDiary = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/diaries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
       body: JSON.stringify({
        date,
        weather,
       visibility,
       }),
      });

      if (!response.ok) {
        const responseText = await response.text();
        let errorData: unknown = responseText;

        try {
          errorData = JSON.parse(responseText) as unknown;
        } catch {
          // Keep the original response text if it is not JSON.
        }

        throw new Error(
          getErrorMessage(errorData) || `Request failed: ${response.status}`
        );
      }

      const createdDiary: DiaryEntry = await response.json();

      setDiaries((previousDiaries) => [
        ...previousDiaries,
        createdDiary,
      ]);

      setDate('');
      setWeather('sunny');
      setVisibility('great');
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('An unknown error occurred');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Flight Diaries</h1>

      <h2>Add a new entry</h2>

      <form onSubmit={submitNewDiary}>
        <div>
          <label htmlFor="date">Date: </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <fieldset>
          <legend>Weather:</legend>

          {weatherOptions.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="weather"
                value={option}
                checked={weather === option}
                onChange={() => setWeather(option)}
                required
              />
              {option}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Visibility:</legend>

          {visibilityOptions.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="visibility"
                value={option}
                checked={visibility === option}
                onChange={() => setVisibility(option)}
                required
              />
              {option}
            </label>
          ))}
        </fieldset>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add'}
        </button>
      </form>

      {error && (
        <p style={{ color: 'red' }}>
          Error: {error}
        </p>
      )}

      <h2>Diary entries</h2>

      {diaries.map((diary) => (
        <div key={diary.id}>
          <h3>{diary.date}</h3>
          <p>Weather: {diary.weather}</p>
          <p>Visibility: {diary.visibility}</p>
        </div>
      ))}
    </div>
  );
};

export default App;
