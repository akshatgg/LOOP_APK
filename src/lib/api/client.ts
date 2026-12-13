export type QueryParamValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number | boolean | null | undefined>;

export type QueryParams = Record<string, QueryParamValue>;

export class ApiError extends Error {
  status: number;
  detail: string;
  problems: string[];

  constructor(status: number, detail: string, problems: string[] = []) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.problems = problems;
  }
}

export function buildQueryString(query?: QueryParams): string {
  if (!query) return "";
  const params = new URLSearchParams();

  for (const [key, rawValue] of Object.entries(query)) {
    if (rawValue === undefined || rawValue === null || rawValue === "") continue;
    if (Array.isArray(rawValue)) {
      for (const item of rawValue) {
        if (item !== undefined && item !== null && item !== "") {
          params.append(key, String(item));
        }
      }
    } else {
      params.append(key, String(rawValue));
    }
  }

  const str = params.toString();
  return str ? `?${str}` : "";
}

function extractDetail(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const detail = (payload as { detail?: unknown }).detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((entry) => {
        if (typeof entry === "string") return entry;
        if (entry && typeof entry === "object" && "msg" in entry) {
          return String((entry as { msg: unknown }).msg);
        }
        return "";
      })
      .filter(Boolean);
    if (messages.length > 0) return messages.join(". ");
  }
  return fallback;
}

function extractProblems(payload: unknown): string[] {
  if (!payload || typeof payload !== "object") return [];
  const raw = (payload as { problems?: unknown }).problems;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: QueryParams;
  formData?: FormData;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { method = "GET", body, query, formData, headers, signal } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `/api${normalizedPath}${buildQueryString(query)}`;

  const requestHeaders = new Headers(headers);
  requestHeaders.set("X-Loop-Client", "web");

  let requestBody: BodyInit | undefined;
  if (formData) {
    requestBody = formData;
  } else if (body !== undefined) {
    if (!requestHeaders.has("Content-Type")) {
      requestHeaders.set("Content-Type", "application/json");
    }
    requestBody = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      credentials: "include",
      headers: requestHeaders,
      body: requestBody,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      0,
      "Unable to reach LOOP right now. Please check your connection and try again.",
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  } else {
    const text = await response.text().catch(() => "");
    payload = text ? { detail: text } : null;
  }

  if (!response.ok) {
    const fallback =
      response.status === 401
        ? "Please sign in to continue."
        : `Request failed (${response.status}).`;
    throw new ApiError(
      response.status,
      extractDetail(payload, fallback),
      extractProblems(payload),
    );
  }

  return payload as T;
}
