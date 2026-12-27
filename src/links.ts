// Everything that changes with a release.
const REPO = "https://github.com/1kaizhen/Wall-X";

export const VERSION = "0.1.0";
export const LINKS = {
  repo: REPO,
  author: "https://whydenis.xyz",
  issues: `${REPO}/issues`,
  mac: { url: `${REPO}/raw/main/installers/dmg/Wall-X_0.1.0_universal.dmg`, size: "4.6 MB" },
  windows: { url: `${REPO}/raw/main/installers/exe/Wall-X_0.1.0_x64-setup.exe`, size: "1.7 MB" },
};
export const onWindows = /Windows/.test(navigator.userAgent);
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
