import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const HEADERS = { "X-Loop-Client": "web" };
export const DEMO_PASSWORD = "LoopDemo@123";

/** Log in through the API; the session cookie lands in the page's browser context. */
export async function apiLogin(page: Page, email: string, password = DEMO_PASSWORD) {
  await page.context().clearCookies();
  const r = await page.request.post("/api/auth/login", { data: { email, password }, headers: HEADERS });
  expect(r.status(), await r.text()).toBe(200);
}

export async function api<T>(request: APIRequestContext, method: "get" | "post" | "patch" | "put", path: string, data?: unknown): Promise<T> {
  const r = await request[method](`/api${path}`, { data, headers: HEADERS });
  expect(r.ok(), `${method.toUpperCase()} ${path} → ${r.status()} ${await r.text()}`).toBeTruthy();
  return (r.status() === 204 ? undefined : await r.json()) as T;
}

export async function expectNoHorizontalScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `page is ${scroll}px wide on a ${client}px screen`).toBeLessThanOrEqual(client + 1);
}
