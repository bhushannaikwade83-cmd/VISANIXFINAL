'use server';

const PHP_API = 'https://api1.digitrixmedia.com/visanix/api';

export async function loginAdmin(payload: { email: string; password: string }) {
  try {
    const response = await fetch(`${PHP_API}/admin-auth?action=login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.debug || "Login failed");
    }

    return { success: true, data };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Login failed");
  }
}

export async function verifyAdminToken(token: string) {
  try {
    const response = await fetch(`${PHP_API}/admin-auth?action=verify`, {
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
}
