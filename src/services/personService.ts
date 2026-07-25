import type { Person } from '../types';
import { httpClient } from './request';

/**
 * Service layer for Person data.
 * Abstracts data fetching logic using the unified httpClient.
 */
export const PersonService = {
  async getAll(): Promise<Person[]> {
    return httpClient.get<Person[]>('/api/persons');
  },

  async getById(id: string): Promise<Person> {
    return httpClient.get<Person>(`/api/persons/${id}`);
  },

  async getByTags(tags: string[]): Promise<Person[]> {
    const query = tags.join(',');
    return httpClient.get<Person[]>(`/api/persons?tags=${query}`);
  },
};
