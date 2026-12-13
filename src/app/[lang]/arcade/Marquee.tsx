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
            fill="#ee955c"
            d="M1169 180Q1188 157 1224 160L1215 171L1176 188Z"
          />
          <path
            fill="#f9b377"
            d="M1175 181L1199 167L1221 164L1211 174L1176 188Z"
          />
          <path
            fill="#170e18"
            d="M1174 187L1188 180L1204 172L1223 162L1216 171L1205 175L1186 182Z"
          />
          <path
            fill="#be6443"
            d="M1112 207Q1121 197 1139 193L1134 203L1120 218Z"
          />
          <path fill="#e58c55" d="M1116 209L1136 198L1122 217Z" />
          <path fill="#1b0c17" d="M1113 208L1121 212L1138 197L1121 218Z" />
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
