# Wall-X website

React, TypeScript and Vite, like the app. A standard product page; the app window at the top is a working demo.

```bash
npm install
npm run dev      # develop
npm run build    # writes the finished site to dist/
```

`dist/` is plain files with relative paths, so any static host works.

| File | What it is |
| --- | --- |
| `src/links.ts` | Version, download links and sizes. Update for each release. |
| `src/files.ts` | Opening a visitor's own file |
| `src/scenes.ts` | The wallpapers, drawn in code |
| `src/AppWindow.tsx` | The working app window, with colours from the app's `src/styles.css` |
| `src/App.tsx` | The page, and most of its text |
| `src/Features.tsx`, `src/Displays.tsx`, `src/Download.tsx` | The other sections |

Icons: drawn for this site; the Apple logo is from Simple Icons (CC0). Fonts: Bagel Fat One and Onest, SIL Open Font License.
