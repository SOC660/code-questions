import { Pool } from 'pg';
import type { Person } from './src/types/index.ts';
import data from './data/mock-data.json' with { type: 'json' };

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:ywy123456@localhost:5432/newtree_db';

async function seed(): Promise<void> {
  console.log('Starting database seeding...');

  const pool = new Pool({ connectionString });
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS persons (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        title VARCHAR(100),
        "superiorId" VARCHAR(50),
        tags TEXT[] NOT NULL
      );
    `);

    await client.query('DELETE FROM persons');

    const persons = data as unknown as Person[];

    for (const p of persons) {
      await client.query(
        `INSERT INTO persons (id, name, title, "superiorId", tags)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name, title = EXCLUDED.title,
           "superiorId" = EXCLUDED."superiorId", tags = EXCLUDED.tags`,
        [p.id, p.name, p.title, p.superiorId ?? null, p.tags],
      );
    }

    console.log(`Seeded ${persons.length} persons successfully.`);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
