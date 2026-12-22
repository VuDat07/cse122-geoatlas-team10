const API_BASE_URL = "http://localhost:3000";

export async function apiGet(endpoint) {
  const res = await fetch(`${API_BASE_URL}/${endpoint}`);
  if (!res.ok) throw new Error(`GET /${endpoint} failed: ${res.status}`);
  return res.json();
}
