import css from "./game.module.css";

// Draw on the cover's native grid. The picture and overlays share one crop on mobile.
export function Marquee() {
  return (
    <div className={css.scene} aria-hidden="true">
      <div className={css.lamp} />
      <div className={css.fridge} />
      <svg viewBox="0 0 1672 941" width="100%" height="100%" fill="none">
        <image
          className={css.blink}
          href="/arcade/mune-blink.webp"
          x="1135"
          y="205"
          width="160"
          height="53"
          preserveAspectRatio="none"
        />
        <g transform="translate(829 463)">
          <g className={css.dew}>
            <path
              fill="#b7dcff"
              fillOpacity="0.55"
              stroke="#eefaff"
              strokeWidth="0.7"
              d="M0 0C0 3 3 5 3 8a3 3 0 0 1-6 0C-3 5 0 3 0 0Z"
            />
            <ellipse cx="-1" cy="7" rx="0.9" ry="1.6" fill="#fff9df" />
          </g>
        </g>
      </svg>
    </div>
  );
}
