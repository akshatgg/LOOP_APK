/**
 * Sign-up / sign-in flow end to end: join from the header, log out, wrong password,
 * forgot → reset password, change password, and the redirects around them.
 */
import { expect, test } from "@playwright/test";

import { api, HEADERS } from "./helpers";

const RUN = Date.now().toString(36).slice(-5);
const USER = { name: "Ira Menon", email: `ira.${RUN}@example.in`, password: "FirstPass2026" };
const RESET_PASSWORD = "SecondPass2027";
const CHANGED_PASSWORD = "ThirdPass2028";

test.describe.serial("Sign up and sign in", () => {
  test("join from the header, land back where you were, then log out", async ({ page }) => {
    await page.goto("/explore");
    await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
    await page.getByRole("link", { name: "Join LOOP" }).click();
    await expect(page).toHaveURL(/\/signup\?next=%2Fexplore/);

    await page.locator("#signup-display-name").fill(USER.name);
    await page.locator("#signup-email").fill(USER.email);
    await page.locator("#signup-password").fill("short");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText(/at least 8 characters/i).first()).toBeVisible();
    // show/hide toggle
    await page.getByRole("button", { name: "Show password" }).first().click();
    await expect(page.locator("#signup-password")).toHaveAttribute("type", "text");
    await page.locator("#signup-password").fill(USER.password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible();

    // signed-in people who open /login are sent on
    await page.goto("/login?next=/account");
    await expect(page).toHaveURL(/\/account$/);

    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: "Log out" }).or(page.getByRole("button", { name: "Log out" })).first().click();
    await expect(page.getByRole("link", { name: "Join LOOP" })).toBeVisible();
    expect((await page.request.get("/api/auth/me")).status()).toBe(401);
  });

  test("duplicate email and wrong password are explained", async ({ page }) => {
    await page.goto("/signup");
    await page.locator("#signup-display-name").fill("Someone Else");
    await page.locator("#signup-email").fill(USER.email);
    await page.locator("#signup-password").fill("Another2026");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /already exists/i })).toBeVisible();

    await page.goto("/login");
    await page.locator("#login-email").fill(USER.email);
    await page.locator("#login-password").fill("WrongPass999");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /don't match/i })).toBeVisible();
  });

  test("forgot password → reset link → new password works, old one doesn't", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password/);
    await page.locator("#forgot-email").fill(USER.email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/we've sent a link/i)).toBeVisible();
    await expect(page.getByText("Email is simulated in this preview")).toBeVisible();

    // on this machine the simulated email's link is shown; follow it
    await page.getByRole("link", { name: "Choose a new password" }).click();
    await expect(page).toHaveURL(/\/reset-password\?token=/);
    const resetUrl = page.url();
    await page.locator("#reset-password").fill(RESET_PASSWORD);
    await page.locator("#reset-confirm").fill("Mismatch2027");
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page.getByText("The two passwords don't match.")).toBeVisible();
    await page.locator("#reset-confirm").fill(RESET_PASSWORD);
    await page.getByRole("button", { name: "Save new password" }).click();
    await expect(page).toHaveURL(/\/account$/);
    expect((await api<{ email: string }>(page.request, "get", "/auth/me")).email).toBe(USER.email);

    // the link is single-use (open it again while signed out)
    await page.request.post("/api/auth/logout", { headers: HEADERS });
    await page.context().clearCookies();
    await page.goto(resetUrl);
    await expect(page.getByText(/expired or was already used/i)).toBeVisible();

    // old password no longer works
    const old = await page.request.post("/api/auth/login", { data: { email: USER.email, password: USER.password }, headers: HEADERS });
    expect(old.status()).toBe(401);
  });

  test("change password from the account page", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/login?next=/account/profile");
    await page.locator("#login-email").fill(USER.email);
    await page.locator("#login-password").fill(RESET_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/account\/profile$/);

    await page.locator("#cp-current").fill(RESET_PASSWORD);
    await page.locator("#cp-new").fill(CHANGED_PASSWORD);
    await page.locator("#cp-confirm").fill(CHANGED_PASSWORD);
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("Password changed").first()).toBeVisible();
    // still signed in on this device
    expect((await page.request.get("/api/auth/me")).status()).toBe(200);
    await page.context().clearCookies();
    const r = await page.request.post("/api/auth/login", { data: { email: USER.email, password: CHANGED_PASSWORD }, headers: HEADERS });
    expect(r.status()).toBe(200);
  });

  test("protected pages send you to sign in and back", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/account/orders");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Forders|\/login\?next=\/account\/orders/);
    await page.locator("#login-email").fill(USER.email);
    await page.locator("#login-password").fill(CHANGED_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/account\/orders$/);
  });
});
