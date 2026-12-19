const DEFAULT_API_BASE_URL = "http://localhost:5045/api";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_DOTNET_API_BASE_URL ?? DEFAULT_API_BASE_URL
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly path?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}, timeoutMs = 12000): Promise<T> {
  const normalizedPath = path.replace(/^\/+/, "");
  const url = `${API_BASE_URL}/${normalizedPath}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => controller.abort();
  if (init.signal?.aborted) controller.abort();
  else init.signal?.addEventListener("abort", abortFromCaller, { once: true });

  try {
    const response = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
      signal: controller.signal,
    });

    if (response.status === 204) return undefined as T;

    const responseText = await response.text();
    let payload: unknown;
    if (responseText) {
      try {
        payload = JSON.parse(responseText);
      } catch {
        if (response.ok) throw new ApiError(`Expected JSON from ${normalizedPath}.`, response.status, normalizedPath);
        payload = responseText;
      }
    }

    if (!response.ok) {
      throw new ApiError(readErrorMessage(payload) ?? `API request to ${normalizedPath} failed with HTTP ${response.status}.`, response.status, normalizedPath);
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      if (init.signal?.aborted) throw error;
      throw new ApiError(`The API request timed out after ${timeoutMs / 1000} seconds.`, undefined, normalizedPath);
    }
    if (error instanceof TypeError) {
      throw new ApiError(`Could not connect to ${API_BASE_URL}. Check that the API is running, HTTPS is trusted, and CORS allows this app.` , undefined, normalizedPath);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    init.signal?.removeEventListener("abort", abortFromCaller);
  }
}

function readErrorMessage(payload: unknown): string | undefined {
  if (typeof payload === "string" && payload.trim()) return payload;
  if (typeof payload !== "object" || payload === null) return undefined;
  const record = payload as Record<string, unknown>;
  for (const key of ["message", "detail", "title"]) {
    if (typeof record[key] === "string" && record[key]) return record[key] as string;
  }
  return undefined;
}

export function unwrapList<T>(payload: unknown, propertyNames: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (typeof payload === "object" && payload !== null) {
    const record = payload as Record<string, unknown>;
    for (const property of [...propertyNames, "items", "data"]) {
      if (Array.isArray(record[property])) return record[property] as T[];
    }
  }
  throw new ApiError("The API returned an unexpected list response.");
}
