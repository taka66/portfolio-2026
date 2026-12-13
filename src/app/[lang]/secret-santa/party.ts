import { avatars, character, type AvatarId } from "@/lib/santa/avatars";
const load = (path: string) => {
  const img = new Image();
  img.src = "/secret-santa/" + path + ".webp";
  return img.decode().then(() => img);
};
export const partyAssets = () => Promise.all([load("feast"), load("guests")]);

// Each seat has a foot point. Back rows are smaller, the nearest table
// corners stay clear for the cake and cocoa. No player information is drawn.
export function partyScene(
  el: HTMLCanvasElement,
  images: HTMLImageElement[],
  cast: AvatarId[],
  take: number,
  date: string,
  duet = false,
) {
  const c = el.getContext("2d");
  if (!c) throw Error("canvas");
  const [room, sheet] = images;
  const n = cast.length;
  let seed = 4901 + take * 53 + n * 271;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const seats = [...cast];
  if (take && !duet)
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [seats[i], seats[j]] = [seats[j], seats[i]];
    }
  c.save();
  c.setTransform(el.width / 1200, 0, 0, el.width / 1200, 0, 0);
  c.drawImage(room, 0, 0, 1200, 1200);
  const rows = n <= 3 ? 1 : n <= 8 ? 2 : n <= 16 ? 3 : 4;
  let offset = 0;
  const cols = Math.ceil(n / rows);
  const back = rows === 2 ? 662 : rows === 3 ? 508 : 468;
  // A walnut cake stand brings the back row up to eye level in big groups.
  if (rows > 2) {
    const y = back - 45;
    c.save();
    c.shadowColor = "#220800";
    c.shadowBlur = 30;
    const wood = c.createLinearGradient(0, y, 0, 675);
    wood.addColorStop(0, "#7b3d20");
    wood.addColorStop(0.32, "#4c1d0e");
    wood.addColorStop(1, "#22100b");
    c.fillStyle = wood;
    c.fillRect(48, y + 65, 1104, 622 - y - 65);
    c.drawImage(room, 66, 705, 1090, 141, 48, y, 1104, 90);
    c.shadowBlur = 0;
    c.fillStyle = "#daa150";
    c.fillRect(48, y + 90, 1104, 3);
    c.fillRect(48, y + 98, 1104, 1);
    c.restore();
  }
  for (let row = 0; row < rows; row++) {
    const depth = rows === 1 ? 1 : row / (rows - 1);
    const m = Math.ceil((n - offset) / (rows - row));
    const spacing = Math.min(n === 2 ? 402 : 380, (1040 - depth * 70) / m);
    const size =
      Math.min(
        n === 2 ? 485 : 425,
        1130 / cols,
        rows === 1 ? 500 : rows === 2 ? 371 : 740 / (rows - 0.28),
      ) *
      (0.9 + 0.1 * depth);
    for (let i = 0; i < m; i++) {
      const avatar = character(seats[offset++]),
        idx = avatars.indexOf(avatar);
      const side = i - (m - 1) / 2;
      const x = 600 + side * spacing + (rand() - 0.5) * size * 0.07;
      const y =
        (rows === 1 ? 833 : back + depth * (937 - back)) +
        size * (0.04 * rand() - (0.06 * Math.abs(side)) / m) +
        ((i + row) % 2 ? -0.035 : 0.035) * size;
      const scale = size * (0.945 + rand() * 0.073);
      const sx = Math.floor(((idx % 4) * sheet.width) / 4) + 2,
        sy = Math.floor((Math.floor(idx / 4) * sheet.height) / 4) + 3;
      const sw = Math.floor(sheet.width / 4) - 4,
        sh = Math.floor(sheet.height / 4) - 6;
      c.save();
      c.translate(x, y);
      c.scale(side > 0 ? -1 : 1, 1);
      const shadow = c.createRadialGradient(0, 0, 0, 0, 0, scale * 0.53);
      shadow.addColorStop(0, "#110601ee");
      shadow.addColorStop(0.55, "#1b0803a0");
      shadow.addColorStop(1, "#1c080000");
      c.save();
      c.scale(1, 0.19);
      c.fillStyle = shadow;
      c.fillRect(-scale * 0.55, -scale * 0.55, scale * 1.1, scale * 1.1);
      c.restore();
      c.rotate((rand() - 0.5) * 0.12);
      if (depth === 1) {
        c.save();
        c.scale(1, -0.27);
        c.globalAlpha = 0.13;
        c.drawImage(sheet, sx, sy, sw, sh, -scale / 2, -scale, scale, scale);
        c.restore();
      }
      c.shadowColor = "#160904b0";
      c.shadowBlur = scale * 0.04;
      c.shadowOffsetY = scale * 0.02;
      c.drawImage(sheet, sx, sy, sw, sh, -scale / 2, -scale, scale, scale);
      c.restore();
    }
  }
  // Specular flecks of foil and out-of-focus candlelight.
  for (let i = 0; i < 78; i++) {
    const x = rand() * 1200,
      y = rand() * 1040;
    if (y > 335 && y < 930 && x > 110 && x < 1090) continue;
    c.save();
    c.translate(x, y);
    c.rotate(rand() * Math.PI);
    c.fillStyle = ["#ffd58c", "#e34624", "#ffe7ab"][i % 3];
    c.globalAlpha = 0.45 + rand() * 0.5;
    c.fillRect(0, 0, 3 + rand() * 5, 7 + rand() * 13);
    c.restore();
  }
  if (!duet) {
    const shade = c.createLinearGradient(0, 915, 0, 1200);
    shade.addColorStop(0, "#10080300");
    shade.addColorStop(1, "#0b0402e8");
    c.fillStyle = shade;
    c.fillRect(0, 915, 1200, 285);
    c.textAlign = "center";
    c.fillStyle = "#fff1cf";
    c.shadowColor = "#160805";
    c.shadowBlur = 12;
    c.font = "italic 82px Georgia,serif";
    c.fillText("Secret Santa", 600, 1073);
    c.font = "26px Georgia,serif";
    c.fillText(
      date ? date.replaceAll("-", "   ✦   ") : "H A P P Y    H O L I D A Y S",
      600,
      1132,
    );
  }
  c.restore();
}
