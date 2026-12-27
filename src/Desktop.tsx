import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AppWindow, type Settings } from "./AppWindow";
import { openFile } from "./files";
import { calm } from "./links";
import { Paper } from "./Paper";
import { SCENES } from "./scenes";

const SCALE = 1.1;

/** Seconds between changes in the demo, whatever the schedule says. */
const SPED_UP = 4500;

/**
 * The top of the page is a desktop: the headline is on the wallpaper and Wall-X is open below it.
 * New wallpapers unroll over all of it.
 */
export function Desktop({ children, onWords }: { children: ReactNode; onWords: (words: "dark" | "light") => void }) {
  /** The wallpaper on the wall, and the one that was picked, which may still be unrolling. */
  const [shown, setShown] = useState(0);
  const [wall, setWall] = useState(0);
  const [items, setItems] = useState(SCENES);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(true);
  const [settings, setSettings] = useState<Settings>({ minutes: 0, shuffle: false, fit: "fill", pauseOnBattery: true });
  const [note, setNote] = useState("");
  const [seen, setSeen] = useState(true);
  const picker = useRef<HTMLInputElement>(null);
  const bag = useRef<number[]>([]);
  const stage = useRef<HTMLDivElement>(null);

  const show = useCallback((index: number) => {
    setNote("");
    // Picked again before the last one finished unrolling: that one is up now.
    setWall((now) => {
      setShown(now);
      return index;
    });
  }, []);
  useEffect(() => {
    if (wall === shown) return;
    const timer = setTimeout(() => setShown(wall), calm() ? 0 : 1150);
    return () => clearTimeout(timer);
  }, [wall, shown]);

  /** The next one on the schedule: in order, or every one once in random order. */
  const next = useCallback(() => {
    if (!settings.shuffle) return show((wall + 1) % items.length);
    if (!bag.current.length) bag.current = items.map((_, i) => i).filter((i) => i !== wall).sort(() => Math.random() - 0.5);
    show(bag.current.pop()!);
  }, [settings.shuffle, wall, items, show]);

  useEffect(() => {
    if (!settings.minutes || paused || !seen) return;
    const timer = setTimeout(() => {
      next();
    }, SPED_UP);
    return () => clearTimeout(timer);
  }, [settings.minutes, paused, seen, next]);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, []);

  const add = async (file?: File) => {
    if (!file) return;
    try {
      const own = await openFile(file);
      setItems((all) => [...all, own]);
      show(items.length);
    } catch {
      setNote("Your browser can’t open that file. Try a JPEG, PNG or MP4.");
    }
  };

  const pattern = items[shown];
  const coming = items[wall];
  const { fit } = settings;
  const words = coming.words ?? "dark";
  useEffect(() => onWords(words), [onWords, words]);
  return (
    <section className={`hero words-${words}${coming.src ? " own" : ""}`} ref={stage}>
      <Paper key={pattern.id} pattern={pattern} scale={SCALE} still={paused} fit={fit} />
      {wall !== shown && (
        <div className="unroll" key={coming.id}>
          <div className="drop"><Paper pattern={coming} scale={SCALE} still={paused} fit={fit} /></div>
          <div className="roll" style={{ backgroundColor: coming.back }} />
        </div>
      )}
      <div className="scrim" aria-hidden="true" />
      <div className="wrap hero-words">{children}</div>
      <div className="wrap stand">
        <AppWindow
          items={items}
          current={coming.id}
          open={open}
          paused={paused}
          settings={settings}
          onSet={(id) => show(items.findIndex((p) => p.id === id))}
          onPause={() => setPaused((p) => !p)}
          onSettings={(change) => { bag.current = []; setNote(""); setSettings((now) => ({ ...now, ...change })); }}
          note={note}
          onAdd={() => picker.current!.click()}
          onClose={() => setOpen(false)}
        />
        {!open && <button className="btn reopen" onClick={() => setOpen(true)}>Open Wall-X</button>}
      </div>
      <input ref={picker} type="file" hidden accept="image/*,video/mp4,video/quicktime,video/webm" onChange={(e) => { add(e.target.files?.[0]); e.target.value = ""; }} />
    </section>
  );
}
