import { API_BASE, getAccessToken } from "@/services/apiClient";

interface StreamConfig {
  signal?: AbortSignal;
  timeout?: number;
}

/** POST that returns the raw response so the Server-Sent Events body can be read as it arrives. */
export async function apiStream(url: string, body: unknown, config: StreamConfig = {}): Promise<Response> {
  const token = await getAccessToken();
  if (!token) throw new Error("Your session has expired. Please sign in again.");

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  config.signal?.addEventListener("abort", onAbort, { once: true });
  // Only covers waiting for the response headers; the stream itself stays open.
  const timer = setTimeout(() => controller.abort(), config.timeout ?? 120000);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${url}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") {
      if (config.signal?.aborted) throw err;
      throw new Error("Request timed out. Please check your connection.");
    }
    throw new Error("Cannot connect to the server. Please ensure the backend is running.");
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const json = await res.json().catch(() => null);
    const code = json?.code || json?.error?.code;
    if (code === "DATA_UNAVAILABLE" || code === "LLM_UNAVAILABLE") {
      throw new Error("AI service temporarily unavailable, please try again.");
    }
    if (res.status === 401) throw new Error("Your session has expired. Please sign in again.");
    const message = Array.isArray(json?.message) ? json.message.join(", ") : json?.message || json?.error?.message;
    throw new Error(message || "An unexpected error occurred. Please try again.");
  }
  return res;
}
