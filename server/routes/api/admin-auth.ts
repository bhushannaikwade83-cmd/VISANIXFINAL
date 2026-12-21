import { defineEventHandler, readBody } from 'h3';

const PHP_API = 'https://api1.digitrixmedia.com/visanix/api';

export default defineEventHandler(async (event) => {
  const method = event.node.req.method;
  const url = new URL(event.node.req.url || '', 'http://localhost');
  const action = url.searchParams.get('action') || 'login';

  if (!['login', 'verify', 'change-password', 'logout'].includes(action)) {
    return { error: 'Invalid action', debug: 'Action not found' };
  }

  try {
    if (method === 'POST' || method === 'GET') {
      const body = method === 'POST' ? await readBody(event) : null;

      const response = await fetch(`${PHP_API}/admin-auth?action=${action}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const data = await response.json();

      // Pass through PHP's status code
      event.node.res.statusCode = response.status;

      return data;
    } else if (method === 'OPTIONS') {
      // Handle preflight
      event.node.res.statusCode = 200;
      return { status: 'ok' };
    } else {
      event.node.res.statusCode = 405;
      return { error: 'Method not allowed' };
    }
  } catch (error: any) {
    console.error('Admin auth proxy error:', error);
    event.node.res.statusCode = 500;
    return { error: 'Server error', debug: error.message };
  }
});
