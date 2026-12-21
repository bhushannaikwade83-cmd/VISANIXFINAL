'use server';

export async function loginAdmin(payload: { email: string; password: string }) {
  try {
    // For development, call local API route; for production, use deployed Vercel function
    const isProduction = process.env.NODE_ENV === 'production';
    const apiUrl = isProduction
      ? 'https://www.visanix.in/api/admin.login'
      : 'http://localhost:5175/api/admin.login';

    const response = await fetch(apiUrl, {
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
}

export async function verifyAdminToken(token: string) {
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
}
