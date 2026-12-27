import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Pattern } from "./scenes";

export type Fit = "fill" | "fit" | "stretch" | "center";

function Film({ src, still }: { src: string; still: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (still) video.current!.pause();
    else video.current!.play().catch(() => {});
  }, [still]);
  return <video ref={video} src={src} muted loop playsInline preload="auto" />;
}

/** A stretch of wallpaper that fills its parent, or sits in it the way `fit` says. */
export function Paper(props: { pattern: Pattern; scale?: number; still?: boolean; fit?: Fit }) {
  const { pattern, scale = 1, still = false, fit = "fill" } = props;
  const width = pattern.w * scale * (fit === "stretch" ? 1.35 : 1);
  return (
    <span className={`paper is-${fit}`} style={{ backgroundColor: pattern.ground }}>
      {pattern.src ? (
        pattern.video ? <Film src={pattern.src} still={still} /> : <img src={pattern.src} alt="" draggable={false} />
      ) : (
        <span className="picture" style={{ backgroundColor: pattern.ground }}>
          {pattern.scene && <img src={pattern.scene} alt="" draggable={false} />}
          <span
            className={pattern.live && !still ? "ink live" : "ink"}
            style={
              {
                backgroundImage: pattern.image,
                backgroundSize: `${width}px ${pattern.h * scale}px`,
                "--repeat": `${width}px`,
                "--pace": `${pattern.live ?? 0}s`,
              } as CSSProperties
            }
          />
        </span>
      )}
    </span>
  );
}

/** Wallpaper that fades to the next one when `pattern` changes. */
export function Fade({ pattern, still }: { pattern: Pattern; still?: boolean }) {
  const [[before, after], setPair] = useState([pattern, pattern]);
  if (after.id !== pattern.id) setPair([after, pattern]);
  return (
    <>
      <Paper pattern={before} still />
      {/* Once it is in, the old one goes, or its colour shows at rounded corners. */}
      <span className="fade" key={after.id} onAnimationEnd={(e) => e.animationName === "fade" && setPair(([, now]) => [now, now])}><Paper pattern={after} still={still} /></span>
    </>
  );
}
