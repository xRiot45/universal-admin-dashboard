import {
  APPEARANCE_STORAGE_KEY,
  APPEARANCE_STORAGE_VERSION,
  THEME_PRESET_IDS,
} from "@/lib/config/theme"

const RADIUS_IDS = ["sharp", "subtle", "modern", "rounded"]
const DENSITY_IDS = ["compact", "balanced", "comfortable"]
const SURFACE_IDS = ["flat", "subtle", "layered"]
const SIDEBAR_IDS = ["expanded", "collapsed", "icon-only", "floating"]

export function buildAppearanceInitScript(): string {
  return `(() => {
  try {
    const key = ${JSON.stringify(APPEARANCE_STORAGE_KEY)};
    const raw = window.localStorage.getItem(key);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== ${APPEARANCE_STORAGE_VERSION} || !parsed.config) return;

    const config = parsed.config;
    const presets = ${JSON.stringify(THEME_PRESET_IDS)};
    const radii = ${JSON.stringify(RADIUS_IDS)};
    const densities = ${JSON.stringify(DENSITY_IDS)};
    const surfaces = ${JSON.stringify(SURFACE_IDS)};
    const sidebars = ${JSON.stringify(SIDEBAR_IDS)};
    const root = document.documentElement;

    if (presets.includes(config.preset)) root.dataset.themePreset = config.preset;
    if (radii.includes(config.radius)) root.dataset.radius = config.radius;
    if (densities.includes(config.density)) root.dataset.density = config.density;
    if (surfaces.includes(config.surface)) root.dataset.surface = config.surface;
    if (sidebars.includes(config.sidebar && config.sidebar.variant)) {
      root.dataset.sidebar = config.sidebar.variant;
    }

    const match = typeof config.accentColor === "string"
      ? config.accentColor.trim().match(/^#?([0-9a-f]{6})$/i)
      : null;

    if (!match) return;

    const accent = "#" + match[1].toLowerCase();
    const channels = [1, 3, 5].map((index) =>
      parseInt(accent.slice(index, index + 2), 16) / 255
    );
    const linear = channels.map((value) =>
      value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
    );
    const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    const black = (luminance + 0.05) / 0.05;
    const white = 1.05 / (luminance + 0.05);
    const foreground = black >= white ? "#000000" : "#ffffff";

    root.style.setProperty("--primary", accent);
    root.style.setProperty("--primary-foreground", foreground);
    root.style.setProperty("--ring", accent);
    root.style.setProperty("--sidebar-primary", accent);
    root.style.setProperty("--sidebar-primary-foreground", foreground);
  } catch {
    // A corrupt preference should never block first paint.
  }
})();`
}
