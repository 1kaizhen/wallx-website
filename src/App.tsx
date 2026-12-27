import { useEffect, useState } from "react";
import { Desktop } from "./Desktop";
import { Displays } from "./Displays";
import { Features } from "./Features";
import { Mark } from "./Icon";
import { Download, DownloadButtons } from "./Download";
import { LINKS } from "./links";

const LINKS_IN_PAGE = [["#features", "Features"], ["#displays", "Displays"], ["#questions", "Questions"]];

const QUESTIONS = [
  ["Which files can I use?", "JPEG, PNG, WebP and BMP pictures, and MP4, M4V and MOV videos. Macs also take HEIC and TIFF, though without a thumbnail. Windows also plays WebM."],
  ["Does Wall-X change my files?", "No. It reads them where they are. Removing a folder from Wall-X leaves the folder and its files alone."],
  ["Why does my computer warn me when I open it?", "The installers aren’t signed with a paid certificate yet. On a Mac, go to System Settings, Privacy & Security, and choose Open Anyway. On Windows, choose More info, then Run anyway."],
  ["Does it open when I sign in?", "Yes, quietly in the background. You can turn that off in Settings. Pausing on battery has a switch there too."],
  ["Does it work with macOS Spaces?", "macOS only lets apps change the Space you’re looking at. Your other Spaces keep the wallpaper they have."],
  ["My live wallpaper disappeared on Windows.", "This can happen when Explorer restarts. Open Wall-X and set the wallpaper again."],
  ["Is there a Linux version?", "Not yet."],
];

function Brand() {
  return <a className="brand" href="#top"><Mark />Wall-X</a>;
}

export function App() {
  const [menu, setMenu] = useState(false);
  /** At the very top the header lies on the wallpaper; after that it is white. */
  const [atTop, setAtTop] = useState(true);
  const [words, setWords] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const look = () => setAtTop(window.scrollY < 12);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);

  return (
    <div id="top">
      <header className={`nav${atTop && !menu ? ` over words-${words}` : ""}`}>
        <nav className="wrap" aria-label="Main">
          <Brand />
          <div className="nav-links">
            {LINKS_IN_PAGE.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </div>
          <a className="nav-github" href={LINKS.repo}>GitHub</a>
          <a className="btn small-btn" href="#download">Download</a>
          <button className="menu-btn" aria-expanded={menu} aria-controls="menu" aria-label="Menu" onClick={() => setMenu((o) => !o)}>
            <i /><i />
          </button>
        </nav>
        {menu && (
          <div className="menu wrap" id="menu" onClick={() => setMenu(false)}>
            {LINKS_IN_PAGE.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            <a href={LINKS.repo}>GitHub</a>
          </div>
        )}
      </header>

      <main>
        <Desktop onWords={setWords}>
          <h1>Live wallpapers for Mac and Windows</h1>
          <p className="lede">Wall-X plays videos and rotates pictures behind your desktop icons, on every display you own.</p>
          <DownloadButtons onWallpaper />
        </Desktop>

        <Features />
        <div className="wrap displays-row">
          <Displays />
        </div>

        <section className="wrap section questions" id="questions">
          <h2>Questions</h2>
          <div>
            {QUESTIONS.map(([question, answer]) => (
              <details key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
        </section>

        <Download />
      </main>

      <footer>
        <div className="wrap">
          <div className="foot-top">
            <Brand />
            <nav aria-label="Footer">
              {LINKS_IN_PAGE.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
              <a href={LINKS.repo}>GitHub</a>
              <a href={LINKS.issues}>Report a problem</a>
            </nav>
          </div>
          <div className="foot-end">
            <p>© {new Date().getFullYear()} Wall-X</p>
            <p>Created by <a href={LINKS.author}>Denis</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
