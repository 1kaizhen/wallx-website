import { Icon, Mark } from "./Icon";
import { LINKS, onWindows, VERSION } from "./links";
import { Paper } from "./Paper";
import { DUSK } from "./scenes";

const PLATFORMS = [
  { name: "Mac", icon: "apple", needs: "macOS 10.15 or later", ...LINKS.mac },
  { name: "Windows", icon: "windows", needs: "Windows 10 or 11, 64-bit", ...LINKS.windows },
] as const;
const order = onWindows ? [...PLATFORMS].reverse() : PLATFORMS;

/** One button for each system, the visitor's own first. At the top of the page their colours follow the wallpaper. */
export function DownloadButtons({ onWallpaper }: { onWallpaper?: boolean }) {
  return (
    <div className="platforms">
      {order.map((p, i) => (
        <a key={p.name} className={onWallpaper ? `btn ${i ? "second" : "first"}` : "btn"} href={p.url}>
          <Icon name={p.icon} />
          <span>Download for {p.name}<small>{p.needs}</small></span>
        </a>
      ))}
    </div>
  );
}

/** The page fades into one last landscape, and its nearest hill becomes the footer. */
export function Download() {
  return (
    <section className="end" id="download" aria-labelledby="download-title">
      <Paper pattern={DUSK} />
      <div className="wrap get">
        <Mark />
        <h2 id="download-title">Give your desktop a new look</h2>
        <DownloadButtons />
        <p>Version {VERSION}. {LINKS.mac.size} for Mac (Apple silicon and Intel), {LINKS.windows.size} for Windows.</p>
      </div>
    </section>
  );
}
