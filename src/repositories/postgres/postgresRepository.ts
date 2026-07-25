import { Pool } from 'pg';
import type { PersonRepository } from '../interfaces/personRepository.ts';
import type { Person } from '../../types/index.ts';

/**
 * PostgreSQL implementation of PersonRepository.
 */
export class PostgresPersonRepository implements PersonRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://postgres:ywy123456@localhost:5432/newtree_db',
    });
  }

  async getAll(): Promise<Person[]> {
    const res = await this.pool.query('SELECT * FROM persons ORDER BY id::int');
    return res.rows;
  }

  async getById(id: string): Promise<Person | null> {
    const res = await this.pool.query('SELECT * FROM persons WHERE id = $1', [id]);
    return (res.rows[0] as Person) ?? null;
  }

  async getByTags(tags: string[]): Promise<Person[]> {
    const res = await this.pool.query(
      'SELECT * FROM persons WHERE tags && $1::text[]',
      [tags],
    );
    return res.rows;
  }

  async upsert(person: Person): Promise<Person> {
    const query = `
      INSERT INTO persons (id, name, title, "superiorId", tags)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name, title = EXCLUDED.title,
        "superiorId" = EXCLUDED."superiorId", tags = EXCLUDED.tags
      RETURNING *;
    `;
    const values = [person.id, person.name, person.title, person.superiorId, person.tags];
    const res = await this.pool.query(query, values);
    return res.rows[0] as Person;
  }

  async bulkUpsert(persons: Person[]): Promise<number> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (const person of persons) {
        await this.upsert(person);
      }
      await client.query('COMMIT');
      return persons.length;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
