import type { Pattern } from "./scenes";

/** Average colour of the top of a picture, where the headline goes, and whether it is dark. */
function topColour(picture: CanvasImageSource, width: number, height: number) {
  const dot = document.createElement("canvas");
  dot.width = dot.height = 1;
  const pen = dot.getContext("2d")!;
  pen.drawImage(picture, 0, 0, width, height * 0.45, 0, 0, 1, 1);
  const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
  return { ground: `rgb(${r} ${g} ${b})`, words: r * 0.299 + g * 0.587 + b * 0.114 < 140 ? "light" : "dark" } as const;
}

/** Turns a visitor's file into a wallpaper. It stays in their browser; nothing is uploaded. */
export async function openFile(file: File): Promise<Pattern> {
  const src = URL.createObjectURL(file);
  const video = file.type.startsWith("video/");
  try {
    const { long, ...colour } = await new Promise<{ long: number } & ReturnType<typeof topColour>>((done, fail) => {
      if (video) {
        const film = document.createElement("video");
        film.onloadeddata = () => done({ long: Math.max(film.videoWidth, film.videoHeight), ...topColour(film, film.videoWidth, film.videoHeight) });
        film.onerror = fail;
        film.preload = "auto";
        film.muted = true;
        film.src = src;
      } else {
        const picture = new Image();
        picture.onload = () => done({ long: Math.max(picture.naturalWidth, picture.naturalHeight), ...topColour(picture, picture.naturalWidth, picture.naturalHeight) });
        picture.onerror = fail;
        picture.src = src;
      }
    });
    const size = [[7680, "8K"], [6016, "6K"], [5120, "5K"], [3840, "4K"]].find(([edge]) => long >= Number(edge));
    return { id: src, name: file.name, w: 100, h: 100, ...colour, back: "#fff", image: "none", src, video, size: size ? String(size[1]) : "" };
  } catch (error) {
    URL.revokeObjectURL(src);
    throw error;
  }
}
