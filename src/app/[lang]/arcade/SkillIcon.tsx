import css from "./skillIcon.module.css";

// Sprite cells follow menu IDs, five across and four down.
export function SkillIcon({ id }: { id: number }) {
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
