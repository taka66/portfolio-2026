import { createHash } from "node:crypto";
import { it, expect } from "vitest";
import { inviteMatrix } from "./qr";
it("matches the independent qrcode-terminal v6-M mask 0 matrix including fragment", () => {
  const invite = "https://takahirofujii.dev/secret-santa#" + "a".repeat(32);
  const matrix = inviteMatrix(invite)!;
  expect(
    createHash("sha256").update(matrix.flat().join("")).digest("hex"),
  ).toBe("0c76df69f6d2fab63b3f6f866123e23cadfa697e1f0b25da014124270d14a6e7");
});
it("never truncates oversized URLs", () => {
  expect(inviteMatrix("a".repeat(106))).toHaveLength(41);
  expect(inviteMatrix("a".repeat(107))).toBeNull();
});
