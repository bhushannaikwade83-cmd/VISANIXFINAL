import { json } from '@tanstack/react-start';

const PHP_API = 'https://api1.digitrixmedia.com/visanix/api';

export const GET = async (request: Request) => {
  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'login';

  if (!['login', 'verify', 'change-password', 'logout'].includes(action)) {
    return json({ error: 'Invalid action' }, { status: 400 });
  }

  try {
    const response = await fetch(`${PHP_API}/admin-auth?action=${action}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await response.json();
    return json(data, { status: response.status });
  } catch (error: any) {
    console.error('Admin auth proxy error:', error);
    return json({ error: 'Server error', debug: error.message }, { status: 500 });
  }
};

export const POST = async (request: Request) => {
  const url = new URL(request.url);
  const action = url.searchParams.get('action') || 'login';

  if (!['login', 'verify', 'change-password', 'logout'].includes(action)) {
    return json({ error: 'Invalid action' }, { status: 400 });
  }

  try {
    const body = await request.text();
    const response = await fetch(`${PHP_API}/admin-auth?action=${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });

    const data = await response.json();
    return json(data, { status: response.status });
  } catch (error: any) {
    console.error('Admin auth proxy error:', error);
    return json({ error: 'Server error', debug: error.message }, { status: 500 });
  }
};

export const OPTIONS = async () => {
  return json({ status: 'ok' });
};
