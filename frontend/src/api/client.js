const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8765/api";

export async function request(path, options = {}) {
  const token = localStorage.getItem("leavemate_token");
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      payload.message || "Something went wrong. Please try again.",
    );
  return payload.data ?? payload;
}

export async function requestBlob(path) {
  const token = localStorage.getItem("leavemate_token");
  const response = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message || "Could not download this file.");
  }
  return response.blob();
}
