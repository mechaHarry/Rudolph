import type { ThemeTokens } from '../../contract';
import { defaultTokens } from '../default-tokens';

// Samsung OneUI-inspired compatibility theme; preserves the existing dashboard values.
const dark = defaultTokens;

// Preserve the previous cascade: base dark → family dark → family light.
const light = {
  ...dark,
  "--bg": "#f4f7fb",
  "--bg-grad": "#f4f7fb",
  "--glow-base": "#dbe7f6",
  "--surface": "#ffffff",
  "--surface-hi": "#eef3f9",
  "--border": "rgba(34,49,75,.14)",
  "--text": "#172033",
  "--logo-stroke": "#172033",
  "--accent": "#0b63ce",
  "--accent-glow": "rgba(11,99,206,.22)",
  "--green": "#16834a",
  "--green-glow": "rgba(22,131,74,.25)",
  "--red": "#c43832",
  "--after-hours": "#a35d00",
  "--radius-xs": "10px",
  "--radius-sm": "14px",
  "--radius-md": "20px",
  "--radius-lg": "26px",
  "--radius-pill": "100px",
  "--radius-btn": "8px",
  "--shadow": "0 2px 12px rgba(26,40,63,.12)",
  "--card-bg": "linear-gradient(175deg, rgba(255,255,255,.92) 0%, rgba(246,249,253,.88) 100%)",
  "--card-border": "1px solid var(--border)",
  "--card-blur": "blur(10px)",
  "--hdr-bg": "rgba(255,255,255,.82)",
  "--hdr-blur": "blur(14px)",
  "--ftr-bg": "rgba(255,255,255,.75)",
  "--pill-bg": "rgba(11,99,206,.08)",
  "--pill-blur": "blur(4px)",
  "--hover-bg": "rgba(11,99,206,.08)",
  "--menu-shadow": "0 12px 32px rgba(26,40,63,.18)",
  "--menu-bg": "var(--surface-hi)",
  "--menu-blur": "blur(24px)",
  "--skel-edge": "rgba(26,40,63,.06)",
  "--skel-mid": "rgba(11,99,206,.12)",
  "--grid-line": "rgba(34,49,75,.10)",
  "--pad-card": "10px 16px",
  "--pad-hdr": "12px 24px",
  "--gap-grid": "8px",
  "--gap-hdr": "16px",
  "--font": "'One UI Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  "--font-mono": "'Roboto Mono', 'SF Mono', monospace",
  "--title-weight": "700",
  "--title-tracking": "0px",
  "--btn-active-text": "#ffffff",
  "--btn-active-shadow": "0 1px 6px var(--accent-glow)",
  "--motion-dur": "300ms",
  "--motion-ease": "cubic-bezier(.22, .61, .36, 1)",
  "--motion-stagger": "60ms"
} satisfies ThemeTokens;

export default { light, dark };
