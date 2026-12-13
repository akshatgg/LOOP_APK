/**
 * The critical LOOP journeys, run in order against the live app with sample data:
 * sign up → list an item → it appears → buyer searches, saves, bags, checks out (simulated payment)
 * → seller fulfils → buyer reports a problem → admin reviews → privacy and mobile checks.
 */
import path from "node:path";

import { expect, test } from "@playwright/test";

import { api, apiLogin, DEMO_PASSWORD, expectNoHorizontalScroll, HEADERS } from "./helpers";

const RUN = Date.now().toString(36).slice(-5);
const SELLER = { name: `Tara Kapoor`, email: `tara.${RUN}@example.in`, password: "Wardrobe2026" };
const TITLE = `Linen camp-collar shirt ${RUN}`;
const FIXTURES = path.join(__dirname, "fixtures");

const state: { productId?: string; sellerId?: string; orderId?: string; orderNumber?: string; disputeId?: string } = {};

test.describe.serial("LOOP critical journeys", () => {
  test("1. a new user can sign up and is logged in", async ({ page }) => {
    await page.goto("/signup");
    await page.locator("#signup-display-name").fill(SELLER.name);
    await page.locator("#signup-email").fill(SELLER.email);
    await page.locator("#signup-password").fill(SELLER.password);
    await page.locator("#signup-city").fill("Pune");
    await page.getByRole("button", { name: /create account|sign up/i }).click();
    await expect(page).not.toHaveURL(/\/signup/);
    const me = await api<{ email: string; id: string }>(page.request, "get", "/auth/me");
    expect(me.email).toBe(SELLER.email);
    state.sellerId = me.id;

    // and can log out and back in through the login form
    await page.request.post("/api/auth/logout", { headers: HEADERS });
    await page.context().clearCookies();
    await page.goto("/login");
    await page.locator("#login-email").fill(SELLER.email);
    await page.locator("#login-password").fill(SELLER.password);
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await expect(page).not.toHaveURL(/\/login/);
    expect((await api<{ email: string }>(page.request, "get", "/auth/me")).email).toBe(SELLER.email);
  });

  test("2. the seller creates a listing with the wizard and publishes it", async ({ page }) => {
    await apiLogin(page, SELLER.email, SELLER.password);
    await page.goto("/sell");
    await page.getByRole("button", { name: /start a new listing/i }).click();
    await expect(page).toHaveURL(/\/sell\/[0-9a-f-]{36}/);
    const productId = page.url().match(/\/sell\/([0-9a-f-]{36})/)![1];
    state.productId = productId;

    // Step 1 in the real UI: upload front + back photos, tick "no label".
    const fileInput = page.locator('input[type="file"]').first();
    for (const kind of ["front", "back"] as const) {
      await page.locator("#upload-kind-select").selectOption(kind);
      await fileInput.setInputFiles(path.join(FIXTURES, `${kind}.jpg`));
      await expect.poll(async () => {
        const d = await api<{ condition: { photos: Record<string, number> } }>(page.request, "get", `/products/${productId}`);
        return d.condition.photos[kind];
      }).toBe(1);
    }
    await page.getByText("There's no brand or size label on this item").click();
    await expect(page.locator("#label-unavailable")).toBeChecked();

    // Steps 2–9 save through the same endpoints the wizard calls.
    await api(page.request, "patch", `/products/${productId}`, {
      label_photo_unavailable: true,
      title: TITLE,
      description: "Breezy linen shirt, worn a few times on holiday. Relaxed fit, true to size.",
      category_slug: "shirts",
      brand_slug: "marks-and-spencer",
      size_label: "M",
      colour: "beige",
      style: "minimal",
      condition_grade: "gently_used",
      price_paise: 74900,
      original_price_paise: 249900,
      hygiene_declared: true,
      pickup_pincode: "411004",
      city: "Pune",
      state: "Maharashtra",
    });
    const issues = ["stains", "holes", "tears", "pilling", "fading", "loose_stitching", "missing_buttons", "alterations", "other_damage"];
    await api(page.request, "put", `/products/${productId}/disclosures`, {
      disclosures: issues.map((issue) => ({ issue, present: false })),
    });
    await api(page.request, "put", `/products/${productId}/measurements`, {
      measurements: { chest: 108, shoulder: 46, length: 73, sleeve: 23 },
    });

    // Step 10 in the real UI: preview, then publish.
    await page.goto(`/sell/${productId}?step=10`);
    await expect(page.getByText("Declared by the seller").first()).toBeVisible();
    await page.getByRole("button", { name: "Publish listing" }).click();
    await expect(page.getByRole("link", { name: /view live listing/i })).toBeVisible();
    const live = await api<{ status: string }>(page.request, "get", `/products/${productId}`);
    expect(live.status).toBe("active");
  });

  test("3. the listing appears in the marketplace", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto(`/explore?q=${encodeURIComponent(RUN)}`);
    await expect(page.getByRole("link", { name: TITLE }).first()).toBeVisible();
    await page.goto(`/items/${state.productId}`);
    await expect(page.getByRole("heading", { name: TITLE })).toBeVisible();
    await expect(page.getByText("Not inspected by LOOP").first()).toBeVisible();
  });

  test("4. a buyer searches and filters", async ({ page }) => {
    await apiLogin(page, "aditya@sample.loop.test");
    await page.goto(`/explore?q=${encodeURIComponent(RUN)}&category=shirts&max_price=1000`);
    await expect(page.getByRole("link", { name: TITLE }).first()).toBeVisible();
    await page.goto(`/explore?q=${encodeURIComponent(RUN)}&category=jeans`);
    await expect(page.getByText(/no items match/i)).toBeVisible();
    // filters + sort through the API as well
    const cheap = await api<{ items: { price_paise: number }[] }>(page.request, "get", "/products?sort=price_asc&max_price=1500");
    const prices = cheap.items.map((i) => i.price_paise);
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(Math.max(...prices)).toBeLessThanOrEqual(150000);
  });

  test("5–6. the buyer saves the item and adds it to the bag", async ({ page }) => {
    await apiLogin(page, "aditya@sample.loop.test");
    await page.goto(`/items/${state.productId}`);
    const save = page.getByRole("button", { name: "Save to wishlist" }).first();
    await save.click();
    await expect(page.getByRole("button", { name: "Remove from wishlist" }).first()).toBeVisible();
    const wishlist = await api<{ id: string }[]>(page.request, "get", "/me/wishlist");
    expect(wishlist.map((w) => w.id)).toContain(state.productId);

    await page.getByRole("button", { name: /add to bag/i }).first().click();
    await expect.poll(async () => {
      const cart = await api<{ groups: { items: { product: { id: string } }[] }[] }>(page.request, "get", "/me/cart");
      return cart.groups.flatMap((g) => g.items.map((i) => i.product.id));
    }).toContain(state.productId);
  });

  test("7–8. the buyer completes a simulated checkout and the order is created", async ({ page }) => {
    await apiLogin(page, "aditya@sample.loop.test");
    await page.goto("/cart");
    await page.getByRole("link", { name: `Check out with ${SELLER.name}` }).click();
    await expect(page).toHaveURL(/\/checkout\?items=/);
    await page.getByRole("button", { name: "Place order" }).click();
    await expect(page).toHaveURL(/\/checkout\/pay\//);
    await expect(page.getByText("Simulated payment").first()).toBeVisible();
    await page.getByRole("button", { name: /simulate successful payment/i }).click();
    await expect(page).toHaveURL(/\/account\/orders\/[0-9a-f-]{36}/);
    await expect(page.getByText(/order placed/i).first()).toBeVisible();
    state.orderId = page.url().match(/orders\/([0-9a-f-]{36})/)![1];

    const orders = await api<{ id: string; status: string; order_number: string }[]>(page.request, "get", "/me/orders");
    const order = orders.find((o) => o.id === state.orderId)!;
    expect(order.status).toBe("placed");
    state.orderNumber = order.order_number;
    const product = await api<{ status: string }>(page.request, "get", `/products/${state.productId}`);
    expect(product.status).toBe("sold");
  });

  test("9. the seller sees the order and moves it to delivered", async ({ page }) => {
    await apiLogin(page, SELLER.email, SELLER.password);
    await page.goto("/seller/orders");
    await expect(page.getByText(state.orderNumber!).first()).toBeVisible();
    await page.goto(`/seller/orders/${state.orderId}`);
    await expect(page.getByText(state.orderNumber!).first()).toBeVisible();
    // the seller sees where it's going, not the buyer's street address
    await expect(page.getByText("Flat 402")).toHaveCount(0);

    await page.getByRole("button", { name: "Confirm order" }).first().click();
    await expect(page.getByRole("button", { name: /packed — ready for pickup/i }).first()).toBeVisible();
    await page.getByRole("button", { name: /packed — ready for pickup/i }).first().click();
    for (let i = 0; i < 3; i++) {
      const simulate = page.getByRole("button", { name: "Simulate courier update" }).first();
      await expect(simulate).toBeEnabled();
      await simulate.click();
      await page.waitForTimeout(800);
    }
    await expect.poll(async () => (await api<{ status: string }>(page.request, "get", `/orders/${state.orderId}`)).status).toBe("delivered");
  });

  test("10. the buyer reports a problem with the order", async ({ page }) => {
    await apiLogin(page, "aditya@sample.loop.test");
    await page.goto(`/disputes/new?order=${state.orderId}`);
    await page.locator('input[name="dispute_reason"][value="not_as_described"]').check({ force: true });
    await page.locator("#dispute-description").fill("The shirt is cotton, not linen as described, and the colour is much darker than the photos.");
    await page.getByRole("button", { name: "Submit report" }).click();
    await expect(page).toHaveURL(/\/disputes\/[0-9a-f-]{36}/);
    state.disputeId = page.url().match(/disputes\/([0-9a-f-]{36})/)![1];
    await expect(page.getByText("Submitted").first()).toBeVisible();
    // while a report is open the order can't be auto-completed
    const order = await api<{ actions: string[] }>(page.request, "get", `/orders/${state.orderId}`);
    expect(order.actions).not.toContain("complete");
  });

  test("11. an admin reviews the dispute", async ({ page }) => {
    await apiLogin(page, "admin@loop.test", "LoopAdmin@123");
    await page.goto("/admin/disputes");
    await expect(page.getByText(state.orderNumber!).first()).toBeVisible();
    await page.goto(`/admin/disputes/${state.disputeId}`);
    await page.getByRole("button", { name: "Mark under review" }).click();
    await expect.poll(async () => (await api<{ status: string }>(page.request, "get", `/disputes/${state.disputeId}`)).status).toBe("under_review");
    const logs = await api<{ action: string; target_id: string }[]>(page.request, "get", "/admin/audit-logs");
    expect(logs.some((l) => l.action === "dispute.under_review" && l.target_id === state.disputeId)).toBeTruthy();
  });

  test("12. users can't see each other's private information", async ({ page }) => {
    await apiLogin(page, "neha@sample.loop.test");
    for (const p of [`/api/orders/${state.orderId}`, `/api/disputes/${state.disputeId}`]) {
      const r = await page.request.get(p, { headers: HEADERS });
      expect(r.status(), p).toBe(404);
    }
    const admin = await page.request.get("/api/admin/stats", { headers: HEADERS });
    expect(admin.status()).toBe(403);
    const profile = await (await page.request.get(`/api/users/${state.sellerId}`)).text();
    expect(profile).not.toContain(SELLER.email);
    const listing = await (await page.request.get(`/api/products/${state.productId}`)).text();
    expect(listing).not.toContain("411004"); // pickup pincode is private
    await page.goto(`/account/orders/${state.orderId}`);
    await expect(page.getByText(state.orderNumber!)).toHaveCount(0);

    // anonymous visitors are sent to log in
    await page.context().clearCookies();
    await page.goto("/account/orders");
    await expect(page).toHaveURL(/\/login/);
  });

  test("13. key pages fit a phone screen", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const r = await page.request.post("/api/auth/login", { data: { email: "aditya@sample.loop.test", password: DEMO_PASSWORD }, headers: HEADERS });
    expect(r.ok()).toBeTruthy();
    for (const url of ["/", "/explore", `/items/${state.productId}`, "/cart", "/inbox", "/account", "/sell", "/how-it-works", "/buyer-protection"]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      await expectNoHorizontalScroll(page);
    }
    await context.close();
  });
});
