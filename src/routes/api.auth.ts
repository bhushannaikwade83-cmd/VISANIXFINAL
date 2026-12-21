import { createServerFn } from '@tanstack/react-start/server';

const API_URL = "https://api1.digitrixmedia.com/visanix/api";

export const loginServerFn = createServerFn('POST /api/auth/login', async (payload: { email: string; password: string }) => {
  try {
    const response = await fetch(`${API_URL}/admin-auth?action=login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Login failed");
    }

    return { success: true, data };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Login failed");
  }
});

export const verifyTokenServerFn = createServerFn('POST /api/auth/verify', async (token: string) => {
  try {
    const response = await fetch(`${API_URL}/admin-auth?action=verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Verification failed");
    }

    return { success: true, data };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Verification failed");
  }
});
