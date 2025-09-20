import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import { ApiResponse } from 'shared';
import { pool } from './db';
import { redisClient, connectRedis, getCached, setCached } from './cache';

const server = Fastify({ logger: true });

server.register(fastifyCors, { origin: true }); // allow all for now

server.get('/health', async () => {
  const res: ApiResponse<{ uptime: number }> = { success: true, data: { uptime: process.uptime() } };
  return res;
});

server.get('/social', async () => {
  const cacheKey = 'social_links_v1';
  const cached = await getCached<any[]>(cacheKey);
  if (cached) return { success: true, data: cached } as ApiResponse<any[]>;

  const [rows] = await pool.query('SELECT id, fa_icon, username, url FROM social_media ORDER BY id');
  const data = Array.isArray(rows) ? rows : [];
  await setCached(cacheKey, data, 60);
  return { success: true, data } as ApiResponse<any[]>;
});

// Admin endpoints - simple CRUD without auth (future: protect these)
server.post('/admin/social', async (request, reply) => {
  const { fa_icon, username, url } = request.body as any;
  const [res] = await pool.query('INSERT INTO social_media (fa_icon, username, url) VALUES (?, ?, ?)', [fa_icon, username, url]);
  // invalidate cache
  await redisClient.del('social_links_v1');
  return { success: true, data: { id: (res as any).insertId } } as ApiResponse<any>;
});

server.put('/admin/social/:id', async (request, reply) => {
  const id = (request.params as any).id;
  const { fa_icon, username, url } = request.body as any;
  await pool.query('UPDATE social_media SET fa_icon=?, username=?, url=? WHERE id=?', [fa_icon, username, url, id]);
  await redisClient.del('social_links_v1');
  return { success: true } as ApiResponse<any>;
});

server.delete('/admin/social/:id', async (request, reply) => {
  const id = (request.params as any).id;
  await pool.query('DELETE FROM social_media WHERE id=?', [id]);
  await redisClient.del('social_links_v1');
  return { success: true } as ApiResponse<any>;
});

server.get('/theme', async () => {
  const cacheKey = 'theme_v1';
  const cached = await getCached<any>(cacheKey);
  if (cached) return { success: true, data: cached } as ApiResponse<any>;

  const [rows] = await pool.query('SELECT name, primary_color, secondary_color, font, logo_url FROM theme ORDER BY id LIMIT 1');
  const data = Array.isArray(rows) && rows.length ? rows[0] : null;
  await setCached(cacheKey, data, 60);
  return { success: true, data } as ApiResponse<any>;
});

const start = async () => {
  try {
    // wait for DB to be ready
    let attempts = 0;
    while (attempts < 10) {
      try {
        await pool.query('SELECT 1');
        break;
      } catch (e) {
        attempts++;
        server.log.info('Waiting for DB... attempt ' + attempts);
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    await connectRedis();
    await server.listen({ port: 3000, host: '0.0.0.0' });
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

// Start server unconditionally in container/runtime
start();

export default server;
