
import { useEffect, useState } from 'react';
import type { DiaryEntry } from './types';

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div>
      <h1>Flight Diaries</h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}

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
