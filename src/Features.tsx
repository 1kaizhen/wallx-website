import type { ReactNode } from "react";
import { Mark } from "./Icon";
import { byId, HOURS, REST, TRAIL } from "./scenes";

/** One picture with a title. `words` is the colour that reads well on its sky. */
function Tile({ name, title, words, picture, children }: { name: string; title: string; words: "dark" | "light"; picture?: string; children?: ReactNode }) {
  return (
    <article className={`tile tile-${name} words-${words}`}>
      <div className="pic-art" aria-hidden="true">
        {picture && <img className="cover" src={picture} alt="" />}
        {children}
      </div>
      <h3>{title}</h3>
    </article>
  );
}

const THUMBS = ["sunset", "glacier", "meadow", "lake", "dunes", "heather", "aurora", "shore"];
/** The same app window three times over. Each is cut to its own band, so they read as one. */
const Theme = ({ name }: { name: string }) => (
  <div className={`pic-window pic-window-${name.toLowerCase()}`}>
    <p><i /><i /><i /></p>
    <div>{THUMBS.map((id) => <img key={id} src={byId(id).scene} alt="" />)}</div>
  </div>
);

const SCREENS = [[4, 164, 318, 192], [346, 96, 214, 260], [584, 4, 112, 352]];

/** What Wall-X does, in pictures. Nothing here can be clicked. */
export function Features() {
  return (
    <section className="wrap section features" id="features" aria-labelledby="features-title">
      <h2 className="sr-only" id="features-title">What Wall-X does</h2>
      <Tile name="day" title="Change it on a schedule" words="light">
        {HOURS.map(({ time, picture, sun }, i) => (
          <div key={time} className="pic-hour" style={{ clipPath: `inset(0 0 0 ${(i * 100) / HOURS.length}%)` }}>
            <img className="cover" src={picture} alt="" />
            {sun && <i style={{ left: `${((i + 0.5) * 100) / HOURS.length}%`, top: `${sun}%` }} />}
          </div>
        ))}
        <p className="pic-times">{HOURS.map(({ time }) => <span key={time}>{time}</span>)}</p>
      </Tile>
      <Tile name="rest" title="Rests when you’re not looking" words="light" picture={REST} />
      <Tile name="themes" title="Three themes" words="dark">
        <Theme name="Dark" /><Theme name="Dim" /><Theme name="White" />
      </Tile>
      <Tile name="video" title="Smooth video, up to 120 fps" words="dark" picture={TRAIL} />
      <Tile name="quality" title="Original quality, up to 8K" words="dark" picture={byId("firs").scene}>
        <span className="pic-frame">4K<span className="pic-frame">HD</span></span>
      </Tile>
      <Tile name="fits" title="Fits any screen" words="dark">
        <svg viewBox="0 0 700 360">
          <clipPath id="screens">{SCREENS.map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} rx="14" />)}</clipPath>
          <image preserveAspectRatio="xMidYMid slice" href={byId("glacier").scene} x="0" y="-60" width="700" height="438" clipPath="url(#screens)" />
          {SCREENS.map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} rx="14" fill="none" stroke="#1c1230" strokeWidth="8" />)}
        </svg>
      </Tile>
      <Tile name="menu" title="Next from the menu bar" words="light">
        <div className="pic-screen">
          <img className="cover" src={byId("sunset").scene} alt="" />
          <p className="pic-strip"><Mark /></p>
          <div className="pic-menu"><p>Next Wallpaper</p><p>Pause Wallpaper</p><p>Open Wall-X</p></div>
          <svg className="pic-pointer" viewBox="0 0 20 28"><path d="M2 2v20l5-4.5 3.4 8 3.6-1.6-3.4-7.7H17Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </div>
      </Tile>
    </section>
  );
}
