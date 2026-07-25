import type { Person } from '../../types/index.ts';

/**
 * Abstract interface for Person data access.
 */
export interface PersonRepository {
  getAll(): Promise<Person[]>;
  getById(id: string): Promise<Person | null>;
  getByTags(tags: string[]): Promise<Person[]>;
  upsert(person: Person): Promise<Person>;
  bulkUpsert(persons: Person[]): Promise<number>;
}
