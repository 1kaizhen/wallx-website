import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Icon } from "./Icon";
import { calm } from "./links";
import { Paper, type Fit } from "./Paper";
import type { Pattern } from "./scenes";

const FILTERS = [["all", "All"], ["image", "Image"], ["video", "Animated"]] as const;
const THEMES = [["dark", "Dark"], ["dim", "Dim"], ["light", "White"]] as const;
const FITS = [
  ["fill", "Fill", "Covers the screen, crops edges"],
  ["fit", "Fit", "Whole picture, bars if needed"],
  ["stretch", "Stretch", "Stretches to cover the screen"],
  ["center", "Center", "Original size, in the middle"],
] as const;
const PACES: [number, string][] = [
  [0, "Never"], [5, "5 min"], [15, "15 min"], [30, "30 min"], [60, "1 hour"], [180, "3 hours"], [360, "6 hours"], [720, "12 hours"], [1440, "Day"],
];

export type Settings = { minutes: number; shuffle: boolean; fit: Fit; pauseOnBattery: boolean };
const FLIGHT = 380;

function Pills<T extends string>(props: { name: string; options: readonly (readonly [T, string, ...string[]])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="pills" role="radiogroup" aria-label={props.name}>
      {props.options.map(([value, label]) => (
        <label key={value}>
          <input type="radio" name={props.name} checked={props.value === value} onChange={() => props.onChange(value)} />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}

function Switch({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="row">
      <span className="row-text">{label}<small>{hint}</small></span>
      <input className="switch" type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

const Label = () => (
  <span className="set-label">
    <span>Now <span className="wide-only">showing</span></span>
    <span>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6 6.4 12 13 4.6" pathLength="1" /></svg>
      Done
    </span>
  </span>
);

/** The Wall-X window, working. Here one click both picks and sets, so visitors see the result at once. */
export function AppWindow(props: {
  items: Pattern[];
  current: string;
  open: boolean;
  paused: boolean;
  /** What went wrong with the last file, if anything. */
  note: string;
  settings: Settings;
  onSet: (id: string) => void;
  onPause: () => void;
  onSettings: (change: Partial<Settings>) => void;
  onAdd: () => void;
  onClose: () => void;
}) {
  const { items: all, current, paused, note, onSet, onPause, onSettings } = props;
  const { minutes, shuffle, fit, pauseOnBattery } = props.settings;
  const byId = (id: string) => all.find((p) => p.id === id)!;
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [theme, setTheme] = useState<(typeof THEMES)[number][0]>("dim");
  const [login, setLogin] = useState(true);
  const [settings, setSettings] = useState(false);
  const [zoomed, setZoomed] = useState(0);
  const win = useRef<HTMLDivElement>(null);
  const at = useRef([0, 0]);
  const grip = useRef<[number, number] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [inButton, setInButton] = useState(current);
  const [done, setDone] = useState(false);
  const button = useRef<HTMLDivElement>(null);
  const latest = useRef<string>(current);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The schedule changes the wallpaper here too.
  useEffect(() => {
    setPicked(null);
    setInButton(current);
    latest.current = current;
  }, [current]);

  // A visitor's own files come first.
  const items = [...all.filter((p) => p.src).reverse(), ...all.filter((p) => !p.src)].filter(
    (p) => filter === "all" || (filter === "video") === Boolean(p.live || p.video),
  );
  const selected = picked ?? current;

  /** Sends a copy of the picture into the button, in a slight curve, as the app does. */
  const pick = async (id: string, card: HTMLElement) => {
    if (id === selected) return;
    setPicked(id);
    setDone(false);
    latest.current = id;
    document.querySelector(".flyer")?.remove();
    if (calm()) {
      setInButton(id);
      return set(id);
    }
    const from = card.getBoundingClientRect();
    const box = button.current!.getBoundingClientRect();
    const scale = 46 / from.width;
    const flyer = document.createElement("div");
    flyer.className = "flyer";
    flyer.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;
    const copy = card.querySelector(".paper")!.cloneNode(true) as HTMLElement;
    flyer.append(copy);
    document.body.append(flyer);
    const x = box.right - 50 - from.left;
    const y = box.top + (box.height - from.height * scale) / 2 - from.top;
    flyer.animate([{ transform: "none" }, { transform: `translateX(${x}px)` }], { duration: FLIGHT, easing: "cubic-bezier(0.5, 0, 0.3, 1)", fill: "forwards" });
    await copy
      .animate(
        [{ transform: "none", borderRadius: "14px" }, { transform: `translateY(${y}px) scale(${scale})`, borderRadius: `${7 / scale}px` }],
        { duration: FLIGHT, easing: "cubic-bezier(0.25, 0.7, 0.3, 1)", fill: "forwards" },
      )
      .finished.catch(() => {});
    requestAnimationFrame(() => flyer.remove());
    if (latest.current !== id) return;
    setInButton(id);
    set(id);
  };

  const set = (id: string) => {
    onSet(id);
    setDone(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1500);
  };

  // The strip is the title bar: drag it to move the window over the desktop.
  const place = (x: number, y: number) => {
    at.current = [x, y];
    win.current!.style.translate = `${x}px ${y}px`;
  };
  useEffect(() => {
    const home = () => place(0, 0);
    window.addEventListener("resize", home);
    return () => window.removeEventListener("resize", home);
  }, []);
  const take = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button || (e.target as Element).closest("button, label")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = [e.clientX - at.current[0], e.clientY - at.current[1]];
  };
  const drag = (e: PointerEvent) => {
    if (!grip.current) return;
    const box = win.current!;
    const now = box.getBoundingClientRect();
    const desk = box.closest(".hero")!.getBoundingClientRect();
    const left = now.left - at.current[0] - desk.left;
    const top = now.top - at.current[1] - desk.top;
    const keep = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
    place(
      keep(e.clientX - grip.current[0], 120 - left - now.width, desk.width - left - 120),
      keep(e.clientY - grip.current[1], 76 - top, desk.height - top - 44),
    );
  };
  const drop = () => (grip.current = null);

  return (
    <div
      ref={win}
      className={`win${props.open ? "" : " closed"}${zoomed ? " zoomed" : ""}`}
      style={{ "--tall": `${zoomed}px` } as CSSProperties}
      inert={!props.open}
      data-theme={theme}
      role="group"
      aria-label="Wall-X, working demo"
    >
      <div className="strip" onPointerDown={take} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
        <div className="lights">
          <button aria-label="Close the window" onClick={props.onClose} />
          <button aria-label="Minimize the window" onClick={props.onClose} />
          <button aria-label="Zoom the window" onClick={() => { place(0, 0); setZoomed((z) => (z ? 0 : win.current!.offsetHeight)); }} />
        </div>
        <div className="tabs" role="radiogroup" aria-label="Show">
          {FILTERS.map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="filter" checked={filter === value} onChange={() => setFilter(value)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <button className="text-btn settings-btn" aria-expanded={settings} onClick={() => setSettings((o) => !o)}>
          <Icon name="settings" />
          Settings
        </button>
      </div>
      <div className="win-body">
        <div className="sheet">
          <div className="bar">
            <span className="hint">{items.length} wallpapers</span>
            <div className="controls">
              <button className="text-btn" aria-label={paused ? "Resume" : "Pause"} onClick={onPause}>
                <Icon name={paused ? "play" : "pause"} />
                <span className="wide-only">{paused ? "Resume" : "Pause"}</span>
              </button>
              <div ref={button} className={`set${done ? " done" : ""}`} aria-hidden="true">
                <Label />
                <span className="set-pic">
                  <span className="set-photo"><Paper pattern={byId(inButton)} scale={0.4} still /></span>
                  <Label />
                </span>
              </div>
            </div>
          </div>
          <div className="grid">
            {items.map((p) => (
              <button
                key={p.id}
                className="card"
                aria-pressed={p.id === selected}
                aria-label={[p.name, (p.live || p.video) && "animated", p.id === current && "current wallpaper"].filter(Boolean).join(", ")}
                onClick={(e) => pick(p.id, e.currentTarget)}
              >
                <Paper pattern={p} scale={0.42} still={paused || p.video} />
                <span className="caption">
                  {(p.live || p.video) && <Icon name="play" />}
                  {p.size ?? "4K"}
                  {p.id === current && <span className="current">Current</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
        <aside className={`drawer${settings ? " open" : ""}`} aria-label="Settings" inert={!settings}>
          <div className="drawer-body">
            <header>
              <strong>Settings</strong>
              <button className="text-btn" onClick={() => setSettings(false)}>Done</button>
            </header>
            <div className="group">
              <h3>Rotation</h3>
              <label className="row">
                Change every
                <select value={minutes} onChange={(e) => onSettings({ minutes: Number(e.target.value) })}>
                  {PACES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <Switch label="Shuffle" hint="Play in random order" on={shuffle} onChange={(on) => onSettings({ shuffle: on })} />
            </div>
            <div className="group">
              <h3>Fit</h3>
              <Pills name="Fit" options={FITS} value={fit} onChange={(value) => onSettings({ fit: value })} />
              <p>{FITS.find(([value]) => value === fit)![2]}</p>
            </div>
            <div className="group">
              <h3>Theme</h3>
              <Pills name="Theme" options={THEMES} value={theme} onChange={setTheme} />
            </div>
            <div className="group">
              <h3>System</h3>
              <Switch label="Open at login" hint="Starts in the menu bar" on={login} onChange={setLogin} />
              <Switch label="Pause on battery" hint="When unplugged" on={pauseOnBattery} onChange={(on) => onSettings({ pauseOnBattery: on })} />
            </div>
            <div className="group">
              <h3>Folders</h3>
              <button className="add" onClick={props.onAdd}>Add your own picture</button>
              <p className="add-note" role="status">{note || "It stays in this browser and isn’t uploaded."}</p>
            </div>
          </div>
        </aside>
      </div>
      <span className="sr-only" role="status">{done ? `Wallpaper set to ${byId(current).name}` : ""}</span>
    </div>
  );
}
