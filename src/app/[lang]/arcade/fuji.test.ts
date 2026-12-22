import { drawFuji, drawFujiDeployment } from "./fujiArt";
import { it, expect } from "vitest";
import { Shift, fujiSource, caps, menu } from "./game";
import {
  ball,
  bath,
  snacks,
  unaju,
  bonfire,
  compile,
  projector,
  taxi,
  jewelry,
  backpack,
  highball,
  fujiMenu,
} from "./fuji";
import { squidThrow } from "./kaiPlayer";
import { heroes } from "@/lib/sales";
import { superRecipe } from "./ultimate";
function setup() {
  const s = new Shift(0, "fuji");
  s.street = true;
  s.time = 1;
  s.spawn = Infinity;
  s.random = () => 0.6;
  s.equipStarter();
  s.add(0);
  const a = Object.assign(s.guests[0], {
    x: s.p.x + 55,
    y: s.p.y,
    hp: 5000,
    max: 5000,
    speed: 0,
  });
  return { s, a, f: s.fuji };
}
it("keeps Fuji's cards and recipe exclusive", () => {
  const { s } = setup();
  expect(menu.length).toBe(caps.length);
  expect(s.available([]).filter((i) => i >= ball)).toHaveLength(
    fujiMenu.length,
  );
  expect(s.recipeBook).toContain(superRecipe(s));
  for (const id of heroes.filter((h) => h !== "fuji"))
    expect(
      new Shift(0, id).available([]).every((i) => i < ball || i >= squidThrow),
    ).toBe(true);
});
it("shoots nearby and lands threes on distant guests after travel", () => {
  const { s, a, f } = setup();
  s.add(0);
  const far = Object.assign(s.guests[1], {
    x: s.p.x + 290,
    y: s.p.y,
    hp: 5000,
    speed: 0,
  });
  s.tick(0.016, 0, 0);
  expect(s.shots.some((b) => b.basic === "basketball")).toBe(true);
  expect(f.arcs[0].end.x).toBe(far.x);
  expect(far.hp).toBe(5000);
  s.time += 0.63;
  f.tick(s, 0.01, fujiSource);
  expect(far.hp).toBeLessThan(5000);
  expect(a.hp).toBe(5000);
});
it("opens the phone, builds three programs and stops browsing when moving", () => {
  const { s, f, a } = setup();
  s.upgrades[compile] = 3;
  for (const [mode, type] of ["seek", "pixel", null].entries()) {
    s.time += 2;
    f.tick(s, 2, fujiSource);
    expect(f.phone).toBe(true);
    expect(f.deployment).toEqual({ mode, start: s.time });
    if (type) expect(s.shots.at(-1)?.fujiItem).toBe(type);
    else expect(a.hp).toBeLessThan(5000);
  }
  s.moving = true;
  f.tick(s, 0.1, fujiSource);
  expect(f.phone).toBe(false);
});
it("cycles drinks and rolls both wine outcomes", () => {
  const { s, f } = setup();
  s.time = 6;
  f.tick(s, 0.01, fujiSource);
  expect(f.tipsyUntil).toBe(12);
  s.time = 16;
  f.tick(s, 0.01, fujiSource);
  expect(f.happyUntil).toBe(22);
  s.time = 26;
  f.tick(s, 0.01, fujiSource);
  expect(f.sleepyUntil).toBe(29);
  s.random = () => 0.1;
  f.toast(s);
  s.spotlight.tick(s);
  expect(s.spotlight.active).toBe(true);
});
it("throws accessories and mugs, swings the bag and ignites the target", () => {
  const { s, f, a } = setup();
  for (const i of [jewelry, highball, backpack, projector]) s.upgrade(i);
  f.tick(s, 0.01, fujiSource);
  expect(s.shots.map((b) => b.fujiItem)).toEqual(["bracelet", "mug"]);
  expect(f.bagUntil).toBeGreaterThan(s.time);
  expect(a.burn?.source).toBe(fujiSource + 6);
  s.time += 1.3;
  f.tick(s, 0.01, fujiSource);
  expect(s.shots.at(-1)?.fujiItem).toBe("ring");
});
it("rides in the initial direction, hits once and exits", () => {
  const { s, a, f } = setup();
  s.upgrade(taxi);
  s.tick(0.02, 1, 0);
  const x = s.p.x;
  expect(s.hurt).toBeGreaterThan(0);
  s.tick(0.02, -1, 0);
  expect(s.p.x).toBeGreaterThan(x);
  const hp = a.hp;
  s.tick(0.02, -1, 0);
  expect(a.hp).toBe(hp);
  s.time += 1;
  expect(f.drive(s, 1, 0)).toBeUndefined();
});
it("bath heals once, freezes the fight and retains the outfit", () => {
  const { s, f } = setup();
  f.shorts = true;
  s.upgrade(bath);
  expect(s.takeHit(80, 0.1, 0)).toBe(true);
  expect(s.hp).toBe(70);
  s.tick(1.7, 1, 0);
  expect(s.time).toBe(1);
  expect(f.hairDown && f.shorts).toBe(true);
  s.takeHit(60, 0.1, 0);
  expect(s.hp).toBe(10);
  expect(f.soaking).toBe(0);
});

it("uses exactly one player image during taxi, bath and both post-bath outfits", () => {
  const { s, f } = setup(),
    body = {} as HTMLImageElement,
    items = {} as HTMLImageElement;
  const calls: unknown[][] = [];
  const c = {
    save() {},
    restore() {},
    translate() {},
    scale() {},
    drawImage(...args: unknown[]) {
      calls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  function pose() {
    calls.length = 0;
    drawFuji(c, s, body, body, items, true);
    expect(calls).toHaveLength(1);
    return calls[0].slice(0, 3);
  }
  expect(pose()).toEqual([body, 0, 0]);
  f.taxiUntil = 2;
  expect(pose()).toEqual([items, 128, 64]);
  s.time = 3;
  f.soaking = 1;
  expect(pose()).toEqual([items, 64, 128]);
  f.soaking = 0;
  f.hairDown = true;
  expect(pose()).toEqual([body, 0, 384]);
  f.shorts = true;
  expect(pose()).toEqual([body, 0, 576]);
});
it("offers three branches and fires ten shots in the super", () => {
  const { s, f } = setup();
  s.level = 4;
  s.xp = s.need;
  s.tick(0.01, 0, 0);
  expect(s.choosingPath).toBe(true);
  expect(s.choices).toEqual(s.paths.map((x) => x.id));
  s.pick(compile);
  expect(f.path?.key).toBe("dev");
  s.upgrades[compile] = s.upgrades[ball] = 2;
  const move = s.spotlight.superMove;
  expect(move.ready(s)).toBe(true);
  move.begin(s);
  for (let i = 0; i < 10; i++) {
    s.time = move.started + 1.01 + 0.5 * i;
    move.tick(s, 0);
  }
  expect(f.arcs).toHaveLength(10);
});
it("holds a three until release and locks the launch point and direction", () => {
  const { s, f } = setup();
  f.lob(s, { x: s.p.x - 130, y: s.p.y }, fujiSource, 1);
  const shot = f.arcs[0];
  s.time = 1.15;
  s.p.x += 12;
  f.tick(s, 0.15, fujiSource);
  expect(shot.start.x).toBe(s.p.x);
  expect(shot.released).toBe(false);
  s.time = 1.21;
  f.tick(s, 0.06, fujiSource);
  expect(shot.released).toBe(true);
  s.p.x += 15;
  s.time = 1.31;
  f.tick(s, 0.1, fujiSource);
  expect(shot.start.x).toBe(s.p.x - 15);
  expect(shot.face).toBe(-1);
});
it("hits exactly once as the bag swings forward", () => {
  const { s, f, a } = setup();
  s.upgrades[backpack] = 1;
  a.x = s.p.x - 40;
  f.tick(s, 0.01, fujiSource);
  expect(f.bagFace).toBe(-1);
  s.time = 1.27;
  f.tick(s, 0.27, fujiSource);
  expect(a.hp).toBe(5000);
  s.time = 1.29;
  f.tick(s, 0.02, fujiSource);
  const hp = a.hp;
  expect(hp).toBeLessThan(5000);
  s.time = 1.5;
  f.tick(s, 0.21, fujiSource);
  expect(a.hp).toBe(hp);
});

it("shows each release once, even at the screen edge and with reduced motion", () => {
  const { s, f } = setup();
  const labels: string[] = [];
  const c = {
    save() {},
    restore() {},
    fillRect() {},
    translate(x: number, y: number) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + 140).toBeLessThanOrEqual(300);
      expect(y).toBeGreaterThan(0);
      expect(y + 49).toBeLessThan(600);
    },
    fillText(label: string) {
      labels.push(label);
    },
  } as unknown as CanvasRenderingContext2D;
  const draw = (reduce: boolean) =>
    drawFujiDeployment(c, s, 290, 12, 300, 600, reduce, false, "sans-serif");
  for (const [mode, title] of ["追尾弾", "拡散弾", "連鎖電撃"].entries()) {
    f.deployment = { mode, start: s.time };
    labels.length = 0;
    draw(false);
    expect(labels.at(-1)).toBe(title);
    labels.length = 0;
    draw(true);
    expect(labels.at(-1)).toBe(title);
    s.time += 0.5;
    draw(false);
    expect(labels).toHaveLength(4);
    s.time += 0.5;
    draw(false);
    expect(labels).toHaveLength(4);
  }
});

it.each([3, 4, 5])(
  "previews and draws the full release cycle at Deploy Lv%d",
  (level) => {
    const { s, f, a } = setup();
    s.upgrades[compile] = level;
    const text: string[] = [];
    const c = {
      save() {},
      restore() {},
      translate() {},
      fillRect() {},
      fillText(label: string) {
        text.push(label);
      },
    } as unknown as CanvasRenderingContext2D;
    function panel(reduce = false) {
      text.length = 0;
      drawFujiDeployment(c, s, 150, 300, 300, 600, reduce, false, "sans-serif");
      return text.join("");
    }
    function advance(dt: number) {
      s.time += dt;
      f.tick(s, dt, fujiSource);
    }
    advance(1.5);
    expect(panel()).toContain("fn seek() {");
    expect(panel()).not.toContain("}");
    expect(panel(true)).toBe("");
    a.x += 500;
    advance(0.4);
    expect(panel()).toBe("");
    a.x -= 500;
    advance(0.45);
    expect(panel()).toContain("track(nearest);}");
    expect(f.deployment).toBeUndefined();
    advance(0.06);
    expect(panel()).toContain("seek()追尾弾");
    for (const [body, result] of [
      ["spread(5);", "fork()拡散弾"],
      ...Array.from({ length: level - 2 }, () => [
        "zapNext(5);",
        "chain()連鎖電撃",
      ]),
      ["track(nearest);", "seek()追尾弾"],
    ]) {
      advance(1.95);
      expect(panel()).toContain(body + "}");
      advance(0.06);
      expect(panel()).toContain(result);
    }
  },
);

it("raids the pantry only below the threshold and waits 30s to restock", () => {
  const { s, f } = setup();
  s.upgrade(snacks);
  f.nextToast = Infinity;
  s.hp = 76;
  f.tick(s, 0, fujiSource);
  expect(s.hp).toBe(76);
  s.hp = 75;
  f.tick(s, 0, fujiSource);
  expect(s.hp).toBe(87);
  s.hp = 70;
  s.time += 29;
  f.tick(s, 0, fujiSource);
  expect(s.hp).toBe(70);
  s.time++;
  f.tick(s, 0, fujiSource);
  expect(s.hp).toBe(82);
});

it("wanders once per gauge, then returns powered up without spending charge", () => {
  const { s, f } = setup();
  s.upgrade(unaju);
  const start = { ...s.p },
    base = s.power;
  s.spotlight.charge = 69;
  f.tick(s, 0, fujiSource);
  expect(f.wandering).toBe(false);
  s.spotlight.charge = 70;
  f.tick(s, 0, fujiSource);
  for (let i = 0; i < 50; i++) s.tick(0.02, 1, 0);
  expect(Math.abs(s.p.x - start.x)).toBeGreaterThan(70);
  expect(s.hurt).toBeGreaterThan(0);
  for (let i = 0; i < 50; i++) s.tick(0.02, 1, 0);
  expect(s.p.x).toBeCloseTo(start.x);
  expect(s.p.y).toBeCloseTo(start.y);
  expect(f.wandering).toBe(false);
  expect(s.spotlight.charge).toBeGreaterThanOrEqual(70);
  expect(s.power).toBeCloseTo(base * 1.3);
  s.time = f.eelUntil;
  expect(s.power).toBeCloseTo(base);
});

it("queues a full gauge super until Fuji returns", () => {
  const { s, f } = setup();
  s.upgrade(unaju);
  s.spotlight.charge = 100;
  s.tick(0.02, 0, 0);
  expect(f.wandering).toBe(true);
  for (let i = 0; i < 105; i++) s.tick(0.02, 0, 0);
  expect(f.wandering).toBe(false);
  expect(s.spotlight.active).toBe(true);
});

it("lights the fire after throwing the logs and leaves it burning in place", () => {
  const { s, a, f } = setup();
  s.upgrade(bonfire);
  f.tick(s, 0, fujiSource);
  expect(a.burn).toBeUndefined();
  s.p.x -= 150;
  s.time += 0.5;
  f.tick(s, 0, fujiSource);
  expect(a.burn?.source).toBe(fujiSource + 10);
  const after = a.hp;
  s.time += 0.5;
  f.tick(s, 0, fujiSource);
  expect(a.hp).toBeLessThan(after);
  s.time += 2.5;
  f.tick(s, 0, fujiSource);
  expect(f.fire).toBeUndefined();
});

it("uses the correct camp sheet row for each outfit, hairstyle and skill", () => {
  const body = {} as HTMLImageElement,
    camp = {} as HTMLImageElement;
  const draws: number[][] = [];
  const c = {
    save() {},
    restore() {},
    translate() {},
    scale() {},
    drawImage(sheet: HTMLImageElement, x: number, y: number) {
      expect(sheet).toBe(camp);
      draws.push([x / 128, y / 128]);
    },
  } as unknown as CanvasRenderingContext2D;
  for (const id of [snacks, unaju, bonfire]) {
    const { s, f } = setup();
    s.upgrade(id);
    s.hp = 60;
    s.spotlight.charge = 75;
    f.tick(s, 0, fujiSource);
    for (let v = 0; v < 4; v++) {
      f.shorts = !!(v & 1);
      f.hairDown = !!(v & 2);
      draws.length = 0;
      drawFuji(c, s, body, body, body, false, camp);
      expect(draws.at(-1)).toEqual([0, 3 * v + id - snacks]);
      if (id === bonfire) expect(draws[0]).toEqual([0, 12]);
    }
  }
});
