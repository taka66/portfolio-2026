import { it, expect } from "vitest";
import { existsSync } from "node:fs";
import { restore } from "./ledger";
import { jukeboxTracks } from "./jukeboxTracks";
it("lists playable local files once and plays supers and jackpot only once", () => {
  const all = jukeboxTracks(restore({ unlocked: 3 }));
  expect(new Set(all.map((t) => t.file)).size).toBe(38);
  for (const track of all) {
    expect(existsSync("public/arcade/" + track.file + ".mp3")).toBe(true);
    if ("image" in track.art)
      expect(existsSync("public/arcade/" + track.art.image + ".webp")).toBe(
        true,
      );
    expect(track.lock).toBeFalsy();
    expect(!!track.short).toBe(
      track.file.endsWith("-super") || track.file === "royal",
    );
  }
});
it.each([0, 1, 2, 3])(
  "follows crew and venue unlocks at stage %i",
  (unlocked) => {
    const files = jukeboxTracks(restore({ unlocked }))
      .filter((t) => !t.lock)
      .map((t) => t.file);
    expect(files).toContain("mune");
    for (const file of [
      "naoto",
      "naoto-super",
      "naoto-melody",
      "mura",
      "mura-super",
      "mura-coast",
      "chi",
      "chi-super",
      "chi-coast",
      "ping",
      "ping-riff",
      "ping-melody",
      "asa",
      "asa-super",
      "kawa",
      "kawa-super",
      "megu",
      "megu-super",
      "ten",
      "ten-super",
      "fuji-band",
      "fuji-hiphop",
      "alley",
      "boss",
      "battle",
    ])
      expect(files.includes(file)).toBe(unlocked >= 1);
    for (const file of ["club", "kai-heat", "kai-thorn", "tomo-velvet", "SIGNAL-alt", "tomo-signal-inst"])
      expect(files.includes(file)).toBe(unlocked >= 2);
    for (const file of ["tai", "tai-super"])
      expect(files.includes(file)).toBe(unlocked >= 3);
  },
);
