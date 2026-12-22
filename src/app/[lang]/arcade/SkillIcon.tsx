import { rushNaoto } from "./naoto";
import { driver, putter } from "./kaiGolf";
import { bandComedy, soloComedy } from "./comedy";
import { armor, toastMura } from "./kaiPlays";
import { squat, coverMune, coverMegu } from "./barSkills";
import { rioRiff, waterBreak } from "./rio";
import { danceStep, breakfast } from "./nana";
import { vintageWine, businessTrip, nightcap } from "./mura";
import { laugh, stumbler, chiIcon } from "./chi";
import { houseCat } from "./pingCat";
import { rivalry } from "./rivalry";
import { scatter, pinfall } from "./pingPins";
import { rifle, wedding, couple, dishShelf, pourOver } from "./ping";
import { setlog } from "./setlog";
import { last500 } from "./tomoDuel";
import { quickSake, striker, bikeRush, rethink, host, room } from "./tomoPlayer";
import { squidThrow, dollCase } from "./kaiPlayer";
import { ball, fujiMenu, snacks, unaju, bonfire } from "./fuji";
import { smoke, colors } from "./kitchenArt";
import { plush, tenIcons, petToast } from "./ten";
import { vinyl, curry, biryani } from "./asa";
import { acoustic, cigarette, reconcile, spinAsa } from "./kawa";
import { riff, stir, vintage, mv, chai, levitate } from "./mune";
import { toast, staffIcons, murmur, pachinko, boatRace } from "./staff";
import { sway, bass, slips } from "./djSkills";
import css from "./skillIcon.module.css";

// Sprite cells follow menu IDs, five across and four down.
export function SkillIcon({ id, level = 1 }: { id: number; level?: number }) {
  if (id >= rushNaoto) {
    const offset = id - rushNaoto;
    const cell = [5, 15, 9, 0, 6, 3, 9, 11, 13][offset];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: offset < 3 ? "url(/arcade/hoodie.webp)" : "url(/arcade/naoto.webp)",
      backgroundSize: "400% 400%",
      backgroundPosition: `${cell % 4 * 100 / 3}% ${Math.floor(cell / 4) * 100 / 3}%`,
    }} />;
  }
  if (id === driver || id === putter)
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/kai-golf.webp)",
      backgroundSize: "300% 300%",
      backgroundPosition: id === driver ? "50% 0%" : "100% 100%",
    }} />;
  if (id >= bandComedy && id <= soloComedy) {
    const cell = [2, 8, 13][id - bandComedy];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/comedy.webp)",
      backgroundSize: "400% 500%",
      backgroundPosition: (cell % 4) * 100 / 3 + "% " + Math.floor(cell / 4) * 25 + "%",
    }} />;
  }
  if (id >= armor && id <= toastMura)
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/kai-plays.webp)",
      backgroundSize: "400% 400%",
      backgroundPosition: (id === toastMura ? 1 : 2) * 100 / 3 + "% " + (id - armor) * 100 / 3 + "%",
    }} />;
  if (id >= squat && id <= coverMegu) {
    const cell = [2, 6, 10, 2, 6][id - squat];
    const sheet = id < coverMune ? "megu-extra-floor" : "tomo-relief";
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/" + sheet + ".webp)",
      backgroundSize: "400% 300%",
      backgroundPosition: (cell % 4) * 100 / 3 + "% " + Math.floor(cell / 4) * 50 + "%",
    }} />;
  }
  if (id === last500)
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/tomo-night.webp)",
      backgroundSize: "800% 600%",
      backgroundPosition: "28.57143% 40%",
    }} />;
  if (id >= laugh && id <= stumbler) {
    const { sheet, columns, index } = chiIcon(id);
    const step = 100 / (columns - 1);
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/" + sheet + ".webp)",
      backgroundSize: columns * 100 + "% auto",
      backgroundPosition: (index % columns) * step + "% " + Math.floor(index / columns) * step + "%",
    }}/>;
  }
  if (id === houseCat) return <i className={css.icon} aria-hidden="true" style={{
    backgroundImage: "url(/arcade/ping-cat.webp)",
    backgroundSize: "300% auto",
    backgroundPosition: "100% 100%",
  }}/>;
  if (id === rivalry) return <i className={css.icon} aria-hidden="true" style={{
    backgroundImage: "url(/arcade/ping-rivalry.webp)",
    backgroundSize: "400% auto",
    backgroundPosition: "0% 33.333%",
  }}/>;
  if (id >= scatter && id <= pinfall) {
    const frame = [15, 12, 14, 10][id - scatter];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/ping-pins.webp)",
      backgroundSize: "400% auto",
      backgroundPosition: (frame%4)*100/3+"% "+Math.floor(frame/4)*100/3+"%",
    }}/>;
  }
  if (id === dishShelf || id === pourOver) return <i className={css.icon} aria-hidden="true" style={{
    backgroundImage: "url(/arcade/ping-home.webp)",
    backgroundSize: "400% auto",
    backgroundPosition: id === dishShelf ? "100% 0%" : "100% 100%",
  }}/>;
  if (id >= rioRiff && id <= waterBreak) {
    const frame = [5, 10, 6, 7, 11, 13][id - rioRiff];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/rio.webp)",
      backgroundSize: "400% auto",
      backgroundPosition: (frame%4)*100/3+"% "+ Math.floor(frame/4)*100/3+"%",
    }}/>;
  }
  if (id >= danceStep && id <= breakfast) {
    const frame = [6, 8, 11, 12, 13, 14, 15][id - danceStep];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/nana.webp)",
      backgroundSize: "400% auto",
      backgroundPosition: (frame%4)*100/3+"% "+ Math.floor(frame/4)*100/3+"%",
    }}/>;
  }
  if (id >= vintageWine && id <= nightcap) {
    const frame = [5, 7, 10, 12, 11, 14, 1, 6, 11, 13][id - vintageWine];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: id >= businessTrip ? "url(/arcade/mura-trip.webp)" : "url(/arcade/mura.webp)",
      backgroundSize: "400% auto",
      backgroundPosition: (frame%4)*100/3+"% "+ Math.floor(frame/4)*100/3+"%",
    }}/>;
  }
  if (id === couple) return <i className={css.icon} aria-hidden="true" style={{
    backgroundImage: "url(/arcade/ping-drums.webp)",
    backgroundSize: "400% auto",
    backgroundPosition: "33.333% 100%",
  }}/>;
  if (id >= rifle && id <= wedding) {
    const icons = [
      ["ping",6],["ping-team",8],["ping-team",0],["ping-team",5],
      ["ping",10],["mura",14],["select-asa",1],["select-kawa",2],
      ["ping",12],["ping-team",11],["ping",11],
    ] as const satisfies readonly (readonly [string,number])[];
    const [asset, cell] = icons[id-rifle];
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/" + asset + ".webp)",
      backgroundSize: "400% auto",
      backgroundPosition: (cell%4)*100/3+"% "+ Math.floor(cell/4)*100/3+"%",
    }}/>;
  }
  if (id === setlog)
    return (
      <i className={css.icon} aria-hidden="true" style={{
        backgroundImage: "url(/arcade/setlog.webp)",
        backgroundSize: "200% 200%",
        backgroundPosition: "100% 0",
      }}>
        <i style={{
          display: "block", width: "100%", height: "100%",
          background: "url(/arcade/setlog.webp) 100% 100% / 200% 200%",
          clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
        }} />
      </i>
    );
  if (id >= host && id <= room) {
    return <i className={css.icon} aria-hidden="true" style={{backgroundImage:"url(/arcade/tomo-night-icons.webp)",backgroundSize:"500% 100%",backgroundPosition: ((id-host)*25)+"% 0"}} />;
  }
  if (id === bikeRush || id === rethink) {
    const frame = id === bikeRush ? 46 : 38;
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/tomo.webp)", backgroundSize: "800% 1300%",
      backgroundPosition: ((frame % 8) * 100 / 7) + "% " + ((3 + Math.floor(frame / 8)) * 100 / 12) + "%",
    }} />;
  }
  if (id >= quickSake && id <= striker)
    return <i className={css.icon} aria-hidden="true" style={{backgroundImage:"url(/arcade/tomo-skills.webp)", backgroundSize:"400% 100%", backgroundPosition: ((id-quickSake)*100/3)+"% 0"}} />;
  if (id >= squidThrow && id <= dollCase)
    return <i className={css.icon} aria-hidden="true" style={{backgroundImage:"url(/arcade/kai-skills.webp)", backgroundSize:"400% 100%",backgroundPosition: ((id-squidThrow)*100/3)+"% 0"}} />;
  if (id >= ball && id < ball + fujiMenu.length) {
    if (id >= snacks) {
      const frame = id === bonfire ? 50 : id === unaju ? 5 : 1;
      return <i className={css.icon} aria-hidden="true" style={{
        backgroundImage: "url(/arcade/fuji-camp.webp)", backgroundSize: "400% 1300%",
        backgroundPosition: ((frame % 4) * 100 / 3) + "% " + (Math.floor(frame / 4) * 100 / 12) + "%",
      }} />;
    }
    const f = id - ball;
    return (
      <i
        className={css.icon}
        aria-hidden="true"
        style={{
          backgroundImage: "url(/arcade/fuji-items.webp)",
          backgroundSize: "300% 300%",
          backgroundPosition:
            (f % 3) * 50 + "% " + Math.floor(f / 3) * 50 + "%",
        }}
      />
    );
  }
  if (id === murmur)
    return (
      <i className={css.icon} aria-hidden="true" style={{
        backgroundImage: "url(/arcade/megu-murmur.webp)",
        backgroundSize: "300% 300%",
        backgroundPosition: "50% 0",
      }} />
    );
  if (id === pachinko || id === boatRace)
    return (
      <i
        className={css.icon}
        aria-hidden="true"
        style={{
          backgroundImage: "url(/arcade/megu-luck.webp)",
          backgroundSize: "400% 200%",
          backgroundPosition: id === pachinko ? "66.6667% 0" : "33.3333% 100%",
        }}
      />
    );
  if (id === petToast)
    return (
      <i
        className={css.icon}
        aria-hidden="true"
        style={{
          backgroundImage: "url(/arcade/throws.webp)",
          backgroundSize: "500% 200%",
          backgroundPosition: "75% 0",
        }}
      />
    );
  if (id >= plush && id < plush + tenIcons.length) {
    const extra = id === plush && level > 3;
    const rows = extra ? 55 : 4;
    const frame =
      id === plush
        ? extra
          ? 212 + level - 4
          : 12 + level - 1
        : tenIcons[id - plush];
    return (
      <i
        className={css.icon}
        aria-hidden="true"
        style={{
          backgroundImage: extra
            ? "url(/arcade/ten-wardrobe.webp)"
            : "url(/arcade/ten.webp)",
          backgroundSize: "400% " + rows * 100 + "%",
          backgroundPosition:
            ((frame % 4) * 100) / 3 +
            "% " +
            (Math.floor(frame / 4) * 100) / (rows - 1) +
            "%",
        }}
      />
    );
  }
  if (id === curry || id === biryani)
    return (
      <i
        aria-hidden="true"
        className={css.icon}
        style={{
          backgroundImage: "url(/arcade/asa-kitchen.webp)",
          backgroundSize: "400% 300%",
          backgroundPosition: id === curry ? "0 100%" : "33.3333% 100%",
        }}
      />
    );
  if (id === spinAsa)
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/kawa-asa.webp)",
      backgroundSize: "400% 200%",
      backgroundPosition: "0 0",
    }} />;
  if (id === reconcile)
    return <i className={css.icon} aria-hidden="true" style={{
      backgroundImage: "url(/arcade/kawa-toast.webp)",
      backgroundSize: "400% 400%",
      backgroundPosition: "66.6667% 0",
    }} />;
  if (id === cigarette)
    return (
      <svg
        className={css.icon}
        style={{ background: "none" }}
        aria-hidden="true"
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
      >
        <g transform="rotate(-30 8 8) translate(0 2)">
          {smoke.map((line, y) =>
            Array.from(line, (color, x) =>
              color === "." ? null : (
                <rect
                  key={y * 16 + x}
                  x={x}
                  y={y}
                  width="1"
                  height="1"
                  fill={colors[color]}
                />
              ),
            ),
          )}
        </g>
      </svg>
    );
  if (id >= acoustic && id < vinyl + 4) {
    const f =
      id >= vinyl ? [7, 9, 11, 13][id - vinyl] : [8, 12, 13, 15][id - acoustic];
    return (
      <i
        aria-hidden="true"
        className={css.icon}
        style={{
          backgroundImage:
            id >= vinyl ? "url(/arcade/asa.webp)" : "url(/arcade/kawa.webp)",
          backgroundSize: "400% 400%",
          backgroundPosition:
            ((f % 4) * 100) / 3 + "% " + (Math.floor(f / 4) * 100) / 3 + "%",
        }}
      />
    );
  }
  if (id === levitate)
    return (
      <i className={css.icon} aria-hidden="true" style={{
        backgroundImage: "url(/arcade/mune-levitation.webp)",
        backgroundSize: "600% 200%",
        backgroundPosition: "100% 0%",
      }} />
    );
  if (id === chai)
    return <i className={css.icon} aria-hidden="true" style={{backgroundImage: "url(/arcade/chai.webp)", backgroundSize: "contain"}} />;
  if (id === mv)
    return (
      <i
        className={css.icon}
        aria-hidden="true"
        style={{
          backgroundImage: "url(/arcade/mune-mv.webp)",
          backgroundSize: "200% 200%",
          backgroundPosition: "100% 100%",
        }}
      />
    );
  if (id === vintage)
    return (
      <i
        aria-hidden="true"
        className={css.icon}
        style={{
          backgroundImage: "var(--mune-car, url(/arcade/mune-car.webp))",
          backgroundSize: "contain",
          backgroundPosition: "center",
        }}
      />
    );
  if (id === riff || id === stir)
    return (
      <i
        aria-hidden="true"
        className={css.icon}
        style={{
          backgroundImage: "var(--mune-skills, url(/arcade/mune-skills.webp))",
          backgroundSize: "400% 200%",
          backgroundPosition: id === riff ? "0 0" : "66.6667% 100%",
        }}
      />
    );
  const staff = staffIcons[id - toast];
  const pose =
    staff ?? (id === sway ? 22 : id === bass ? 11 : id === slips ? 14 : null);
  if (pose !== null)
    return (
      <i
        aria-hidden="true"
        className={css.icon}
        style={{
          backgroundImage:
            staff !== undefined
              ? "var(--staff-atlas, url(/arcade/staff-floor.webp))"
              : "url(/arcade/dj-floor.webp)",
          backgroundSize: staff !== undefined ? "400% 400%" : "400% 600%",
          backgroundPosition:
            ((pose % 4) * 100) / 3 +
            "% " +
            Math.floor(pose / 4) * (staff !== undefined ? 100 / 3 : 20) +
            "%",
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
