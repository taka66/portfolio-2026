// From the repository root (no browser, save data or leaderboard calls):
// node_modules/.bin/esbuild scripts/arcade-balance.mjs --bundle --platform=node --outfile=/tmp/balance.cjs
// node /tmp/balance.cjs 0 1 2 > /tmp/balance.jsonl
// Arguments: zero-based worker, worker count, trial count. Merge worker outputs as JSONL.
// Each trial uses a different seed, alternating clockwise and counterclockwise.
// Game and policy RNGs are independent. Run in a dedicated Node process.
import { Shift, pathsByHero, isPersonal, caps, combos, finishes, linkSource, fireSource } from "../src/app/[lang]/arcade/game";
import { playableHeroes } from "../src/app/[lang]/arcade/ledger";
import { karaokeStart } from "../src/app/[lang]/arcade/karaoke";
import { djSource } from "../src/app/[lang]/arcade/djSkills";
import { spotlightSource } from "../src/app/[lang]/arcade/spotlight";
import { personalLimit, sharedLimit } from "../src/app/[lang]/arcade/slots";

function rng(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}
const defense = [8,13,4,6,12,5];
function choose(s, policy, skills, roll, turn) {
  if (policy === "random") return s.choices[Math.floor(roll() * s.choices.length)];
  const priority = id => {
    const core = [10,8,7,9][id] ?? 0;
    const personal = isPersonal(id);
    const path = skills.includes(id) ? 10 - s.upgrades[id] : 0;
    switch (policy) {
      case "core": return core * 100 + path;
      case "personal": return (personal ? 100 - s.upgrades[id] : 0) + core;
      case "path": return path * 100 + core;
      case "alternating": return (personal === (turn % 2 === 0) ? 1000 : 0) + path + core;
      case "defense": return (defense.includes(id) ? 100 - defense.indexOf(id) : path + core);
      case "combo": {
        const done = finishes(s.upgrades,id,s.rareChoice === id ? 2 : 1);
        const pairs = s.recipeBook.filter(r => (r.base === id || r.partner === id) && s.upgrades[id] < r.level);
        const partner = pairs.some(r => s.upgrades[r.base === id ? r.partner : r.base]);
        return (done.length ? 300 : partner ? 200 : pairs.length ? 100 : 0) + path + core;
      }
    }
  };
  return [...s.choices].sort((a,b) => priority(b)-priority(a))[0];
}
function simulate(hero,stage,hard,policy,branch,trial) {
  const seed = 87 + trial * 17239;
  Math.random = rng(seed);
  const roll = rng(seed + 982451);
  const s = new Shift(5,hero,undefined,15,stage === 2);
  s.floor.club = stage === 3;
  if (s.floor.club) s.p = {...karaokeStart};
  s.hard = hard;
  s.equipStarter();
  const path = s.paths[branch];
  const picks = [], offers = [], checkpoints = [];
  let selected = false;
  for (let frame = 0; frame < 48000; frame++) {
    if (s.mode === "booking") s.night.house.answer(s,false);
    if (s.mode === "loot") s.vault.resume(s);
    if (s.mode === "pick" && s.choosingPath) {
      s.pick(path.id);
      selected = true;
    }
    if (s.mode === "pick") {
      offers.push(...s.choices);
      const id = choose(s,policy,path?.skills ?? [],roll,picks.length);
      picks.push(id);
      s.pick(id);
    }
    if (s.mode !== "play") break;
    const t = s.time, angle = t * 0.73;
    const reverse = trial % 2;
    s.tick(1/60,Math.cos(angle),reverse ? -Math.sin(angle) : Math.sin(angle));
    if (s.time >= [180,300,480][checkpoints.length]) checkpoints.push(s.kills);
  }
  const {personal,shared} = s.slots;
  if (!["win","lost"].includes(s.mode) || personal > personalLimit || shared > sharedLimit ||
      s.upgrades.some((v,i) => v > caps[i]) || !s.totals.every(Number.isFinite))
    throw Error(JSON.stringify({hero,stage,hard,policy,branch,trial,mode:s.mode,personal,shared}));
  const {lost,healed,blocks,pausedGuests,bySkill} = s.report;
  // Mirrors the in-game attribution. Ping, Chi and Mura share a damage
  // source between their starter and basic projectiles. Keep chain separate.
  const direct = s.totals.reduce((sum,v,i) => sum + (i >= djSource && i < linkSource &&
      (i < spotlightSource || i >= spotlightSource + 3) && i !== fireSource ? v : 0),0);
  const complete = combos.filter(r => s.upgrades[r.base] >= r.level && s.upgrades[r.partner] >= r.level);
  return {hero,stage,hard,policy,branch:path?.name[0] ?? null,selected,trial,seed,
    win:s.mode === "win",time:s.time,boss:!!s.finale,beat:s.finale?.hp <= 0,
    kills:s.kills,level:s.level,checkpoints,lost,healed,blocks,pausedGuests,
    total:s.totals.reduce((a,b)=>a+b,0),direct,chain:s.totals[linkSource],basic:s.totals[0],
    skills:[...bySkill].map(([id,row])=>[id,s.totals[id],row.kos,row.uses]),
    offers,picks,levels:s.skillOrder.map(i=>[i,s.upgrades[i],caps[i]]),
    evolutions:complete.filter(r=>r.level>=2).map(r=>r.name[0]),personal,shared};
}
const [worker=0, workers=1, trials=2] = process.argv.slice(2).map(Number);
let n=0;
if (![worker, workers, trials].every(Number.isSafeInteger) || worker < 0 || worker >= workers || trials < 1)
  throw Error("Expected worker index, worker count and trial count");
for (let trial=0;trial<trials;trial++)
  for (const stage of [1,2,3])
    for (const hard of [true,false])
      for (const hero of playableHeroes) {
        const paths = pathsByHero[hero];
        // Rotate the default path identically for all six policies.
        // The path-focused policy also runs every path, except for Tai (none).
        const cases = ["core","personal","alternating","combo","defense","random"]
          .map(p=>[p,(trial + stage - 1) % Math.max(paths.length,1)]);
        paths.forEach((_,i)=>cases.push(["path",i]));
        for (const [policy,branch] of cases)
          if (n++ % workers === worker)
            console.log(JSON.stringify(simulate(hero,stage,hard,policy,branch,trial)));
      }
