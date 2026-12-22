/** fetch for /api. Throws the server's error message; sends logged-out users to /login. */
export async function request(path, options) {
  const response = await fetch(`/api${path}`, options).catch(() => {
    throw new Error("Cannot reach the server. Check your connection.");
  });
  if (response.ok) return response;
  if (response.status === 401 && path !== "/auth/login") window.location.href = "/login";
  const body = await response.json().catch(() => ({}));
  throw new Error(body.error || "Something went wrong. Please try again.");
}

export async function api(path, options) {
  const response = await request(path, options);
  return response.status === 204 ? null : response.json();
}

export const json = (data) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});
