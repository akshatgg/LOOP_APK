import { buildQueryString, type QueryParams } from "./client";

const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8110";

export interface ServerFetchOptions {
  query?: QueryParams;
  headers?: HeadersInit;
}

export async function serverFetch<T>(
  path: string,
  opts: ServerFetchOptions = {},
): Promise<T | null> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_ORIGIN}/api${normalizedPath}${buildQueryString(opts.query)}`;

  const headers = new Headers(opts.headers);
  headers.set("X-Loop-Client", "web");

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers,
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
