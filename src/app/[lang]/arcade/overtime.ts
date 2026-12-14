import type { Guest, Shift } from "./game";

const rounds = [
  {
    title: ["二次会の団体客", "AFTER PARTY"],
    tint: "#087eff30",
    boss: ["二次会の幹事", "Party planner"],
    skin: 10,
  },
  {
    title: ["踊るフロア", "DANCE FLOOR"],
    tint: "#f3228233",
    boss: ["踊り足りない客", "Last dancer"],
    skin: 9,
  },
  {
    title: ["貸切の夜", "PRIVATE PARTY"],
    tint: "#ffb81c38",
    boss: ["貸切の大将", "Big spender"],
    skin: 15,
  },
];

export class Overtime {
  lap = 0;
  boss?: Guest;
  private entered = 0;
  private style = 0;
  private beat = 0;
  get index() {
    return (this.lap - 1) % rounds.length;
  }
  get room() {
    return rounds[this.index];
  }
  get title() {
    return rounds[this.style].boss;
  }
  get interval() {
    return this.index === 0 ? 0.78 : 1;
  }
  pace = 1;

  tick(s: Shift, seconds: number) {
    const lap = 1 + Math.floor(seconds / 60);
    if (lap !== this.lap) {
      this.lap = lap;
      const cue = [
        "団体客が来る！",
        "客がリズムに乗り出した！",
        "タフな客が来る！",
      ][this.index];
      s.night.announce(s, [
        cue,
        ["MORE GUESTS", "PULSING SPEED", "TOUGHER GUESTS"][this.index],
      ]);
    }
    this.pace = this.index === 1 ? 1 + 0.38 * Math.sin(seconds * Math.PI) : 1;
    if (
      seconds % 60 < 30 ||
      this.entered === lap ||
      (this.boss && this.boss.hp > 0)
    )
      return;
    this.entered = lap;
    this.style = this.index;
    this.beat = 0;
    s.add(4);
    const guest = (this.boss = s.guests[s.guests.length - 1]);
    guest.regular = undefined;
    guest.skin = this.room.skin;
    guest.hp = guest.max = 24000 + Math.min(12, lap - 1) * 3500;
    guest.speed = 74 + Math.min(10, lap - 1) * 4;
    s.nextMic = s.time + 0.8;
    s.sound("boss");
    s.fx(guest, 72, "#ffe875", "VIP!", 0.8);
  }

  // Snap the pattern to the player's position once, before the warning starts.
  volley() {
    const turn = this.beat++;
    const count = [2, 3, 5][this.style];
    const angle = [
      ((turn % 2) * Math.PI) / 2,
      (turn * Math.PI) / 4,
      (turn * Math.PI) / 5,
    ][this.style];
    const offsets = [[0, 0]];
    for (let i = 0; i < count; i++) {
      const a = angle + (i * Math.PI * 2) / count;
      offsets.push([Math.cos(a) * 116, Math.sin(a) * 116]);
    }
    return offsets;
  }
}
