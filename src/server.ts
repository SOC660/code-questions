import http from 'http';
import type { PersonRepository } from './repositories/interfaces/personRepository.ts';

/**
 * Select data source.
 * - Pass --mock flag to use MockPersonRepository
 * - Otherwise use PostgresPersonRepository (default)
 */
async function getRepository(): Promise<PersonRepository> {
  const useMock = process.argv.includes('--mock');

  if (useMock) {
    const { MockPersonRepository } = await import('./repositories/mock/mockRepository.ts');
    console.log('Using MockPersonRepository (data from data/mock-data.json)');
    return new MockPersonRepository();
  }

  const { PostgresPersonRepository } = await import('./repositories/postgres/postgresRepository.ts');
  console.log('Using PostgresPersonRepository (data from PostgreSQL)');
  return new PostgresPersonRepository();
}

const repository = await getRepository();

/**
 * Core request handler using Web Standard Request/Response.
 */
export async function handleFetch(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  const headers = new Headers({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  });

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  try {
    if (pathname === '/api/persons' && request.method === 'GET') {
      const tagsParam = url.searchParams.get('tags');
      let data;
      if (tagsParam) {
        const tags = tagsParam.split(',').filter(t => t.trim() !== '');
        data = await repository.getByTags(tags);
      } else {
        data = await repository.getAll();
      }
      return new Response(JSON.stringify({ code: 200, data }), { status: 200, headers });
    }

    const personMatch = pathname.match(/^\/api\/persons\/([^\/]+)$/);
    if (personMatch && request.method === 'GET') {
      const id = personMatch[1];
      const data = await repository.getById(id);
      if (data) {
        return new Response(JSON.stringify({ code: 200, data }), { status: 200, headers });
      }
      return new Response(JSON.stringify({ code: 404, message: 'Person not found' }), { status: 404, headers });
    }

    return new Response(JSON.stringify({ code: 404, message: 'Route not found' }), { status: 404, headers });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ code: 500, message: 'Internal Server Error' }), { status: 500, headers });
  }
}

/**
 * Node.js adapter.
 */
const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers.host || 'localhost';
  const reqUrl = new URL(req.url || '/', `${protocol}://${host}`);

  const request = new Request(reqUrl.toString(), {
    method: req.method,
    headers: req.headers as Record<string, string>,
  });

  const response = await handleFetch(request);

  res.writeHead(response.status, Object.fromEntries(response.headers));

  if (response.body) {
    const reader = response.body.getReader();
    const pump = async (): Promise<void> => {
      const { done, value } = await reader.read();
      if (done) { res.end(); return; }
      res.write(value);
      return pump();
    };
    await pump();
  } else {
    res.end();
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
