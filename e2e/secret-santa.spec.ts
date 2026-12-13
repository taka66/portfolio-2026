import { test, expect } from "@playwright/test";
test("Santa renders in Japanese and English", async ({ page }) => {
  await page.goto("/en/secret-santa");
  await expect(
    page.getByRole("button", { name: /Create invitation/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Choose your avatar/ }).click();
  const picker = page.getByRole("dialog");
  await expect(picker.locator("button[aria-pressed]")).toHaveCount(16);
  await picker.getByRole("button", { name: "Office party pigeon" }).click();
  await expect(
    page.getByRole("button", {
      name: /Choose your avatar · Office party pigeon/,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: /日本語/ }).click();
  await expect(
    page.getByRole("button", { name: /招待リンクを作る/ }),
  ).toBeVisible();
});
test("three independent browsers join and open their own letters", async ({
  browser,
  baseURL,
}) => {
  test.skip(!!process.env.CI, "Local in-memory development server only");
  const pages = await Promise.all(
    [1, 2, 3].map(() =>
      browser.newPage({ baseURL, viewport: { width: 390, height: 844 } }),
    ),
  );
  try {
    const [host, ...guests] = pages;
    await host.goto("/en/secret-santa");
    await host.getByLabel("Your name").fill("Mio");
    await host.getByRole("button", { name: /Create invitation/ }).click();
    await expect(host.getByText("1 / 30")).toBeVisible();
    for (const [i, guest] of guests.entries()) {
      await guest.goto(host.url());
      await guest.getByRole("button", { name: /Choose your avatar/ }).click();
      await guest
        .getByRole("button", { name: ["Spa capybara", "Zen tuna sushi"][i] })
        .click();
      await guest.getByLabel("Your name").fill(["Ren", "Yui"][i]);
      await guest.getByRole("button", { name: /Join the exchange/ }).click();
      await expect(guest.getByText(/My recovery key/)).toBeVisible();
    }
    await host.getByRole("button", { name: /Refresh/ }).click();
    host.once("dialog", (dialog) => dialog.accept());
    await host.getByRole("button", { name: /Draw names/ }).click();
    await expect(
      host.getByRole("button", { name: /Open your letter/ }),
    ).toBeVisible();
    const results = [];
    for (const page of pages) {
      await page.reload();
      await page.getByRole("button", { name: /Open your letter/ }).click();
      const name = await page.locator("article h2").innerText();
      results.push(name);
      await page.getByRole("button", { name: "Close", exact: true }).click();
      await expect(page.getByRole("article")).toHaveCount(0);
      await page.getByRole("button", { name: /Open your letter/ }).click();
      await expect(page.locator("article h2")).toHaveText(name);
    }
    expect(results.sort()).toEqual(["Mio", "Ren", "Yui"]);
  } finally {
    await Promise.all(pages.map((page) => page.close()));
  }
});
