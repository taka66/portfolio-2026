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
    await host.getByRole("button", { name: "Invite by QR code" }).click();
    const qr = host.getByRole("dialog", { name: "Invite by QR code" });
    await expect(qr.locator("canvas")).toBeVisible();
    await expect
      .poll(() =>
        qr
          .locator("canvas")
          .evaluate(
            (el) =>
              (el as HTMLCanvasElement)
                .getContext("2d")!
                .getImageData(0, 0, 1, 1).data[3],
          ),
      )
      .toBe(255);
    await host.keyboard.press("Escape");
    await expect(qr).not.toBeVisible();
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
    await host.getByRole("button", { name: /Group portrait/ }).click();
    const photo = host.getByRole("dialog", { name: "Group portrait" });
    await expect(photo.getByRole("img")).not.toContainText(
      /Ren|Mio|Yui|secret-santa#/,
    );
    await photo.getByRole("button", { name: "New pose" }).click();
    const downloading = host.waitForEvent("download");
    await photo.getByRole("button", { name: "Save PNG" }).click();
    expect((await downloading).suggestedFilename()).toBe("secret-santa.png");
    await photo.getByRole("button", { name: "Party photo" }).click();
    await expect(
      photo.getByRole("img", { name: "Christmas party" }),
    ).toHaveAttribute("width", "1500");
    const partyDownload = host.waitForEvent("download");
    await photo.getByRole("button", { name: "Save PNG" }).click();
    expect((await partyDownload).suggestedFilename()).toBe(
      "secret-santa-party.png",
    );
    await photo.getByRole("button", { name: "Close" }).click();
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

test("ornament preview works with reduced motion and no WebGL", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(fn, target, args) {
        return args[0] === "webgl2" ? null : Reflect.apply(fn, target, args);
      },
    });
  });
  await page.goto("/en/secret-santa");
  await page.getByLabel("Your name").fill("Holly");
  await expect(page.getByRole("button", { name: "Sound" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.getByRole("button", { name: "Holly · Santa" }).click();
  await expect(
    page.getByRole("button", { name: "Holly · Santa" }),
  ).toHaveAttribute("data-play", "true");
  await expect(page.locator("canvas:visible")).toHaveCount(1);
  await page.getByRole("button", { name: "Peek inside the presents" }).click();
  await expect(page.getByLabel("Your name")).toHaveValue("Holly");
});

test("workshop is optional and keeps the host draft", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/secret-santa");
  await page.getByLabel("あなたの呼び名").fill("ユキ");
  await page.getByRole("button", { name: /サンタの仕事部屋/ }).click();
  const dialog = page.getByRole("dialog", { name: "サンタの仕事部屋" });
  await dialog.getByRole("button", { name: "暖炉" }).click();
  await expect(dialog.getByRole("button", { name: "暖炉" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await dialog.getByRole("button", { name: "スノードームを振る" }).click();
  await dialog.getByRole("button", { name: "プレゼントを開く" }).click();
  await expect(dialog.getByText(/終電/)).toBeVisible();
  await dialog.getByRole("button", { name: /会話をのぞく/ }).click();
  await expect(dialog.getByText(/2 \/ 7/)).toBeVisible();
  await dialog.getByRole("button", { name: /一時停止/ }).click();
  for (let i = 0; i < 4; i++)
    await dialog.getByRole("button", { name: /つづき/ }).click();
  await dialog.getByRole("button", { name: "ケーキを渡す" }).click();
  await expect(dialog.getByRole("button", { name: /次のお話/ })).toBeVisible();
  await dialog.getByRole("button", { name: /仕事部屋に戻る/ }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("あなたの呼び名")).toHaveValue("ユキ");
});

test("long press reveals real portraits without selecting or scrolling the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto("/en/secret-santa");
  const trigger = page.getByRole("button", { name: /Choose your avatar/ });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const picker = page.getByRole("dialog", { name: "Choose your avatar" });
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(3, 200);
  await page.mouse.wheel(0, 450);
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  const santa = picker.getByRole("button", { name: "Santa", exact: true });
  await santa.hover();
  await page.mouse.down();
  await expect(
    picker.getByRole("heading", { name: "Real portraits" }),
  ).toBeVisible();
  await page.mouse.up();
  await expect(picker).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await picker.getByRole("button", { name: "Office party pigeon" }).click();
  await expect(trigger).toHaveAccessibleName(/Office party pigeon · Real/);
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await trigger.click();
  await picker.getByRole("button", { name: "Illustrations" }).click();
  await picker.getByRole("button", { name: "Santa", exact: true }).click();
  await expect(trigger).toHaveAccessibleName("Choose your avatar · Santa");
});
