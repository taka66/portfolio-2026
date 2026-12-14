import css from "./game.module.css";

// Draw on the cover's native grid. The picture and overlays share one crop on mobile.
export function Marquee() {
  return (
    <div className={css.scene} aria-hidden="true">
      <div className={css.lamp} />
      <div className={css.fridge} />
      <div className={css.reflection} />
      <svg viewBox="0 0 1672 941" width="100%" height="100%" fill="none">
        <g className={css.blink} strokeLinejoin="round">
          <path
            fill="#b35432"
            d="M1188 171Q1193 138 1241 161L1216 167L1190 172Z"
          />
          <path
            fill="#eb8851"
            d="M1192 169Q1203 148 1236 161Q1214 163 1192 169Z"
          />
          <path
            fill="#170e18"
            d="M1188 169Q1213 166 1241 159Q1228 167 1188 171Z"
          />
          <path
            fill="#8f4428"
            d="M1121 190Q1123 165 1149 179L1146 184L1126 194Z"
          />
          <path fill="#1b0c17" d="M1122 190Q1132 191 1148 181Q1135 194 1124 193Z" />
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
