import { expect, it, vi } from "vitest";
import { loadSheets } from "./artLoader";

it("retries only failed sheets and preserves duplicate sprite slots", async () => {
  const a = {} as HTMLImageElement;
  const b = {} as HTMLImageElement;
  const decode = vi
    .fn(async (name: string) => (name === "a" ? a : b))
    .mockRejectedValueOnce(new Error("offline"));
  const progress = vi.fn();
  const sheets = await loadSheets(["a", "b", "a"], progress, undefined, decode);
  expect(decode.mock.calls.map(([name]) => name)).toEqual(["a", "b", "a"]);
  expect(sheets[0]).toBe(a);
  expect(sheets[1]).toBe(b);
  expect(sheets[2]).toBe(a);
  expect(progress.mock.calls).toEqual([[50], [100]]);
});

it("reports a persistent failure after one retry", async () => {
  const decode = vi.fn(async () => {
    throw new Error("offline");
  });
  await expect(loadSheets(["a"], undefined, undefined, decode)).rejects.toThrow(
    "offline",
  );
  expect(decode).toHaveBeenCalledTimes(2);
});

it("does not retry or update progress after leaving the loading screen", async () => {
  const controller = new AbortController();
  const progress = vi.fn();
  const decode = vi.fn(async () => {
    controller.abort();
    throw new Error("cancelled");
  });
  await expect(
    loadSheets(["a"], progress, controller.signal, decode),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(decode).toHaveBeenCalledTimes(1);
  expect(progress).not.toHaveBeenCalled();
});
