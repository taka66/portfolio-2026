import css from "./game.module.css";

// Draw on the cover's native grid. The picture and overlays share one crop on mobile.
export function Marquee() {
  return (
    <div className={css.scene} aria-hidden="true">
      <div className={css.lamp} />
      <div className={css.fridge} />
      <div className={css.reflection} />
      <svg viewBox="0 0 1672 941" width="100%" height="100%" fill="none">
        <g className={css.blink}>
          <path
            fill="#b35432"
            d="M1215 193Q1219 158 1272 184Q1244 191 1215 193Z"
          />
          <path
            fill="#eb8851"
            d="M1218 191Q1226 165 1267 184Q1241 191 1218 191Z"
          />
          <path
            fill="#231019"
            d="M1215 192Q1240 192 1272 182Q1247 195 1215 192Z"
          />
          <path
            fill="#913e23"
            d="M1147 214Q1136 183 1181 201Q1168 211 1147 214Z"
          />
          <path
            fill="#d97340"
            d="M1148 212Q1144 190 1179 201Q1161 211 1148 212Z"
          />
          <path
            fill="#240e17"
            d="M1146 213Q1158 211 1180 200Q1165 213 1146 213Z"
          />
        </g>
        <g className={css.dew}>
          <path fill="#252338" d="M833 437h4v7h2v6h-2v3h-5v-2h-2v-7h3z" />
          <path fill="#dba572" d="M834 440h2v6h2v4h-6v-5h2z" />
          <path fill="#fff5cc" d="M832 445h2v4h-2zm3 4h2v2h-2z" />
        </g>
        <g strokeLinecap="round" className={css.crystal}>
          <path
            stroke="#fff8df"
            strokeWidth="3"
            d="M971 701Q989 709 1032 709M1072 724L1099 749M1003 760L1022 738"
          />
          <path
            stroke="#ffd986"
            strokeWidth="4"
            d="M1002 795L1019 779M1020 833L1049 806M1069 832L1093 809"
          />
          <path
            stroke="#aff9ff"
            strokeWidth="3"
            d="M1138 704L1134 754M1040 859L1033 871"
          />
        </g>
        <g className={css.shimmer} fill="#ffd895">
          <path d="M850 846h33v2h-33zm-7 9h44v3h-44zm23 6h19v3h-19zm-46 12h39v2h-39zm32 13h26v3h-26zm-15 8h38v2h-38zm20 8h30v3h-30zm-28 12h45v2h-45zm18 10h26v2h-26z" />
        </g>
      </svg>
    </div>
  );
}
