import type { Person } from "@/lib/santa/game";
import s from "./snowball.module.css";

// Place byes on separate first-round matches, then advance the actual winners.
export function bracket(players: Person[], results: string[]) {
  const n = 2 ** Math.ceil(Math.log2(players.length)),
    byes = n - players.length;
  let active: (Person | undefined)[] = players
    .slice(0, byes)
    .flatMap((p) => [p, undefined])
    .concat(players.slice(byes));
  const pairs: { a: Person; b: Person; round: number }[] = [];
  let round = 1;
  while (active.length > 1) {
    const next: (Person | undefined)[] = [];
    for (let j = 0; j < active.length; j += 2) {
      const a = active[j],
        b = active[j + 1];
      if (!b && round === 1) {
        next.push(a);
        continue;
      }
      if (!a || !b) {
        next.push(undefined);
        continue;
      }
      const win = results[pairs.length];
      pairs.push({ a, b, round });
      next.push(a.id === win ? a : b.id === win ? b : undefined);
    }
    active = next;
    round++;
  }
  return { pairs, winner: active[0] };
}
export function Cup({
  people,
  me,
  en,
  pick,
  wins,
  record,
}: {
  people: Person[];
  me: string;
  en: boolean;
  pick: (p: Person) => void;
  wins: string[];
  record: (v: string[]) => void;
}) {
  const { pairs, winner } = bracket(people, wins);
  return (
    <details className={s.config}>
      <summary>
        🏆 {en ? "Party bracket" : "交換会トーナメント"} · {people.length}
      </summary>
      <p>
        {en
          ? "One device keeps the bracket. Tap each winner in order. Changes reset on closing the game."
          : "進行役の端末で、上から順に勝った人をタップ。雪合戦を閉じると記録は消えます。"}
      </p>
      {pairs.map(({ a, b, round }, i) => {
        const rival = a.id === me ? b : b.id === me ? a : null;
        return (
          <div key={i} className={s.pair}>
            <small>R{round}</small>
            {[a, b].map((p) => (
              <button
                key={p.id}
                disabled={i !== wins.length}
                aria-pressed={wins[i] === p.id}
                onClick={() => record([...wins, p.id])}
              >
                {p.name}
              </button>
            ))}
            {rival && i === wins.length && (
              <button onClick={() => pick(rival)}>
                {en ? "Select" : "相手に選ぶ"}
              </button>
            )}
          </div>
        );
      })}
      {winner && <p>🏆 {winner.name}</p>}
      {wins.length > 0 && (
        <button onClick={() => record(wins.slice(0, -1))}>
          {en ? "Undo" : "1つ戻す"}
        </button>
      )}
    </details>
  );
}
