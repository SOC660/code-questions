import { useState, useEffect, useCallback } from 'react';
import { Person } from '../types';
import { PersonService } from '../services/personService';

interface UsePersonDataReturn {
  persons: Person[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/**
 * Custom Hook for managing person data.
 * Separates data fetching logic from components.
 */
export function usePersonData(): UsePersonDataReturn {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await PersonService.getAll();
      setPersons(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { persons, loading, error, refresh: fetchData };
}
