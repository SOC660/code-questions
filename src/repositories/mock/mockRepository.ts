import type { PersonRepository } from '../interfaces/personRepository.ts';
import type { Person } from '../../types/index.ts';
import data from '../../../data/mock-data.json' with { type: 'json' };

/**
 * Mock implementation of PersonRepository.
 * Data is imported as a static module (no fs dependency).
 * Mock data lives outside src/ in data/mock-data.json.
 */
export class MockPersonRepository implements PersonRepository {
  private persons: Person[];

  constructor() {
    this.persons = data as unknown as Person[];
  }

  async getAll(): Promise<Person[]> {
    return [...this.persons];
  }

  async getById(id: string): Promise<Person | null> {
    return this.persons.find(p => p.id === id) ?? null;
  }

  async getByTags(tags: string[]): Promise<Person[]> {
    return this.persons.filter(p => tags.some(t => p.tags.includes(t)));
  }

  async upsert(person: Person): Promise<Person> {
    const index = this.persons.findIndex(p => p.id === person.id);
    if (index !== -1) this.persons[index] = person;
    else this.persons.push(person);
    return person;
  }

  async bulkUpsert(persons: Person[]): Promise<number> {
    for (const p of persons) await this.upsert(p);
    return persons.length;
  }
}
