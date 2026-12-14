import { sway, bass, slips } from "./djSkills";
import css from "./skillIcon.module.css";

// Sprite cells follow menu IDs, five across and four down.
export function SkillIcon({ id }: { id: number }) {
  const pose = id === sway ? 22 : id === bass ? 11 : id === slips ? 14 : null;
  if (pose !== null)
    return (
      <i
        aria-hidden="true"
        className={css.icon}
        style={{
          backgroundImage: "url(/arcade/dj-floor.webp)",
          backgroundSize: "400% 600%",
          backgroundPosition:
            ((pose % 4) * 100) / 3 + "% " + Math.floor(pose / 4) * 20 + "%",
        }}
      />
    );
  return (
    <i
      aria-hidden="true"
      className={css.icon}
      style={{
        backgroundPosition: `${(id % 5) * 25}% ${(Math.floor(id / 5) * 100) / 3}%`,
      }}
    />
  );
}
