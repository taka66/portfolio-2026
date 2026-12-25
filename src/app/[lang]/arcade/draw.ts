import { drawLuckyGuest, drawPayout } from "./luckyGuests";
import { drawSales } from "./salesMeter";
import { drawKaraokeEvent } from "./karaokeEvents";
import { drawVenueCutIn, drawIzakayaEvent } from "./izakayaEvents";
import { drawKaraokeParty } from "./karaokeParty";
import {shot, lost, pachinko as drawPachinko, lastCoin, timeRoom} from "./tomoNightArt";
import { drawTomoProp } from "./tomoPixels";
import { drawTomoService } from "./tomoService";
import { fieldZoom, viewLeft, guestSize } from "./field";
import {drawTomo,drawTomoMoves} from "./tomo";
import { drawReels } from "./reels";
import {drawKaiPlayer,kaiSprite} from "./kaiPlayer";
import { Owner } from "./owner";
import { gem, bigGem, magnet, heart } from "./itemArt";
import { drawHouse, checkout } from "./house";
import { calls, drawBossScene } from "./holdout";
import { drawRelay } from "./relay";
import { dimRoom, drawHappening, drawEventHud } from "./happenings";
import { crewNames } from "@/lib/sales";
import { voice } from "./story";
import { drawSuper } from "./ultimate";
import { drawSpotlight, spotlightSource } from "./spotlight";
import { drawArrival, drawToastMug } from "./guestArrival";
import { drawServiceMune } from "./service";
import {
  drawRecovery,
  drawStaff,
  drawLuck,
  drawLuckCue,
  tool,
  type StaffLook,
} from "./staff";
import { drawRio, drawRioPick } from "./rioArt";
import { drawNana, drawVinyl } from "./nanaArt";
import { drawNaoto } from "./naotoArt";
import { drawChi } from "./chiArt";
import { drawBarSkill, drawOrders } from "./barSkillArt";
import { drawMura, drawGlass } from "./muraArt";
import { drawPing } from "./pingArt";
import { drawFuji, drawFujiDeployment, drawFujiShot } from "./fujiArt";
import { drawTen, tenSprite } from "./ten";
import { drawAsa, grooves, suzu } from "./asa";
import { drawHeat, drawBurn, litTip } from "./kitchenArt";
import { toastTitle } from "./reelTitles";
import { drawReconciliation } from "./reconciliation";
import { corn, drawKawa, drawShow } from "./kawa";
import { drawCar, drawExhaust, drawCarBlast } from "./car";
import { chordPose, drawBand, drawCamera } from "./musicVideo";
import { drawMuneSkills, mv, muneArt, type MuneLook } from "./mune";
import { drawDjSkills } from "./djSkills";
import { projectile, flyingCap } from "./projectiles";
import {
  danceFrame,
  drawFloorDj,
} from "./djSet";
import { drawInfusions } from "./infusions";
import { drawFixtures, warnings } from "./fixtures";
import { equipment } from "./ledger";
import { secrets } from "./secrets";
import { aroma, slowMark } from "./barEffects";
import { djTrip, drawDj, drawService } from "./dj";
import { barRoom, drawTables, drawCounterDrinks } from "./tables";
import { drawFloor, tickets } from "./floor";
import { cleanStart } from "@/lib/sales";
import { cleanTier, prices, luckyLifetime } from "@/lib/arcadeBonus";
import { grade, comboWindow, milestones, sssTarget } from "./encore";
import { drawBarCrew } from "./barCrew";
import { arcadeFace } from "./arcadeFonts";
import { drawChest } from "./vault";
import { bartender, drawFeedback } from "./counter";
import { extraSkins } from "./guests";
import { telegraph, drawRegular, regularSize } from "./regulars";
import { guestFrame, roles } from "./guests";
import { jersey } from "./walk";
import { drawPatron, drawDrinkers } from "./izakaya";
import { drawKai, drawKitchen } from "./kai";
import { drawRiver } from "./riverside";
import { street, loadSigns } from "./street";
import { booth, regulars } from "./night";
import { spiceRadius, pour, spice, round } from "./drinks";
import { drawSpecials, drawWine } from "./specials";
import { Shift, W, H, clamp, orbit } from "./game";
import { loadSheets } from "./artLoader";
export async function art(
  withDjPlayer = false,
  staffLook?: StaffLook,
  bossArt: Shift["bossArt"] = "owner",
  kawa = false,
  asa = false,
  muneLook: MuneLook = "ivory",
  ten = false,
  fuji = false,
  tenHoodie = false,
  river = false,
  kaiHero = false,
  tomoHero = false,
  pingHero = false,
  muraHero = false,
  nanaHero = false,
  rioHero = false, rioCap = false, chiHero = false, naotoHero = false,
  progress?: (percent: number) => void, signal?: AbortSignal,
) {
  loadSigns();
  const comic = asa || kawa || !(withDjPlayer || staffLook || ten || fuji || kaiHero || tomoHero || pingHero || muraHero || nanaHero || rioHero || chiHero || naotoHero);
  const [luckyGuests, hoodie, mohawk, maltese, artist, dancer, leopard, longhair, striker, heckler, daisuke, rio, nana, drummer, knitter, linebacker, taiToast, backbar, chord, stove, levitation, fixtures, ...images] = await loadSheets(
    [
      "lucky-guests",
      "hoodie",
      "mohawk",
      "maltese",
      "artist",
      "dancer",
      "leopard",
      "longhair",
      "striker",
      "heckler",
      "daisuke",
      "rio",
      "nana",
      "drummer",
      "knitter",
      "linebacker",
      "dj-floor",
      "backbar",
      "final-chord",
      "chai",
      "mune-levitation",
      "fixtures",
      river ? "riverside" : bossArt === "kai" ? "izakaya" : "room",
      muneArt("mune-walk", muneLook),
      "stride",
      "manager",
      "diva",
      "steps",
      "night-shift",
      "costumes",
      "pat",
      ...(bossArt === "tomo" ? ["karaoke", "tomo-service"] : []),
      ...(withDjPlayer ? ["dj-floor", "dj-cap"] : []),
      ...(naotoHero || chiHero || rioHero || nanaHero || muraHero || pingHero || kaiHero || tomoHero ? [] : fuji
        ? ["fuji-actions", "fuji-items"]
        : ten
          ? ["ten-drag", "ten-summon", "ten-parade", tenHoodie ? "ten-hoodie" : "ten-wardrobe"]
          : asa
            ? ["asa-band", "asa-smash", "asa-kitchen", "kawa"]
            : kawa
              ? ["kawa-toast", "kawa-fans", "kawa-rest"]
              : staffLook
                ? ["megu-fever", "megu-luck"]
                : [
                    "mune-drunken",
                    muneArt("mune-transform", muneLook),
                    "mune-mv",
                    "asa",
                    "kawa",
                    muneArt("mune-car", muneLook),
                  ]),
      bossArt === "owner" ? "owner-boss" : bossArt,
      "team-acts",
      muneArt("mune-service", muneLook),
      naotoHero ? "naoto-scenes" : chiHero ? "chi-scenes" : rioHero ? "rio-scenes" : nanaHero ? "nana-scenes" : muraHero ? "mura-scenes" : pingHero ? "ping-scenes" : tomoHero ? "tomo-scenes" : kaiHero ? "kai-scenes" : fuji
        ? "fuji-scenes"
        : ten
          ? "ten-scenes"
          : asa
            ? "asa-scenes"
            : kawa
              ? "kawa-scenes"
              : "awakening",
      naotoHero ? "naoto" : chiHero ? "chi" : rioHero ? (rioCap ? "rio-cap" : "rio") : nanaHero ? "nana" : muraHero ? "mura" : pingHero ? "ping" : tomoHero ? "tomo" : kaiHero ? "kai" : fuji
        ? "fuji"
        : ten
          ? "ten"
          : asa
            ? "asa"
            : kawa
              ? "kawa"
              : muneArt("mune-skills", muneLook),
      ...(staffLook
        ? ["megu-revive", staffLook.replace("staff-", "megu-"), "staff-tools"]
        : []),

      ...(tomoHero ? ["tomo-night", "tomo-room"] : []),
      "throws",
      ...(chiHero ? ["chi-base", "chi-extra", "mura", "ping-rivalry", "chi-boxer", "chi-stumbler"] : []),
      ...(pingHero ? ["ping-team", "select-asa", "select-kawa", "ping-drums", "asa", "kawa-vocal", muneArt("mune-skills", muneLook), "ping-ending", "ping-home", "ping-pins", "ping-sewing-pins", "ping-rivalry", "kawa", "ping-cat", "mura", "chi"] : []),
      ...(asa || kawa ? ["setlog"] : []),
      ...(kawa ? ["kawa-asa"] : []),
      ...(tomoHero ? ["tomo-relief"] : staffLook ? [staffLook.replace("staff-", "megu-extra-")] : []),
      ...(staffLook ? ["megu-murmur"] : []),
      ...(kaiHero ? ["kai-plays", "kai-golf"] : []),
      ...(bossArt === "kai" ? ["izakaya-events"] : []),
      ...(bossArt === "tomo" ? ["karaoke-party", "karaoke-events", "karaoke-guests"] : []),
      ...(fuji ? ["fuji-camp"] : []),
      ...(muraHero ? ["mura-trip"] : []),
      ...(comic ? ["comedy"] : []),
    ], progress, signal,
  );
  // Keep the established relative indexes for every hero and boss sheet.
  const comedy = comic ? images.pop() : undefined;
  const muraTrip = muraHero ? images.pop() : undefined;
  const fujiCamp = fuji ? images.pop() : undefined;
  const izakayaEvents = bossArt === "kai" ? images.pop() : undefined;
  const karaokeGuests = bossArt === "tomo" ? images.pop() : undefined;
  const karaokeEvents = bossArt === "tomo" ? images.pop() : undefined;
  const party = bossArt === "tomo" ? images.pop() : undefined;
  const kaiGolf = kaiHero ? images.pop() : undefined;
  const kaiPlays = kaiHero ? images.pop() : undefined;
  const murmurArt = staffLook ? images.pop() : undefined;
  const barArt = tomoHero || staffLook ? images.pop() : undefined;
  const kawaAsa = kawa ? images.pop() : undefined;
  const setlog = asa || kawa ? images.pop() : undefined;
  const pingTeam = pingHero ? images.splice(-16) : [];
  const [tomoNight, tomoRoom] = tomoHero ? images.splice(-3, 2) : [];
  const chiTeam = chiHero ? images.splice(-6) : [];
  return { muraTrip, fujiCamp, comedy, kaiGolf, kaiPlays, barArt, murmurArt, staffLook, chiTeam, pingTeam, luckyGuests, setlog, kawaAsa, hoodie, mohawk, maltese, artist, dancer, leopard, longhair, striker, heckler, daisuke, rio, nana, drummer, knitter, linebacker, taiToast, backbar, chord, stove, levitation, fixtures, images, muneLook, tomoNight, tomoRoom, party, izakayaEvents, karaokeEvents, karaokeGuests };
}
export type Stick = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
};
const ink = "#170f29",
  mint = "#43ffe2",
  pink = "#ff397b",
  gold = "#ffbe42";
export function draw(
  c: CanvasRenderingContext2D,
  s: Shift,
  artSet: Awaited<ReturnType<typeof art>>,
  stick: Stick | null,
  reduce: boolean,
  en = false,
  beats = 0,
  watchDj = false,
  viewport: { width: number; height: number } = c.canvas,
  light = false,
  rings = { shots: false, feet: false },
) {
  const { images } = artSet;
  const p = s.p;
  const props = images[images.length - 1];
  const { width: w, height: h } = viewport;
  const zoom = fieldZoom(w,h);
  const vw = w / zoom,
    vh = h / zoom;
  // Let portrait players see the stove as they approach the counter.
  const kitchenView = s.floor.club && !s.finale
    ? Math.min(100, vw * 0.27) * clamp((300 - p.x) / 150, 0, 1)
    : 0;
  const left = viewLeft(p.x - kitchenView, vw),
    headroom = s.street && !s.izakaya
      ? 0
      : Math.min(78, vh * 0.19) * clamp((320 - s.p.y) / 180, 0, 1),
    top = clamp(s.p.y - vh / 2 - headroom, -170, H + 70 - vh);
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const circle = (
    x: number,
    y: number,
    r: number,
    color: string,
    width: number,
  ) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  const text = (t: string, x: number, y: number, col: string, size = 14, maxWidth = 10000) => {
    c.textAlign = "center";
    c.font =
      Math.round(size * (/[ぁ-鿿]/.test(t) ? 1 : 1.28)) + "px " + arcadeFace;
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeText(t, x, y, maxWidth);
    c.fillStyle = col;
    c.fillText(t, x, y, maxWidth);
  };
  c.save();
  c.scale(zoom, zoom);
  const shake = reduce ? 0 : s.shake * 16;
  c.translate(
    -left + shake * Math.sin(s.time * 140),
    -top + shake * Math.cos(s.time * 173),
  );
  rect(left - 10, top - 10, vw + 20, vh + 20, ink);
  c.imageSmoothingEnabled = false;
  c.drawImage(
    s.river || s.izakaya ? images[0] : s.street
      ? street()
      : s.floor.club
        ? images[9]
        : barRoom(images[0], artSet.backbar),
    -150,
    -173,
    W + 300,
    H + 246,
  );
  c.imageSmoothingEnabled = false;
  const bossSheet = images[images.length - (s.isStaff ? 9 : 6)];
  if (s.floor.club && artSet.party)
    drawKaraokeParty(c, artSet.party, s.time, reduce,
      s.spotlight.karaoke.id === 0 && s.time - s.spotlight.karaoke.started < 5);
  if (s.floor.club && !s.isTomo && s.time >= s.spotlight.karaoke.slowUntil) drawTomoService(c, s, images[10], reduce);
  if (s.izakaya && !s.finale)
    drawKitchen(c, s, bossSheet, reduce, en);
  if (s.izakaya) drawDrinkers(c, bossSheet, artSet.hoodie, s.time, reduce, s.isNaoto || !!s.spotlight.izakaya.helper || s.heavyweightFighting || !!s.mura.helper);
  const visitingTai = s.arrival?.partner === "Tai";
  const trip = s.hasTables && !s.isDj && !visitingTai ? djTrip(s.time, reduce) : null;
  if (s.hasTables && top < -40) {
    drawBarCrew(
      c,
      images[6],
      beats,
      !!(s.night.beats || s.fever || s.lastRound),
      reduce,
      !!trip || visitingTai || s.isDj || s.time - s.counter.mistake < 1.9,
      s.time,
      watchDj,
      images[8],
      s.isStaff || s.arrival?.partner === "Megu",
      s.isDj,
    );
    if (s.dualStaff && s.arrival?.partner !== "Mune") {
      const frame = reduce ? 0 : Math.floor(s.time * 4) % 4;
      c.save();
      c.beginPath();
      c.rect(582, -122, 88, 69);
      c.clip();
      c.drawImage(images[images.length - 4], frame * 96, 0, 96, 96, 590, -105, 72, 72);
      c.restore();
    }
    drawCounterDrinks(c, artSet.backbar);
    if ((s.isStaff || s.isDj) && s.arrival?.partner !== "Mune") drawServiceMune(c, images, s.time, s.isDj, reduce);
  }
  const e = s.encore;
  if (s.river) drawRiver(c, s, reduce);
  if (s.hasTables) {
    rect(
      left,
      top,
      vw,
      vh,
      s.overtime?.room.tint ??
        (s.time < 220 ? "#ffae4815" : s.time < 510 ? "#5314932d" : "#ffd69e35"),
    );
    for (let i = 0; i < Math.min(20, s.kills / 40); i++) {
      c.save();
      c.translate(40 + i * 37, -18);
      c.rotate(i % 3 ? 1.4 : -0.24);
      rect(-4, -12, 8, 16, "#305248");
      rect(-2, -17, 4, 6, "#25423d");
      rect(-4, -9, 8, 6, "#f5d79e");
      c.restore();
    }
  }
  dimRoom(c, s);
  if (!s.river) drawFloor(c, s, reduce, en);
  if (s.hasTables) {
    drawTables(c, s.toppled);
    drawHouse(c, s, reduce);
    const house = s.night.house;
    if (house.enabled(s)) {
      if (s.time >= house.tapReady)
        text(en ? "BEER →" : "ビール →", 124, 20, gold, 12);
      if (s.toppled && s.time >= house.drum.ready)
        text(en ? "PUSH" : "押す", house.drum.x, house.drum.y - 21, mint, 13);
    }
    if (s.time >= 180 && !reduce) {
      c.save();
      c.globalAlpha = s.time >= 420 ? 0.13 : 0.06;
      for (let i = 0; i < 3; i++) {
        const x = 175 + i * 240 + 120 * Math.sin(s.time * 1.2 + i);
        c.fillStyle = ["#ff4191", "#31dcff", "#a564ff"][i];
        c.beginPath();
        c.moveTo(760, -86);
        c.lineTo(x - 85, 550);
        c.lineTo(x + 85, 550);
        c.fill();
      }
      c.restore();
    }
    if (s.owned) drawFixtures(c, artSet.fixtures, s.owned, reduce ? 0 : s.time);
    if (!s.isDj && !visitingTai) drawService(c, s.time, reduce);
    if (trip) drawDj(c, images[6], trip);
    drawFeedback(c, s, artSet.chord, reduce);
    const host = s.time >= s.counter.nextDrink && bartender(s, reduce);
    if (host) projectile(c, props, "shot", 25, host.x, -38);
    const drink = s.counter.served;
    if (drink) {
      const f = Math.min(1, (s.time - drink.start) / 0.55);
      projectile(c, props, "shot", 30, drink.x + (p.x - drink.x) * f,
        -42 + (p.y + 21) * f - (reduce ? 0 : 24 * Math.sin(Math.PI * f)));
    }
  }
  if (s.hasTables && s.time >= e.nextHeal && s.hp < s.maxHp) {
    heart(c, 380, 40);
    text("+20 HP", 380, 26, mint);
  }
  if (e.wet) {
    c.fillStyle = "#428eff66";
    c.beginPath();
    c.ellipse(e.wet.x, e.wet.y, 60, 49, 0, 0, 7);
    c.fill();
  }
  if (e.magnet) {
    const { x, y } = e.magnet;
    circle(x, y, 20, mint, 3);
    magnet(c, x, y);
    text("XP", x, y + 31, mint, 12);
  }
  if (s.hasTables && e.shot) {
    const k = (s.time - e.shot.born) / 0.7;
    const x = 380 + (s.p.x - 380) * k,
      y = -56 + (s.p.y + 56) * k - 72 * Math.sin(k * Math.PI);
    projectile(c, props, "shot", 36, x, y);
  }
  const n = s.night,
    ready = s.hasDjBooth && s.time >= n.djReady;
  if (s.hasDjBooth && n.beats) {
    rect(left, top, vw, vh, n.beats % 2 ? "#09bda422" : "#9837ff22");
    for (let i = 0; i < 24; i++)
      rect(
        left + (i * vw) / 24,
        top + vh,
        vw / 26,
        -(9 + Math.sin(i * 3 + s.time * 12) * 7),
        i % 2 ? pink : mint,
      );
  }
  if (s.hasDjBooth) {
    circle(booth.x, booth.y, s.djRadius, ready ? mint : "#39264577", 3);
    circle(booth.x, booth.y, 26, ink, 14);
    circle(booth.x, booth.y, 25, ready ? mint : gold, 1);
    text(
      ready ? "♫ DJ" : "DJ " + Math.ceil(n.djReady - s.time),
      booth.x,
      booth.y + 5,
      ready ? mint : gold,
    );
  }
  drawWine(c, s.specials, reduce);
  const radius = spiceRadius(s.upgrades[spice]);
  if (radius) aroma(c, s.p.x, s.p.y, radius, reduce ? 0 : s.time);
  for (const h of s.hazards) {
    if (h.call) {
      const col = h.call === "cross" ? gold : pink;
      circle(h.x, h.y, h.r, ink, 5);
      circle(h.x, h.y, h.r, col, 2);
      c.fillStyle = h.age > 0.8 ? "#ff174569" : "#72083755";
      c.fill();
      circle(h.x, h.y, h.r * (1 - h.age / 1.1), col, 3);
      text("!", h.x, h.y + 6, "white", 19);
      continue;
    }
    circle(h.x, h.y, h.r, "#a80c41", 2);
    c.fillStyle = "#ff205738";
    c.fill();
    circle(h.x, h.y, (h.r * h.age) / 1.1, "#ff1856", 3);
    text("!", h.x, h.y + 7, "#fff", 22);
  }
  const outside = (x:number,y:number,r:number) => x+r<left || x-r>left+vw || y+r<top || y-r>top+vh;
  for (const g of s.drops) {
    if (outside(g.x,g.y,20)) continue;
    (g.value > 1 ? bigGem : gem)(
      c,
      g.x,
      g.y + (reduce ? 0 : Math.sin(g.x + s.time * 5) * 1.6),
    );
  }
  function person(
    id: number,
    x: number,
    y: number,
    dir: number,
    size: number,
    bob: number,
    flash: boolean,
    step = 0,
  ) {
    if (
      x < left - 60 ||
      x > left + vw + 60 ||
      y < top - 60 ||
      y > top + vh + 60
    )
      return;
    c.save();
    c.translate(x, y);
    c.scale(dir, 1);
    c.fillStyle = "#341c3955";
    c.beginPath();
    c.ellipse(0, size * 0.36, size * 0.32, 5, 0, 0, Math.PI * 2);
    c.fill();
    if (id < 4 && s.mune.stage) {
      if ((s.mune.stage.x - x) * dir < -5) c.scale(-1, 1);
      c.translate(0, -bob);
      if (flash) c.globalAlpha = 0.55;
      const age = s.time - s.mune.stage.start;
      if (s.upgrades[mv] >= 3 && age >= 3.25)
        chordPose(c, artSet.chord, 0, age - 3.25, reduce);
      else drawCamera(c, s, reduce, images[images.length - 10]);
      c.restore();
      return;
    }
    const look = id < 4 ? s.drinks.getLook(s) : 0;
    const solo = id < 4 && s.spotlight.superMove.live(s.time);
    if (id < 4 && (solo || (!look && !e.cut))) {
      const action = solo
        ? reduce
          ? 1
          : Math.floor(s.time * 8) % 4
        : s.mune.pose(s.time, reduce);
      if (action !== undefined) {
        if (flash) c.globalAlpha = 0.48;
        c.drawImage(
          images[images.length - 2],
          (action % 4) * 96,
          Math.floor(action / 4) * 96,
          96,
          96,
          -size / 2,
          -size * 0.64,
          size,
          size,
        );
        c.restore();
        return;
      }
    }
    // Keep the footwork continuous during automatic bottle fire.
    if (id < 4 && s.id === "manager") {
      const stagger = s.mune.drunkenStep(s, artSet.muneLook, reduce);
      if (stagger) {
        if (flash) c.globalAlpha = 0.48;
        c.drawImage(
          images[images.length - 12],
          stagger.frame * 96,
          stagger.row * 96,
          96,
          96,
          -size / 2,
          -size * 0.64,
          size,
          size,
        );
        c.restore();
        return;
      }
    }
    if (id === 3 && (e.cut || look || s.costume) && s.mune.throwFace !== dir) {
      c.scale(-1, 1);
      dir = s.mune.throwFace;
    }
    if (id < 4 && e.cut) {
      // Match the costume’s 64px grid: crown at 2, collar at 21, feet at 62.
      const pose = s.moving ? id : 3;
      const bounds = [0, 145, 300, 469, 640];
      const left = bounds[pose],
        width = bounds[pose + 1] - left;
      const neck = [80, 231, 402, 553][pose] - left;
      const collar = [32, 35, 35, 34][pose];
      const pivot = [0, 5, 5, 0][pose];
      c.translate(0, -size * 0.64 - bob);
      c.scale(size / 64, size / 64);
      // Keep the collar fixed while tapering from the hat to the shoulders.
      const strip = (
        top: number,
        end: number,
        y: number,
        h: number,
        scale: number,
      ) => {
        c.drawImage(
          images[7],
          left,
          top,
          width,
          end - top,
          pivot - neck * scale,
          y,
          width * scale,
          h,
        );
      };
      strip(0, collar - 7, 1, 16, 0.56);
      strip(collar - 7, collar, 17, 4, 0.49);
      strip(collar, 160, 21, 43, 0.41);
      c.restore();
      return;
    }
    if (id < 4 && s.costume && !look) {
      const pose = id;
      const bounds = [0, 141, 293, 458, 640];
      const width = bounds[pose + 1] - bounds[pose];
      c.drawImage(
        images[7],
        bounds[pose],
        160,
        width,
        160,
        (-size * width) / 320,
        -size * 0.64 - bob,
        (size * width) / 160,
        size,
      );
      c.restore();
      return;
    }

    if (flash) c.globalAlpha = 0.48;
    if (id < 4 && s.moving && !reduce)
      c.rotate(0.04 * s.upgrades[round] * Math.sin(s.time * 4.3));
    if (id < 4 && !look) {
      const { frame: pose, face } = s.mune.body(s, reduce);
      if (face !== dir) c.scale(-1, 1);
      if (pose > 4) bob = 0;
      c.drawImage(
        images[1],
        (pose % 4) * 96,
        Math.floor(pose / 4) * 96,
        96,
        96,
        -size / 2,
        -size * 0.64 - bob,
        size,
        size,
      );
      c.restore();
      return;
    }
    if (id < 4) {
      const bounds =
        look === 3 ? [0, 135, 265, 406, 560] : [0, 124, 260, 396, 560];
      const w = bounds[id + 1] - bounds[id],
        dw = (w / 175) * size;
      c.drawImage(
        images[look === 3 ? 4 : 3],
        bounds[id],
        look === 3 ? 0 : look * 175,
        w,
        175,
        -dw / 2,
        -size * 0.64 - bob,
        dw,
        size,
      );
      if (look === 1) jersey(c, id, dir, size, bob, dw);
      c.restore();
      return;
    }
    const { frame, steps, sheet } = guestFrame(id, step);
    if (sheet) {
      const img = artSet[sheet], cell = img.width / 4;
      c.drawImage(
        img,
        (frame % 4) * cell,
        Math.floor(frame / 4) * cell,
        cell,
        cell,
        -size / 2,
        -size * 0.64,
        size,
        size,
      );
      c.restore();
      return;
    }
    c.drawImage(
      images[steps ? 5 : 2],
      (frame % 4) * 48,
      Math.floor(frame / 4) * 48,
      48,
      48,
      -size / 2,
      -size * 0.64 - bob,
      size,
      size,
    );
    c.restore();
  }
  if (!reduce)
    for (const f of e.flights) {
      const t = s.time - f.born;
      c.save();
      c.globalAlpha = Math.max(0, 1 - t / 0.42);
      c.translate(
        f.x + Math.cos(f.angle) * 320 * t,
        f.y + Math.sin(f.angle) * 320 * t - 54 * Math.sin(t * 7.48),
      );
      c.rotate(t * 12);
      c.translate(-f.x, -f.y);
      const sheet = extraSkins.get(f.skin);
      if (sheet) {
        const img = artSet[sheet], cell = img.width / 4;
        c.drawImage(img, 0, 0, cell, cell, f.x - 30, f.y - 38, 60, 60);
      } else if(f.patron!==undefined) drawPatron(c,bossSheet,f.patron,0,f.x,f.y,1,50);
      else person(f.skin, f.x, f.y, 1, 50, 0, false);
      c.restore();
    }
  const superAge = s.spotlight.superMove.age(s.time);
  const groove =
    s.isDj && !reduce && superAge >= 1 && superAge < 6
      ? Math.sin(superAge * Math.PI * 2)
      : 0;
  if (s.isKawa) drawShow(c, s, images[images.length - 8], reduce);
  drawExhaust(c, s, reduce);
  if (s.arrival) {
    drawArrival(c, s.arrival, s, artSet[s.arrival.who],
      visitingTai ? artSet.taiToast : images[6],
      images[images.length - (s.isStaff ? 7 : 4)], reduce, en, text);
  }
  if (s.visit) {
    const v = s.visit;
    const frame = v.frame(reduce);
    c.drawImage(artSet.leopard, (frame % 4) * 96, Math.floor(frame / 4) * 96, 96, 96,
      Math.round(v.x) - 35, v.y - 45, 70, 70);
    const line = v.line(en);
    if (line) text(line, v.x, v.y - 52, gold, 14);
  }
  for (const g of s.guests) {
    if (!g.special && g.kind !== 4 && outside(g.x,g.y,100)) continue;
    if (g.lucky && g.hp > 0) {
      const { tier, until } = g.lucky;
      const color = ["#ffce50", "#ff9e34", "#fff4a1"][tier];
      const name = (en ? ["Big tipper", "High roller", "Oil baron"] : ["羽振りのいい客", "太客", "石油王"])[tier];
      const y = g.y - 54;
      text(name, g.x, y, color, 12);
      rect(g.x - 21, y + 4, 42, 5, ink);
      rect(g.x - 20, y + 5, 40 * clamp((until - s.time) / luckyLifetime, 0, 1), 3, color);
    }
    if (g.vip) text("VIP", g.x, g.y - 44, gold, 13);
    if (g.role !== undefined && !g.special) text("!", g.x, g.y - 35, gold, 18);
    const big = g.kind === 4;
    const size = g.lucky ? 68 : g.special instanceof Owner ? 112 : g.special
      ? regularSize(g, g.special)
      : g === s.finale
          ? 128
          : big
            ? 94
            : g.kind === 2
              ? 68
              : guestSize;
    const step = reduce ? 0 : g.step;
    if (big) circle(g.x, g.y, 31, pink, 2);
    if (g.special && g.role !== undefined) {
      c.beginPath();
      c.ellipse(g.x, g.y + size * 0.29, size * 0.36, 7, 0, 0, Math.PI * 2);
      c.lineWidth = 3;
      c.strokeStyle = gold;
      c.stroke();
    }
    if (g === s.finale && s.holdout?.second) {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 + (reduce ? 0 : s.time * 2);
        rect(
          g.x + Math.round(49 * Math.cos(a)) - 2,
          g.y - 16 + Math.round(48 * Math.sin(a)),
          5,
          8,
          i % 2 ? pink : gold,
        );
      }
    }
    const sway =
      !reduce &&
      s.time < s.kawa.floorUntil &&
      g.dazed > 0 &&
      Math.hypot(g.x - p.x, g.y - p.y) <= s.kawa.floorSize + g.r
        ? Math.sin(s.time * 15 + g.seed) * 1.5
        : groove;
    if (sway && !big) {
      c.save();
      c.translate(g.x, g.y + size * 0.32);
      c.rotate(sway * 0.19);
      c.translate(-g.x, -g.y - size * 0.32);
    }
    const pinned = s.isPing && s.ping.held === g;
    if (pinned && !g.special) {
      c.save();
      c.translate(g.x, g.y + 17);
      c.rotate((s.ping.action?.sourceSide ?? 1) * Math.PI / 2);
      c.translate(-g.x, -g.y);
    }
    if (s.tomo && g === s.finale) drawTomo(c,s,g,bossSheet,reduce);
    else if (s.kai && g === s.finale) drawKai(c,s,g,bossSheet,reduce);
    else if (g.special instanceof Owner) g.special.draw(c,g,bossSheet,reduce);
    else if (g.special) drawRegular(c, g, g.special, artSet[g.special.type], reduce, pinned ? s.ping.action?.sourceSide : 0);
    else if (g.lucky) drawLuckyGuest(c, artSet.luckyGuests, g, g.lucky.tier,
      g.x < (s.tomo?.rival(g)?.x ?? p.x) ? 1 : -1, step, size);
    else if (g.patron!==undefined) {
      const sipping=g.toastAt!==undefined && s.time>=g.toastAt;
      const frame=sipping?(reduce || s.time-g.toastAt!<0.3?2:3):Math.floor(step)%2;
      c.save();
      if(g.flash>0)c.globalAlpha=0.65;
      drawPatron(c,bossSheet,g.patron,frame,g.x,g.y-6,g.x<p.x?1:-1,size);
      c.restore();
    }
    else
      person(
        g.skin,
        g.x,
        g.y,
        g.x < (s.tomo?.rival(g)?.x ?? p.x) ? 1 : -1,
        size,
        (Math.floor(step) & 1) * size * 0.028,
        g.flash > 0,
        step,
      );
    if (pinned && !g.special) c.restore();
    if (sway && !big) c.restore();
    if (
      radius &&
      !e.cut &&
      g.dazed <= 0 &&
      (g.x - p.x) ** 2 + (g.y - p.y) ** 2 < radius * radius
    )
      slowMark(c, Math.round(g.x), Math.round(g.y + size * 0.24));
    if (g.burn) drawBurn(c, g, s.time, reduce);
    if (g.special && g.role !== undefined) {
      const y = g.y - size * 0.64;
      const x = clamp(g.x, left + 65, left + vw - 65);
      if (s.entering(g)) {
        const img = artSet[g.special.type], cell = img.width/4;
        rect(x-65,y-36,26,26,gold);
        rect(x-63,y-34,22,22,ink);
        c.drawImage(img,0,0,cell,cell*0.6,x-64,y-35,24,23);
      }
      text("◆ " + roles[g.role][+en], x, y - 20, gold, 12, 128);
      rect(x - 29, y - 16, 58, 7, ink);
      rect(x - 28, y - 15, 56 * clamp(g.hp / g.max,0,1), 5, s.entering(g) ? mint : gold);
      text("▼", g.x, y - 3 + (reduce ? 0 : 2*Math.sin(s.time*6)), gold, 10);
    } else if (big || g.hp < g.max) {
      const w = big ? 64 : 25;
      rect(g.x - w / 2 - 1, g.lucky ? g.y + size * 0.42 : g.y - size * 0.64 - 12, w + 2, 5, ink);
      rect(
        g.x - w / 2,
        g.lucky ? g.y + size * 0.42 + 1 : g.y - size * 0.64 - 11,
        (w * g.hp) / g.max,
        3,
        big ? gold : pink,
      );
      if (big && g !== s.finale && g !== s.overtime?.boss)
        text(
          g.special && g.role !== undefined ? roles[g.role][+en] : regulars[g.regular ?? -1]?.[+en] ?? "VIP",
          g.x,
          g.y - size * 0.64 - 15,
          gold,
        );
    }
  }
  const traits = s.traits;
  for (const b of traits.buddies) {
    const x = Math.round(b.x),
      y = Math.round(b.y);
    const clink = b.clink > s.time;
    circle(x, y + 13, 16, "#ff75b8", 2);
    person(b.skin, x, y, b.dir, 50, 0, false, reduce ? 0 : b.step);
    c.save();
    c.translate(x, y - 40);
    c.fillStyle = "#ff5594";
    for (const [i, row] of [
      "0110110",
      "1111111",
      "1111111",
      "0111110",
      "0011100",
      "0001000",
    ].entries())
      for (let j = 0; j < 7; j++)
        if (row[j] === "1") c.fillRect(j * 2 - 7, i * 2, 2, 2);
    rect(-11, 14, 22, 3, ink);
    rect(-10, 15, Math.ceil((20 * (b.until - s.time)) / 7), 1, "#ff9fc8");
    c.restore();
    if (s.isAsa) {
      const size = clink ? 30 : 21;
      c.drawImage(
        images[images.length - 8],
        96,
        192,
        96,
        96,
        x + b.dir * 17 - size / 2,
        y - (clink ? 20 : 4) - size / 2,
        size,
        size,
      );
    } else
      projectile(
        c,
        props,
        "shot",
        clink ? 24 : 16,
        x + b.dir * 17,
        y - (clink ? 20 : 4),
      );
  }
  if (s.isDj && traits.pulse) {
    const pulse = traits.pulse,
      age = (s.time - pulse.born) / 0.42;
    if (age < 1) {
      c.save();
      c.globalAlpha = 1 - age;
      const size = reduce ? pulse.radius : pulse.radius * (1 - (1 - age) ** 3);
      circle(pulse.x, pulse.y, size, "#35fff2", 3);
      circle(pulse.x, pulse.y, size * 0.89, "#fb54be", 2);
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        rect(
          pulse.x + Math.round(Math.cos(a) * size) - 2,
          pulse.y + Math.round(Math.sin(a) * size) - 2,
          4,
          4,
          "#ffffff",
        );
      }
      c.restore();
    }
  }
  if (s.time < traits.until) {
    const ready = traits.nextCounter <= s.time;
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + (reduce ? 0 : s.time * 3);
      rect(
        p.x + Math.round(Math.cos(a) * 30) - 2,
        p.y + Math.round(Math.sin(a) * 18) - 2,
        4,
        ready ? 7 : 3,
        ready ? gold : "#d77452",
      );
    }
    if (traits.fistNotice(s.time))
      text(en ? "DRUNKEN FIST!" : "酔拳！", p.x, p.y - 58, gold, 20);
  }
  if (s.mune.stage)
    drawBand(
      c,
      s.mune.stage,
      s.time,
      images[images.length - 9],
      images[images.length - 8],
      reduce,
      s.upgrades[mv] >= 3 ? artSet.chord : undefined,
    );
  if (s.isStaff) drawLuck(c, s, images[images.length - 10], reduce);
  if (s.isAsa) grooves(c, s, reduce);
  else if (!s.isNaoto && !s.isChi && !s.isRio && !s.isNana && !s.isMura && !s.isPing && !s.isTomo && !s.isKai && !s.isFuji && !s.isTen && !s.isDj && !s.isStaff && !s.isKawa)
    drawMuneSkills(c, s, reduce, artSet.stove);
  if (s.isDj) drawDjSkills(c, s.djSkills, props, reduce);
  const pose =
    s.throwing > 0 ? 3 : s.moving ? 1 + Number(Math.sin(s.stride) > 0) : 0;
  const morph = s.mune.transformFrame(s.time, reduce);
  if (!reduce && s.time < s.mune.finaleUntil) {
    const age = 1.15 - (s.mune.finaleUntil - s.time);
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6 + age;
      const r = 26 + age * 48;
      rect(
        p.x + Math.cos(angle) * r,
        p.y - 12 + Math.sin(angle) * r,
        3,
        3,
        i % 2 ? mint : pink,
      );
    }
  }
  if (s.comedy.act && artSet.comedy) {
    s.comedy.draw(c, s, artSet.comedy, reduce, artSet.muneLook === "plum");
  } else if (s.mune.levitation.active(s.time)) {
    s.mune.levitation.draw(c, s, artSet.levitation, artSet.muneLook === "plum", reduce);
  } else if (morph !== undefined) {
    c.save();
    c.globalAlpha = s.hurt && Math.sin(s.time * 38) > 0 ? 0.5 : 1;
    c.translate(p.x, p.y);
    c.scale(s.face, 1);
    c.drawImage(
      images[images.length - 11],
      (morph % 4) * 96,
      Math.floor(morph / 4) * 96,
      96,
      96,
      -37,
      -47,
      74,
      74,
    );
    c.restore();
  } else if (s.mune.car.riding)
    drawCar(c, s, images[images.length - 7], reduce);
  else if (s.kawa.remaining) {
    const f = s.kawa.restFrame;
    c.drawImage(
      images[images.length - 7],
      (f % 2) * 64,
      Math.floor(f / 2) * 64,
      64,
      64,
      p.x - 37,
      p.y - 40,
      74,
      74,
    );
    if (!reduce && f === 2) {
      c.save();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3 + 1 - ((s.kawa.remaining * 1.6) % 1)) % 1;
        c.globalAlpha = 1 - a;
        rect(
          Math.round(p.x + 1 + Math.sin(a * 6) * 2),
          Math.round(p.y - 35 - 9 * a),
          2,
          2,
          "#fffaf1",
        );
      }
      c.restore();
    }
  } else if (s.barSkills.action && artSet.barArt) {
    drawBarSkill(c, s, artSet.barArt, reduce, en, arcadeFace);
  } else if (s.isNaoto) drawNaoto(c, s, artSet.hoodie, images[images.length-2], reduce);
  else if (s.isChi) drawChi(c, s, images[images.length-2], artSet.chiTeam, images[2], reduce);
  else if (s.isRio) drawRio(c, s, images[images.length-2], reduce);
  else if (s.isNana) drawNana(c, s, images[images.length-2], reduce);
  else if (s.isMura) drawMura(c, s, images[images.length-2], artSet.hoodie, reduce, artSet.muraTrip!);
  else if (s.isPing) drawPing(c, s, images[images.length-2], images[images.length-3], artSet.pingTeam, reduce);
  else if (s.isTomo) s.tomoPlayer.draw(c, s, images[images.length-2], artSet.tomoNight!, reduce);
  else if (s.isKai) drawKaiPlayer(c,s,images[images.length-2],reduce,artSet.kaiPlays!,artSet.kaiGolf!);
  else if (s.isFuji)
    drawFuji(
      c,
      s,
      images[images.length - 8],
      images[images.length - 2],
      images[images.length - 7],
      reduce,
      artSet.fujiCamp,
    );
  else if (s.isTen)
    drawTen(
      c,
      s,
      images[images.length - 2],
      images[images.length - 7],
      images[images.length - 8],
      images[images.length - 9],
      images[1],
      images[images.length - 10],
      props,
      reduce,
    );
  else if (s.isAsa && s.time >= s.asa.duetFinale && s.time < s.asa.duetEnd && s.time - s.asa.duetFinale < 0.76) {
    for (const row of [1, 2]) {
      c.save();
      c.translate(p.x - (row === 1 ? 52 : 0), p.y);
      if (row === 2) c.scale(-1, 1);
      chordPose(c, artSet.chord, row, s.time - s.asa.duetFinale, reduce);
      c.restore();
    }
  } else if (s.isAsa)
    drawAsa(
      c,
      s,
      images[images.length - 2],
      images[images.length - 7],
      images[images.length - 8],
      images[images.length - 9],
      images[images.length - 10],
      reduce,
    );
  else if (s.isKawa && artSet.kawaAsa && s.kawa.sleepyDuet.live(s.time))
    s.kawa.sleepyDuet.draw(c, s, artSet.kawaAsa, reduce);
  else if (s.isKawa && s.kawa.reconciliation.pose(s.time) >= 0)
    drawReconciliation(c, s, images[images.length - 9], reduce);
  else if (s.isKawa) drawKawa(c, s, images[images.length - 2], reduce);
  else if (s.isStaff)
    drawStaff(
      c,
      s,
      images[images.length - 10],
      images[images.length - 3],
      images[images.length - 2],
      props,
      reduce,
      en,
      arcadeFace,
      artSet.murmurArt,
      artSet.staffLook,
    );
  else if (s.isDj) {
    const step = reduce ? 1 : Math.floor(s.stride * 0.66) % 4;

    const skillPose = s.djSkills.pose(s.time, reduce);
    const toast = s.arrival?.playerTai && s.arrival.drinking && !s.moving &&
      skillPose == null && !s.cap && s.throwing <= 0 && superAge >= 6 ? s.arrival : null;
    const frame = toast ? (toast.sip ? 11 : 9) :
      superAge < 6
        ? danceFrame(superAge * 2, reduce)
        : s.cap
          ? 8
          : (skillPose ??
            (s.throwing > 0
              ? 7
              : s.moving
                ? step
                : danceFrame(beats > 0 ? beats : s.time * 2.4, reduce)));
    const djIndex = s.bossArt === "tomo" ? 11 : 9;
    drawFloorDj(
      c,
      images[djIndex],
      frame,
      p.x,
      p.y - 2,
      81,
      toast ? toast.side : s.face,
      !!s.hurt && Math.sin(s.time * 38) > 0,
    );
    if (toast) drawToastMug(c, p.x, p.y + 4, toast.sip, toast.side);
    if (s.cap) {
      c.save();
      c.translate(s.cap.x, s.cap.y);
      circle(0, 0, 17, mint, 2);
      flyingCap(c, images[djIndex + 1], s.cap.age, reduce, 40);
      c.restore();
    }
  } else
    person(
      pose,
      p.x,
      p.y,
      s.face,
      74,
      reduce
        ? 0
        : s.moving
          ? Math.abs(Math.sin(s.stride)) * 2
          : Math.sin(s.time * 4),
      !!s.hurt && Math.sin(s.time * 38) > 0,
    );
  if (s.isAsa) drawHeat(c, s, reduce);
  drawCarBlast(c, s, reduce);
  const hpY =
    p.y +
    (s.mune.car.riding || s.isDj || (s.isStaff && s.staff.riding) ? 35 : 28);
  rect(p.x - 19, hpY, 38, 6, ink);
  rect(p.x - 18, hpY + 1, (36 * s.hp) / s.maxHp, 4, s.hp < 30 ? pink : mint);
  if (s.time < traits.until) {
    rect(p.x - 19, hpY + 7, 38, 4, ink);
    rect(p.x - 18, hpY + 8, Math.ceil((traits.until - s.time) * 6), 2, gold);
  } else if (s.isDj || traits.cups) {
    const count = s.isDj ? 4 : 3,
      lit = s.isDj ? traits.groove : traits.cups;
    for (let i = 0; i < count; i++) {
      const x = p.x - count * 5 + i * 10;
      rect(x, hpY + 7, 9, 5, ink);
      rect(x + 1, hpY + 8, 7, 3, i < lit ? (s.isDj ? mint : gold) : "#524566");
    }
  }
  for (let i = 0; i < s.iceCount; i++) {
    const a = orbit(s.time, i, s.iceCount);
    c.save();
    c.translate(p.x + Math.cos(a) * 64, p.y + Math.sin(a) * 64);
    if (!reduce) c.rotate(a);
    projectile(c, props, "ice", 36);
    c.restore();
  }
  if (s.tomo) drawTomoMoves(c,s,reduce);
  c.save();
  if (s.hazards.length || s.guests.some(g => g.special && g.special.action !== "walk"))
    c.globalAlpha *= 0.64;
  drawSpecials(c, s.specials, props);
  drawInfusions(c, s, reduce);
  drawSuper(c, s, props, reduce);
  c.restore();
  if (s.floor.club && artSet.karaokeGuests) drawKaraokeEvent(c, s, artSet.karaokeGuests, props, reduce);
  if (s.izakaya) drawIzakayaEvent(c, s, artSet.hoodie, reduce);
  else drawRelay(c, s, props, reduce);
  drawHappening(c, s, props, reduce, left, top, vw, vh);
  pour(c, s, props);
  for (const b of s.shots) {
    if (outside(b.x,b.y,100)) continue;
    if (b.star) {
      c.save();
      c.translate(b.x, b.y);
      if (!reduce) c.rotate(s.time * 6);
      projectile(c, props, "star", 28);
      c.restore();
      continue;
    }
    c.save();
    c.translate(b.x, b.y);
    for (let i = 1; i < 5; i++)
      rect(
        -b.vx * 0.014 * i - 2,
        -b.vy * 0.014 * i - 2,
        6 - i,
        6 - i,
        b.ember
          ? "#ff9421"
          : b.cascade || b.basic === "smash" || b.basic === "note"
            ? gold
            : b.basic === "record" || b.basic === "suzu"
              ? mint
              : s.fever || b.basic === "mug"
                ? pink
                : "#13ae9b",
      );
    if (b.basic === "voice" || b.basic === "lacrosse") {
      if (b.basic === "voice") {
        c.rotate(Math.atan2(b.vy,b.vx));
        for (let i=0;i<2;i++) {
          rect(i*5-3,-5,3,10,"#ff86ac");
          rect(i*5-5,-7,3,3,"#ffefcf");
          rect(i*5-5,4,3,3,"#ffefcf");
        }
      } else {
        circle(0,0,4,ink,3);
        circle(0,0,2,gold,4);
        rect(-2,-3,3,2,"white");
      }
      c.restore();
      continue;
    }
    if (b.basic === "rioPick") {
      drawRioPick(c);
      c.restore();
      continue;
    }
    if (b.basic === "vinyl") {
      drawVinyl(c);
      c.restore();
      continue;
    }
    if (b.basic === "redWine" || b.basic === "highball") {
      drawGlass(c, b.basic === "redWine");
      c.restore();
      continue;
    }
    if (b.basic === "pellet") {
      c.rotate(Math.atan2(b.vy,b.vx));
      rect(-10,-2,13,4,"#ee7d28");
      rect(-6,-1,10,2,"#fffbc2");
      c.restore();
      continue;
    }
    if (b.basic === "note") {
      rect(-6, 0, 10, 8, ink);
      rect(0, -11, 4, 15, ink);
      rect(3, -11, 7, 6, ink);
      rect(-5, 1, 8, 5, gold);
      rect(1, -10, 2, 14, gold);
      rect(3, -10, 6, 4, gold);
      c.restore();
      continue;
    }
    if (b.tequila) {
      shot(c, artSet.tomoNight!, reduce ? 0 : s.time * 5);
      c.restore();
      continue;
    }
    if (b.basic === "sake") {
      drawTomoProp(c, "sake", 0, 0, 0.8, reduce ? 0 : s.time * 2);
      c.restore();
      continue;
    }
    if (!reduce) c.rotate(s.time * 10);
    if (b.basic === "squid") kaiSprite(c,images[images.length-2],12,0,0,32);
    else if (b.fujiItem || b.basic === "basketball")
      drawFujiShot(c, images[images.length - 7], b.fujiItem);
    else if (b.tenItem === "bowl")
      tenSprite(c, images[images.length - 2], 15, 0, 0, 32);
    else if (b.tenItem === "mini") projectile(c, props, "jager", 24);
    else if (b.tenItem === "stick") {
      rect(-3, -11, 6, 22, ink);
      rect(-2, -10, 4, 16, "#fef7f2");
      rect(-2, 5, 4, 4, "#ff9867");
    } else if (b.basic === "paw") {
      circle(0, 3, 3, pink, 6);
      for (let i = -1; i <= 1; i++)
        circle(i * 6, -5 + Math.abs(i) * 2, 1.5, "#ffc4da", 3);
    } else if (b.basic === "record") {
      circle(0, 0, 5, ink, 9);
      circle(0, 0, 9, mint, 1.5);
      circle(0, 0, 2, pink, 4);
      rect(-1, -1, 2, 2, ink);
      rect(5, -2, 2, 4, "#fff");
    } else if (b.ember) litTip(c, 0, 0);
    else if (b.bubble || (b.source === spotlightSource + 2 && !s.isStaff)) {
      circle(0, 0, 7, "#f8e490", 2);
      rect(-3, -5, 3, 3, "white");
    } else if (b.source === spotlightSource + 1)
      projectile(c, props, "jager", 34);
    else if (
      b.basic === "suzu" ||
      (s.isAsa && !b.cascade && b.source === undefined)
    )
      suzu(c, 0, 0);
    else if (
      b.basic === "corn" ||
      (s.isKawa && !b.cascade && b.source === undefined)
    )
      corn(c, 0, 0);
    else if (b.basic === "mug" || (s.isStaff && !b.cascade))
      tool(c, images[images.length - 2], 0, 34);
    else projectile(c, props, b.cascade ? "cascade" : "bottle");
    c.restore();
  }
  for (const h of s.hazards) {
    const f = h.age / 1.1;
    c.save();
    c.translate(
      h.from.x * (1 - f) + h.x * f,
      h.from.y * (1 - f) + h.y * f - 220 * f * (1 - f),
    );
    if (!reduce) c.rotate(f * 10);
    projectile(c, props, "mic", 40);
    c.restore();
  }
  for (const b of s.vault.drops) drawChest(c, b, s.time, reduce);
  if (s.secret.traces.length) {
    const skill = secrets.find((a) => a.id === s.secret.id);
    if (skill)
      for (const f of s.secret.traces) {
        const t = Math.min(1, (s.time - f.born) / 0.48),
          col = skill.color;
        c.save();
        c.globalAlpha = 1 - t * t;
        if (f.from) {
          c.beginPath();
          c.moveTo(f.from.x, f.from.y - 16);
          c.lineTo(f.x, f.y - 16);
          c.lineWidth = 6;
          c.strokeStyle = col;
          c.stroke();
          c.lineWidth = 2;
          c.strokeStyle = "#fff";
          c.stroke();
        }
        c.translate(Math.round(f.x), Math.round(f.y) - 16);
        const r = f.r * (reduce ? 1 : 1 - (1 - t) ** 3);
        if (skill.id === "tray") {
          circle(0, 0, r, col, 3);
          for (let i = 0; i < 3; i++) {
            const a = (i * 2 * Math.PI) / 3 + (reduce ? 0 : t * 5);
            const x = Math.round(Math.cos(a) * r),
              y = Math.round(Math.sin(a) * r);
            rect(x - 14, y - 4, 28, 9, ink);
            rect(x - 12, y - 3, 24, 6, col);
            rect(x - 9, y - 3, 18, 2, "white");
          }
        } else if (skill.id === "water") {
          for (let i = 0; i < 5; i++) {
            const x = Math.round(Math.sin(i * 2.5) * 30),
              y = -i * 9 - (reduce ? 0 : 22 * t);
            rect(x - 6, y - 2, 12, 4, col);
            rect(x - 2, y - 6, 4, 12, col);
          }
        } else if (skill.id === "retake") {
          circle(0, 0, r, col, 2);
          for (const dx of [-1, 1])
            for (const dy of [-1, 1]) {
              rect(dx * r * 0.72, dy * r * 0.72, -dx * 17, dy * 4, col);
              rect(dx * r * 0.72, dy * r * 0.72, dx * 4, -dy * 17, col);
            }
        } else if (skill.id === "vip") {
          circle(0, 0, r, col, 3);
          for (let i = 0; i < 5; i++)
            rect(i * 6 - 15, -40 - (i % 2 ? 0 : 6), 6, i % 2 ? 8 : 14, col);
          rect(-15, -30, 30, 2, "white");
        } else {
          rect(-7, -16, 14, 4, "white");
          rect(-5, -12, 10, 6, col);
          rect(-1, -6, 2, 8, "white");
          rect(-5, 2, 10, 2, "white");
          for (let i = 0; i < 6; i++)
            rect(
              Math.cos(i * 5) * r,
              -20 - (reduce ? 0 : t * 18) - i * 2,
              3,
              3,
              col,
            );
        }
        c.restore();
      }
  }
  let numbers = light ? 10 : 36;
  for (const f of s.effects) {
    if (outside(f.x,f.y,Math.max(105,f.r*1.5))) continue;
    if (f.total && --numbers < 0) continue;
    const t = f.age / f.life;
    c.globalAlpha = 1 - t * t;
    if (f.accent === "bills" || f.accent === "champagne" || f.accent === "coins") {
      drawPayout(c, f.accent, f.x, f.y, t, reduce);
      text(f.text, clamp(f.x, left + 64, left + vw - 64),
        Math.max(top + 25, f.y - 58 - (reduce ? 0 : t * 26)), f.color, 17, 120);
      continue;
    }
    if (f.accent === "bell") {
      c.save();
      c.translate(f.x, f.y - 60);
      if (!reduce) c.rotate(0.32 * Math.sin(t * 18));
      rect(-3, -13, 6, 5, ink);
      rect(-9, -9, 18, 16, ink);
      rect(-13, 4, 26, 6, ink);
      rect(-7, -7, 14, 14, gold);
      rect(-11, 5, 22, 3, gold);
      rect(-4, -5, 3, 8, "#fffdda");
      rect(-3, 10, 6, 3, gold);
      c.restore();
      circle(f.x, f.y, f.r * t * 0.78, "#fff1a8", 2);
    }
    if (f.accent === "tea" || f.accent === "kick") {
      const tea = f.accent === "tea";
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.save();
        const r = tea ? 36 : f.r * Math.sqrt(t);
        c.translate(
          f.x + r * Math.cos(a),
          f.y + r * Math.sin(a) - (tea ? 65 * t : 0),
        );
        if (tea) {
          rect(-2, -6, 4, 12, "#51cd7e");
          rect(-6, -2, 12, 4, "#51cd7e");
          rect(-1, -4, 2, 8, "#eaffce");
          rect(-4, -1, 8, 2, "#eaffce");
        } else {
          c.rotate(a);
          rect(-22, -3, 26, 6, "#fb5322");
          rect(-11, -2, 18, 4, "#ffef83");
          rect(2, -7, 4, 14, "#ffe697");
          rect(6, -4, 4, 8, "white");
        }
        c.restore();
      }
    }
    if (f.from) {
      const dx = f.x - f.from.x,
        dy = f.y - f.from.y;
      const steps = Math.ceil(Math.hypot(dx, dy) / 5);
      for (let i = 0; i < steps; i++) {
        rect(
          Math.round((f.from.x + (dx * i) / steps) / 4) * 4,
          Math.round((f.from.y + (dy * i) / steps) / 4) * 4,
          5,
          5,
          i % 3 ? f.color : "#fff2ac",
        );
      }
    }
    if (f.r) {
      const radius = f.r * Math.sqrt(t);
      const blocks = light ? 5 : f.r >= 65 ? 24 : 12;
      for (let j = 0; j < blocks; j++) {
        const a = (j * Math.PI * 2) / blocks;
        const size = f.r >= 65 ? 6 : 4;
        rect(
          Math.round((f.x + Math.cos(a) * radius) / 4) * 4,
          Math.round((f.y + Math.sin(a) * radius) / 4) * 4,
          size,
          size,
          f.color,
        );
      }
      for (let j = 0; j < 9; j++) {
        const a = j * 2.4,
          r = f.r * Math.sqrt(t) * (1 + (j % 3) * 0.17);
        rect(
          f.x + Math.cos(a) * r,
          f.y + Math.sin(a) * r,
          4,
          4,
          j % 2 ? f.color : "white",
        );
      }
    }
    if (f.total) {
      const big = f.critical || f.total >= 80;
      const pop = reduce || light ? 0 : Math.max(0, 1 - t * 3);
      if (big && pop > 0) {
        const reach = Math.round(6 + 16 * (1 - pop));
        for (const dir of [-1, 1]) {
          rect(f.x + dir * reach - 3, f.y - 12, 7, 3, gold);
          rect(f.x - 1, f.y - 12 + dir * reach, 3, 7, "#fff6ce");
        }
      }
      const lift = reduce ? 0 : Math.sin(t * 2.1) * 36;
      text(
        f.text,
        f.x,
        f.y - 27 - lift,
        big ? (pop > 0.6 ? "white" : gold) : f.color,
        (big ? 22 : 14) + pop * (big ? 10 : 3),
      );
    } else if (f.text)
      text(f.text, f.x, f.y - 25 - t * 34, f.color,
        f.text.includes("¥") ? 17 : f.life > 0.5 ? 26 : 15);
  }
  c.globalAlpha = 1;
  if (s.isKawa && !s.kawa.remaining) {
    const k = s.kawa, scene = k.reconciliation;
    const pose = scene.pose(s.time);
    if (pose === 0 || pose === 1) {
      const [line, sub] = scene.caption(s.time, en);
      const x = clamp(p.x + scene.side * 34, left + 115, left + vw - 115);
      const y = Math.max(top + 54, p.y - 78);
      rect(x - 112, y - 17, 224, 42, ink + "eb");
      rect(x - 112, y - 17, 3, 42, pink);
      text(line, x, y, "#fff4e8", 13);
      text(sub, x, y + 18, pink, 13);
    } else if (pose < 0 && s.time < scene.boostedUntil) {
      text("ATK +30% " + Math.ceil(scene.boostedUntil - s.time) + "s", p.x, p.y - 51, gold, 10);
    }
    if (k.fans && pose < 0) {
      const color = k.fans === 8 || s.time - k.joinedAt < 0.6 ? gold : mint;
      const x = clamp(p.x, left + 42, left + vw - 42), y = Math.min(p.y + 28, top + vh - 23);
      rect(x - 38, y - 2, 76, 24, ink + "f5");
      text(k.fans === 8 ? "LIVE! 8/8" : (en ? "Fans " : "観客 ") + k.fans + "/8", x, y + 11, color, 12);
      for (let i = 0; i < 8; i++)
        rect(x - 31 + i * 8, y + 15, 6, 3, i < k.fans ? color : "#625779");
    }
  }
  if (s.kawa.remaining) {
    text(
      en ? "SMOKE BREAK" : "大の字で一服",
      clamp(p.x, left + 62, left + vw - 62),
      Math.max(top + 48, p.y - 52),
      gold,
      14,
    );
  }
  if (s.barSkills.flights.length) drawOrders(c, s, reduce);
  // Reassert danger boundaries above large friendly effects, in world coordinates.
  let inDanger = false;
  for (const h of s.hazards) {
    const inside = Math.hypot(h.x - p.x, h.y - p.y) < h.r;
    inDanger ||= inside;
    circle(h.x, h.y, h.r, "#42091e", inside ? 6 : 4);
    circle(h.x, h.y, h.r, inside ? "#ffcf65" : "#ff4764", inside ? 3 : 2);
    if (inside) text("!", h.x, h.y + 6, "#fff5ca", 20);
  }
  for (const guest of s.guests) {
    if (!guest.special || guest.hp <= 0) continue;
    const r = guest.special;
    if (!(r instanceof Owner) && r.action !== "walk") telegraph(c, guest, r, reduce);
    for (const b of r.shots) {
      if (b.hit) continue;
      const radius = r.radius(b);
      if (b.x < left || b.x > left+vw || b.y < top || b.y > top+vh) {
        const dx = p.x-b.x, dy = p.y-b.y;
        const vx = Math.cos(b.angle), vy = Math.sin(b.angle);
        if (dx*vx + dy*vy > 0 && Math.abs(dx*vy - dy*vx) < radius + 36)
          text("!", clamp(b.x,left+14,left+vw-14),clamp(b.y,top+62,top+vh-32),"#ff6378",20);
        continue;
      }
      if (rings.shots) {
        circle(b.x, b.y, radius, "#490e2b", 4);
        circle(b.x, b.y, radius, "#ff5b68", 2);
      }
    }
  }
  const hit = s.lastDamage;
  if (rings.feet) {
    c.save();
    c.translate(p.x, p.y + 20);
    c.scale(1, 0.36);
    circle(0, 0, 21, ink, 6);
    circle(0, 0, 21, inDanger ? gold : s.fever ? pink : mint, 2);
    if (s.hurt > 0) {
      const remaining = Math.min(1, s.hurt / (hit?.immunity || 1));
      c.beginPath();
      c.arc(0, 0, 21, -Math.PI / 2, Math.PI * (2 * remaining - 0.5));
      c.strokeStyle = "#fff8c0";
      c.lineWidth = 4;
      c.stroke();
    }
    c.restore();
  }
  if (hit && s.time-hit.at < 0.58) {
    text("−"+hit.amount+" HP",clamp(p.x,left+42,left+vw-42),Math.max(top+24,p.y-62),"#ff8394",15);
    if (hit.angle !== undefined) {
      c.beginPath();
      c.arc(p.x,p.y,33,hit.angle-0.42,hit.angle+0.42);
      c.strokeStyle=ink;
      c.lineWidth=8;
      c.stroke();
      c.strokeStyle="#ff4764";
      c.lineWidth=5;
      c.stroke();
    }
  }
  // Keep the locator stable even during fever or a hit flash.
  const markerY = Math.max(top + 9, p.y - 49);
  const accent = inDanger ? "#ffcf65" : mint;
  for (let row = 0; row < 4; row++) {
    const half = 8 - row * 2;
    rect(p.x - half - 2, markerY + row * 2 - 2, half * 2 + 4, 6, ink);
  }
  for (let row = 0; row < 4; row++) {
    const half = 8 - row * 2;
    rect(p.x - half, markerY + row * 2, half * 2, 2, accent);
  }
  c.restore();
  c.save();
  c.scale(zoom, zoom);
  // Keep the nearest named threat visible even on narrow portrait screens.
  let nearest = Infinity;
  let edge: {x:number; y:number; name:string} | undefined;
  for (const g of s.guests) {
    if (!g.special || g.role === undefined || g.hp <= 0) continue;
    const x = g.x-left, y = g.y-top;
    if (x >= 0 && x <= vw && y >= 0 && y <= vh) continue;
    const distance = Math.hypot(g.x-p.x,g.y-p.y);
    if (distance >= nearest) continue;
    nearest = distance;
    const arrow = x < 0 ? "◀" : x > vw ? "▶" : y < 0 ? "▲" : "▼";
    edge = { x:clamp(x,52,vw-52), y:clamp(y,74,vh-54), name:arrow+" "+roles[g.role][+en] };
  }
  if (edge) text(edge.name,edge.x,edge.y,gold,12,100);
  if (s.owned & equipment.camera) {
    warnings(s.guests, left, top, vw, vh).forEach((g, i) => {
      if (!g) return;
      const x =
        i === 0 ? 16 : i === 1 ? vw - 16 : clamp(g.x - left, 36, vw - 36);
      const y =
        i === 2 ? 60 : i === 3 ? vh - 40 : clamp(g.y - top, 78, vh - 60);
      c.save();
      c.translate(x, y);
      c.rotate([Math.PI, 0, -Math.PI / 2, Math.PI / 2][i]);
      const col = g.kind === 4 ? pink : gold;
      for (let j = -3; j <= 3; j++) {
        const a = 6 - Math.abs(j) * 3;
        rect(a - 6, j * 3 - 1, 10, 5, ink);
        rect(a - 4, j * 3, 6, 3, col);
      }
      c.restore();
    });
  }
  const floor = s.floor;
  if (floor.vibes) {
    rect(8, vh - 34, 102, 28, ink);
    text("VIBES " + Math.floor(floor.percent) + "%", 59, vh - 18, mint, 13);
    rect(12, vh - 13, 94, 4, "#493655");
    rect(12, vh - 13, 0.94 * floor.percent, 4, floor.fullUntil ? gold : mint);
  }
  if (floor.receiptUntil > s.time) {
    const item = tickets[floor.receipt];
    rect(vw / 2 - 108, 47, 216, 49, ink);
    text("✓ " + item.name[+en], vw / 2, 66, gold, 15);
    text(item.perk[+en], vw / 2, 87, mint, 14);
  }
  const minutes = (1200 + Math.floor(s.time * 0.9)) % 1440;
  text(
    String(Math.floor(minutes / 60)).padStart(2, "0") +
      ":" +
      String(minutes % 60).padStart(2, "0"),
    vw - 48,
    vh - 18,
    gold,
    15,
  );
  if (!reduce && e.flash > s.time) rect(0, 0, vw, vh, "#ffffff55");
  if (e.cut) {
    rect(0, 0, vw, 32, ink);
    rect(0, vh - 32, vw, 32, ink);
    text("● REC   /   CUT!   " + e.cut.toFixed(1), vw / 2, vh - 9, pink, 18);
    for (const x of [23, vw - 23])
      for (const y of [56, vh - 56]) {
        rect(x, y, x < vw / 2 ? 26 : -26, 3, "white");
        rect(x, y, 3, y < vh / 2 ? 26 : -26, "white");
      }
  }
  const scoring = !s.daily && !s.endless;
  const comboY = Math.max(scoring ? 136 : 0, vh * 0.27);
  if (scoring && !e.finish && !s.intro && !e.cut) {
    const crowded = vw < 620 && (n.until > s.time || (s.finale?.hp ?? 0) > 0);
    drawSales(c, s, crowded ? 47 : 9, reduce, arcadeFace);
  }
  const paid = scoring && s.cleanChain >= cleanStart;
  if (scoring && !e.finish && !s.intro && s.time - floor.lastClose < 1.1) {
    const y = comboY + 86;
    rect(9, y - 16, 92, 40, ink);
    rect(9, y - 16, 3, 40, gold);
    text((en ? "GRAZE " : "紙一重 ") + "×" + floor.lastTier, 55, y, gold, 12, 82);
    text("+" + floor.lastAward, 55, y + 18, mint, 16, 82);
  }
  if (s.chain > 1 && !e.finish && !s.intro) {
    const glow = s.time < e.rankUntil;
    const next = milestones.find((n) => n > s.chain);
    const color = s.chain >= 40 ? gold : mint;
    const y = comboY;
    const x = 55;
    const bump = glow && !reduce ? Math.ceil((e.rankUntil - s.time) * 8) : 0;
    const height = next ? 65 : paid ? 100 : 84;
    rect(9, y - 37, 92, height, "#100d23df");
    rect(9, y - 37, 3, height, color);
    if (!next) {
      const age = s.time - s.cleanBurstAt;
      const pulse = reduce ? 0 : Math.max(0, 1 - age / 0.18);
      text("NO HIT", x, y + 40, "white", 11);
      if (paid) {
        const tier = cleanTier(s.cleanChain);
        text("+" + prices.clean[tier] + "/KO", x, y + 57, mint, 13 + pulse * 2, 82);
        if (age < 0.55) {
          c.save();
          if (!reduce) c.globalAlpha = Math.min(1, (0.55 - age) * 5);
          text(
            "+" + s.cleanBurst,
            x + 88,
            y + 56 - (reduce ? 0 : age * 34),
            gold,
            16,
          );
          c.restore();
        }
      }
    }
    if (glow) rect(12, y - 37, 89, 3, color);
    text(grade(s.chain, s.cleanChain), x, y - 8, color, 22 + bump);
    text(
      next
        ? s.chain + " / " + next
        : s.cleanChain >= sssTarget
          ? s.cleanChain + " HIT"
          : s.cleanChain + " / " + sssTarget,
      x,
      y + 11,
      "white",
      12,
    );
    rect(17, y + 17, 76, 5, "#604562");
    rect(
      17,
      y + 17,
      Math.ceil(76 * clamp(s.comboTime / comboWindow, 0, 1)),
      5,
      s.comboTime < 0.6 ? pink : color,
    );
  }
  if (e.evolution && s.time < e.until && !e.finish && !s.intro) {
    const y = vh * 0.74,
      half = Math.min(vw * 0.46, 178);
    const k = reduce
      ? 1
      : Math.min(1, (1.55 - e.until + s.time) * 9, (e.until - s.time) * 7);
    c.save();
    c.globalAlpha = clamp(k, 0, 1);
    rect(vw / 2 - half, y - 30, half * 2, 57, "#140d25ee");
    for (const sign of [-1, 1]) {
      rect(vw / 2 + sign * 55, y - 17, sign * (half - 64), 2, gold);
      for (let j = 0; j < 3; j++)
        rect(
          vw / 2 + sign * (half - 9 + j * 4),
          y + 13 - j * 7,
          sign * 5,
          6,
          mint,
        );
    }
    if (e.advanced) {
      const progress = reduce ? 1 : Math.min(1, (1.55 - e.until + s.time) * 2);
      for (const side of [-1, 1]) {
        rect(vw / 2, y - 30, side * half * progress, 3, gold);
        rect(vw / 2, y + 25, side * half * progress, 3, mint);
        for (let j = 0; j < 5; j++) {
          const x = vw / 2 + side * (half - 22 - j * 12),
            h =
              y -
              32 -
              (reduce ? 5 : Math.sin(progress * Math.PI) * ((j % 3) + 1) * 8);
          rect(x - 1, h - 3, 2, 7, gold);
          rect(x - 3, h - 1, 7, 2, gold);
        }
      }
    }
    text(
      e.advanced ? (en ? "EVOLUTION" : "進化完成") : "MIX  READY",
      vw / 2,
      y - 12,
      mint,
      11,
    );
    text(
      e.evolution[+en],
      vw / 2,
      y + 15,
      gold,
      Math.min(20, (half * 1.55) / e.evolution[+en].length),
    );
    c.restore();
  }
  if (e.cheersUntil > s.time && !s.intro && !e.finish) {
    const remaining = e.cheersUntil - s.time;
    const y = vh * 0.22,
      mid = vw / 2;
    const span = Math.min(135, vw * 0.37);
    c.save();
    c.globalAlpha = reduce ? 1 : Math.min(1, remaining * 4);
    for (let i = -3; i <= 3; i++) {
      rect(
        mid - span + i * 4,
        y + i * 8 - 4,
        span * 2,
        8,
        Math.abs(i) === 3 ? gold : ink,
      );
    }
    for (const sign of [-1, 1]) {
      const x = mid + sign * (span - 24);
      for (let j = 0; j < 7; j++) {
        const k = reduce ? 0.6 : ((1.35 - remaining) * 1.6 + j * 0.13) % 1;
        rect(
          x + sign * k * 42,
          y + (j - 3) * k * 20,
          5,
          5,
          j % 2 ? mint : gold,
        );
      }
    }
    text(grade(s.chain, s.cleanChain), mid, y + 1, gold, 27);
    text(en ? "CHEERS!" : "乾杯リレー", mid, y + 17, mint, 13);
    c.restore();
  }
  if (s.finale && (s.intro || e.finish)) {
    drawBossScene(
      c,
      bossSheet,
      s.bossArt,
      s.bossScene,
      e.finish || s.intro,
      vw,
      vh,
      en,
      reduce,
      text,
    );
    c.restore();
    return;
  }
  if (e.finish) {
    const impact = reduce ? 0 : Math.max(0,e.finish-0.85);
    text("K.O.!", vw / 2, vh * 0.55, gold, 64 + 48*impact);
  }
  const boss = s.overtime?.boss ?? s.finale;
  if (s.overtime && (!boss || boss.hp <= 0) && n.until <= s.time) {
    text(
      "+" + s.overtime.lap + "  " + s.overtime.room.title[+en],
      vw / 2,
      24,
      mint,
      15,
    );
  }
  if (boss && boss.hp > 0) {
    const title = s.overtime
      ? "+" + s.overtime.lap + "  " + s.overtime.title[+en]
      : s.headliner[+en] + (s.tomo && s.tomo.boost>s.time ? " ↑40%" : "");
    const width = Math.min(340, vw * 0.66);
    rect((vw - width) / 2 - 3, 28, width + 6, 12, ink);
    rect(
      (vw - width) / 2,
      31,
      (width * boss.hp) / boss.max,
      6,
      boss.hp > boss.max / 2 ? gold : pink,
    );
    text(
      s.holdout?.second && boss === s.finale
        ? en
          ? "Owner / ELECTRIC"
          : "オーナー・エレキ全開"
        : title,
      vw / 2,
      24,
      "white",
      17,
    );
    if (s.holdout && boss === s.finale) {
      const call = s.hazards.find((h) => h.call)?.call;
      if (call) {
        const width = Math.min(vw - 16, 286);
        rect((vw - width) / 2, 43, width, 25, ink);
        text(
          calls[call][+en],
          vw / 2,
          61,
          call === "cross" ? gold : "#ff92ce",
          Math.min(15, width / 18),
        );
      }
    }
  } else if (n.until > s.time) text(n.banner[+en], vw / 2, 32, gold, 21);
  if (s.tomo && boss && boss.hp>0 && s.time-s.tomo.start < (s.tomo.move==="bike"?s.tomo.duration:s.tomo.move==="climb"||s.tomo.move==="farewell"?2:1.65)) {
    const label=s.tomo.cue[+en];
    const w=Math.min(vw-16,292);
    rect((vw-w)/2,42,w,24,ink+"e6");
    text(label,vw/2,59,s.tomo.result?gold:"#ffaccb",Math.min(14,w/(en?22:15)));
  }
  drawEventHud(c, s, vw, en, arcadeFace);
  const line = !s.night.house.target && s.canTalk && s.banter.line;
  if (line) {
    const [speaker, ja, english] = line;
    const color = voice[speaker];
    const width = Math.min(vw - 20, 354),
      x = (vw - width) / 2;
    const y = 6;
    c.save();
    rect(x, y, width, 32, ink + "ed");
    rect(x, y, 3, 32, color);
    c.fillStyle = color;
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.font = "bold 16px " + arcadeFace;
    c.fillText(crewNames[speaker], x + 10, y + 16, 48);
    c.fillStyle = "#fff6de";
    c.font = (en ? "17" : "14") + "px " + arcadeFace;
    c.fillText(en ? english : ja, x + 65, y + 16, width - 74);
    c.restore();
  }
  const score = s.burstScore;
  if (
    score.until > s.time &&
    (score.count >= 100 ||
      (!e.cut && e.cheersUntil <= s.time && !e.evolution)) &&
    !e.finish
  ) {
    const n = score.count;
    const label =
      n >= 100
        ? en
          ? "CHECK OUT!"
          : "全員お会計！"
        : n >= 50
          ? "CRAZY!"
          : n >= 25
            ? "EXCELLENT!"
            : n >= 10
              ? "GOOD!"
              : "";
    const color =
      n >= 100 ? "#ffe680" : n >= 50 ? "#56ffed" : n >= 25 ? "#ff78ac" : gold;
    const y = Math.max(76, vh * 0.22) + (floor.receiptUntil > s.time ? 48 : 0);
    c.save();
    c.globalAlpha = Math.min(1, (score.until - s.time) * 5);
    if (n >= 100) {
      const w = Math.min(320, vw - 24, vh * 0.65);
      c.drawImage(
        images[images.length - (s.isStaff ? 8 : 5)],
        0,
        482,
        640,
        156,
        (vw - w) / 2,
        y - 27,
        w,
        w * 0.244,
      );
      checkout(c, vw, y + w * 0.244, 1.3 - (score.until - s.time), reduce);
      c.translate(0, w * 0.244);
    }
    const bump = reduce ? 0 : Math.max(0, score.until - s.time - 1.05) * 16;
    const size = Math.min(vw / 11, n >= 50 ? 31 : 25);
    text(label || n + " K.O.!", vw / 2, y, color, label ? size + bump : 21);
    text(
      (label ? n + " KO  " : "") + score.amount + " DMG",
      vw / 2,
      y + 21,
      "#fff6d8",
      15,
    );
    c.restore();
  }
  if (
    ready &&
    (booth.x > left + vw - 45 || booth.x < left + 45 || booth.y < top + 25)
  ) {
    text(
      "DJ " +
        (booth.x > left + vw - 45 ? "↗" : booth.x < left + 45 ? "↖" : "↑"),
      clamp(booth.x - left, 35, vw - 35),
      clamp(booth.y - top, 22, vh - 20),
      mint,
      16,
    );
  }
  const eventSheet = s.floor.club ? artSet.karaokeEvents : s.izakaya ? artSet.izakayaEvents : undefined;
  if (eventSheet)
    drawVenueCutIn(c, s, eventSheet, vw, vh, en, reduce, text);
  drawSpotlight(
    c,
    s,
    images[images.length - (s.isStaff ? 6 : 3)],
    images[images.length - (s.isStaff ? 8 : 5)],
    vw,
    vh,
    en,
    reduce,
    text,
    s.isTen ? images[images.length - 7] : undefined,
  );
  if (s.ten.sleeping > 0) {
    rect(0, 0, vw, vh, "#ffebf2c0");
    c.drawImage(
      images[images.length - 3],
      0,
      408,
      612,
      204,
      0,
      vh / 2 - vw / 6,
      vw,
      vw / 3,
    );
    text(
      en ? "Just a dream…  +50% HP" : "白い天井……夢か。 HP＋50%",
      vw / 2,
      vh / 2 + vw / 6 + 18,
      "#411746",
      16,
    );
  }
  if (s.mune.stage || s.time < s.asa.duetEnd) {
    const filming = !!s.mune.stage;
    const y = (boss && boss.hp > 0) || s.floor.receiptUntil > s.time ? 115 : 58;
    const width = Math.min(vw - 16, 286);
    rect((vw - width) / 2, y - 17, width, 24, "#100d23ef");
    text(filming ? (en ? "REC  Mune films Kawa × Asa" : "REC  Mune撮影中  Kawa × Asa")
      : (en ? "LIVE  Kawa × Asa" : "深夜の共作  Kawa × Asa"),
      vw / 2, y, filming ? "#ff92ae" : mint, Math.min(14, width / 20));
  }
  // Place the toast after combat effects, combo banners and cut-ins.
  if (s.isKawa && !s.kawa.remaining && s.kawa.reconciliation.pose(s.time) >= 2) {
    const scene = s.kawa.reconciliation;
    const width = Math.min(228, vw - 12);
    const x = Math.round(clamp(p.x - left + scene.side * 34, width / 2 + 6, vw - width / 2 - 6));
    const py = p.y - top;
    const reserved = (boss && boss.hp > 0) || floor.receiptUntil > s.time ? 92 : 48;
    const above = py - 97;
    const below = py + 74;
    const useBelow = above - 32 < reserved ||
      (score.until > s.time && below + 56 < vh);
    const y = Math.round(clamp(useBelow ? below : above, reserved + 34, vh - 56));
    c.save();
    c.translate(x, y);
    const scale = width / 228;
    c.scale(scale, scale);
    rect(-114, -32, 228, 80, "#110c26f7");
    rect(-108, -32, 216, 2, gold);
    rect(-108, 46, 216, 2, pink);
    toastTitle(rect, 0, 0, s.time - scene.started - 5, reduce, en);
    text(scene.caption(s.time, en)[1], 0, 38, mint, 14);
    c.restore();
  }
  if (s.isFuji)
    drawFujiDeployment(c, s, p.x - left, p.y - top, vw, vh, reduce, en, arcadeFace);
  const boost = s.tomoPlayer.intoxicatedUntil - s.time;
  if (boost > 0)
    text("ATK ×1.8  " + Math.ceil(boost) + "s", 65, vh - 45, gold, 10);
  const loss = s.time-s.tomoPlayer.lostAt-1.2;
  if(s.isTomo && loss>=0 && loss<2.2){
    lost(c,artSet.tomoNight!,p.x-left,p.y-top,loss,reduce);
    text(en?"My wallet! My keys!":"財布も鍵もない！",Math.max(64,Math.min(vw-64,p.x-left)),Math.max(54,p.y-top-70),gold,12);
  }
  if (s.tomoDuel) {
    const tomo = s.tomoDuel.tomo.view(s.time);
    const megu = s.tomoDuel.megu.view(s.time);
    const retry = s.tomoDuel.lastSpin(s.time);
    if (retry) {
      const blocked = !!(boss && boss.hp > 0) || s.floor.receiptUntil > s.time;
      const y = blocked ? 74 : 43;
      const x = Math.round(vw / 2);
      rect(x - 65, y - 18, 130, 18, ink + "f5");
      text(en ? "Last ¥500" : "ラスト500円", x, y - 5, gold, 13);
      drawReels(c, s.tomoDuel.tomo, s.time, vw, vh, blocked, reduce, en, text);
      if (vw >= 280) {
        lastCoin(c, x + 101, y + 31, retry.age, reduce);
        drawPachinko(c, artSet.tomoNight!, x - 101, y + 63,
          reduce ? 0 : retry.age, retry.done ? 7 : -1);
      }
    } else if (tomo && megu) {
      const digits = (roll: typeof tomo) => roll.digits.map((n, i) =>
        roll.rolling[i] ? (reduce ? "?" : Math.floor(roll.age * 24 + i) % 10) : n).join("");
      const y = boss && boss.hp > 0 ? 96 : 60;
      const x = vw / 2;
      rect(x - 130, y - 30, 260, 67, ink + "f5");
      drawPachinko(c,artSet.tomoNight!,x-96,y+34,reduce?0:tomo.age,tomo.done?tomo.digits[1]:-1);
      text("Tomo  " + digits(tomo), x - 17, y, tomo.wins && tomo.done ? gold : mint, 13);
      text("Megu  " + digits(megu), x + 79, y, megu.wins && megu.done ? gold : pink, 13);
      const label = tomo.wins ? "Tomo WIN!  ATK +30%" : "Megu WIN!";
      text(tomo.done ? label : en ? "Pachinko duel" : "パチンコ勝負！", x+31, y + 21, gold, 13);
    }
  }
  if (s.isStaff && !s.staff.remaining && s.spotlight.cutUntil <= s.time) {
    const panel = drawReels(c, s.staff.reels, s.time, vw, vh,
      !!(boss && boss.hp > 0) || s.floor.receiptUntil > s.time, reduce, en, text);
    drawLuckCue(c, s, images[images.length - 11], vw, vh, reduce, en, text, panel);
  }
  if (s.staff.remaining > 0) {
    rect(0, 0, vw, vh, "#100820d9");
    c.save();
    c.translate(vw / 2, vh / 2 + 10);
    const scale = Math.min(2.5, vw / 180, vh / 135);
    c.scale(scale, scale);
    drawRecovery(
      c,
      s,
      images[images.length - 4],
      images[images.length - 3],
      reduce,
      en,
      arcadeFace,
    );
    c.restore();
  }
  if (s.comedy.act && artSet.comedy)
    s.comedy.caption(s, p.x - left, p.y - top, vw, en, text);
  if (artSet.setlog)
    s.setlog.draw(c, s, artSet.setlog, vw, vh, p.x - left, p.y - top, reduce, en, arcadeFace);
  const visit=s.tomoPlayer.roomAge;
  if(s.isTomo && visit>=0 && visit<4)timeRoom(c,artSet.tomoNight!,artSet.tomoRoom!,vw,vh,visit,en,reduce,text);
  c.restore();
  if (stick && !(visit>=0 && visit<4)) {
    const k = w / c.canvas.clientWidth;
    c.save();
    c.scale(k, k);
    circle(stick.x, stick.y, 46, "#17102570", 6);
    circle(
      stick.x + stick.dx * 34,
      stick.y + stick.dy * 34,
      13,
      "#ffffffe0",
      13,
    );
    c.restore();
  }
}
