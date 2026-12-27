import { useState } from "react";
import { Fade } from "./Paper";
import { byId, SCENES } from "./scenes";

const SCREENS = [
  { id: "desktop", name: "Desktop", start: "lake" },
  { id: "laptop", name: "Laptop", start: "heather" },
  { id: "wide", name: "Ultrawide", start: "canyon" },
  { id: "tall", name: "Portrait", start: "aurora" },
];

/** One mockup that becomes each kind of screen. Every screen remembers its own wallpaper. */
export function Displays() {
  const [on, setOn] = useState(0);
  const [walls, setWalls] = useState(() => SCREENS.map((s) => SCENES.indexOf(byId(s.start))));
  const screen = SCREENS[on];
  const wall = SCENES[walls[on]];
  const change = () =>
    setWalls((all) => {
      let next = all[on];
      do next = (next + 1) % SCENES.length;
      while (all.includes(next));
      return all.map((w, i) => (i === on ? next : w));
    });

  return (
    <section className="panel displays" id="displays" aria-labelledby="displays-title">
      <div className="middle">
        <h2 id="displays-title">A different wallpaper on every display</h2>
        <p>Give each screen its own, or use one everywhere. Unplug a display and Wall-X puts its wallpaper back when it returns.</p>
      </div>
      <fieldset className="switcher">
        <legend className="sr-only">Display</legend>
        {SCREENS.map((s, i) => (
          <label key={s.id}>
            <input type="radio" name="screen" checked={i === on} onChange={() => setOn(i)} />
            {s.name}
          </label>
        ))}
      </fieldset>
      <div className={`mockup is-${screen.id}`}>
        <div className="mockup-stand" aria-hidden="true"><i /><i /></div>
        <div className="mockup-base" aria-hidden="true" />
        <button className="mockup-screen" aria-label={`${screen.name}: ${wall.name}. Change wallpaper`} onClick={change}>
          <span><Fade pattern={wall} /></span>
        </button>
      </div>
      <p className="mockup-hint">Click the screen to change it.</p>
    </section>
  );
}
