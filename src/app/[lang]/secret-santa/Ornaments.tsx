import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Person } from "@/lib/santa/game";
import { fallback, portraits } from "@/lib/santa/avatars";
import { Avatar } from "./Avatar";
import s from "./winter.module.css";
import { play } from "./sound";

import { placement } from "@/lib/santa/placement";
export default function Ornaments({
  people,
  celebrate,
  en,
}: {
  people: Person[];
  celebrate: boolean;
  en: boolean;
}) {
  const [active, setActive] = useState("");
  const last = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!people.length || celebrate) return;
    let index = 0;
    const idle = window.setInterval(() => {
      const box = root.current?.getBoundingClientRect();
      if (
        performance.now() - last.current < 2400 ||
        !box ||
        box.bottom < 0 ||
        box.top > innerHeight ||
        document.hidden ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      setActive(people[index++ % people.length].id);
    }, 6300);
    return () => clearInterval(idle);
  }, [people, celebrate]);
  useEffect(() => {
    if (!active) return;
    const stop = window.setTimeout(() => setActive(""), 1570);
    return () => clearTimeout(stop);
  }, [active]);
  return (
    <div
      className={s.ornaments}
      ref={root}
      data-dense={people.length > 8}
      data-show={celebrate}
    >
      {people.map((person, i) => {
        const { x, y, size } = placement(i, people.length),
          id = person.avatar ?? fallback(i);
        const react = () => {
          setActive(person.id);
          if (performance.now() - last.current > 240) {
            play("glass", i);
            last.current = performance.now();
          }
        };
        return (
          <button
            type="button"
            key={person.id}
            data-play={active === person.id}
            className={s.bauble}
            data-right={x > 50}
            style={
              {
                left: x + "%",
                top: y + "%",
                width: size + "%",
                "--dx": ((50 - x) * 100) / size + "%",
                "--dy": ((11 - y) * 100) / size + "%",
                "--angle": (360 * i) / people.length + "deg",
                "--lag": (0.42 * i) / people.length + "s",
              } as CSSProperties
            }
            aria-label={person.name + " · " + portraits[id][Number(en)]}
            title={person.name}
            disabled={celebrate}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") react();
            }}
            onClick={react}
          >
            <span className={s.glass}>
              <Avatar id={id} />
            </span>
            <span className={s.tag}>{person.name}</span>
          </button>
        );
      })}
    </div>
  );
}
