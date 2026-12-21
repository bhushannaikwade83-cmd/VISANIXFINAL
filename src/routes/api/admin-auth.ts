import { createFileRoute } from '@tanstack/react-router';

const PHP_API = 'https://api1.digitrixmedia.com/visanix/api';
const ACTIONS = ['login', 'verify', 'change-password', 'logout'];

async function proxy({ request }: { request: Request }) {
  const action = new URL(request.url).searchParams.get('action') || 'login';

  if (!ACTIONS.includes(action)) {
    return Response.json({ error: 'Invalid action' }, { status: 400 });
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const authorization = request.headers.get('Authorization');
  if (authorization) headers['Authorization'] = authorization;

  try {
    const upstream = await fetch(`${PHP_API}/admin-auth?action=${action}`, {
      method: request.method,
      headers,
      body: request.method === 'GET' ? null : await request.text(),
    });

    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return Response.json({ error: 'Authentication service unavailable' }, { status: 502 });
  }
}

export const Route = createFileRoute('/api/admin-auth')({
  server: {
    handlers: {
      GET: proxy,
      POST: proxy,
    },
  },
});
