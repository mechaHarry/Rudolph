# Theme plugin contract

Contract version **1**. Application version **1.3.0**. Theme package versions use their own semantic version, independent of the host and upstream dependency versions.

## Ownership

The application owns selected symbols, requests/backoff, chart instances, news, bookmarks, widget layout, storage, accessibility names, selection state, keyboard interaction, popup dismissal, and focus restoration. Themes supply presentation. Changing family or appearance must not mount a second dashboard runtime, change data sources, or rewrite layout/watchlist storage.

A plugin is a locally imported, reviewed TypeScript package definition. A documentation URL or candidate package name is not executable configuration. There is no remote JavaScript loader, arbitrary CSS upload, automatic npm installer, or runtime network lookup.

## Required offers

`src/theme/contract.ts` defines `ThemePlugin` and `defineThemePlugin`:

| Field | Contract |
| --- | --- |
| `contractVersion` | Must be `1`; unsupported versions fail registration. |
| `id` | Unique, stable lowercase identifier. Persisted preferences use this identity. |
| `label` | Public human-readable name; the picker derives labels from the registry. |
| `version` | Package semantic version in `MAJOR.MINOR.PATCH` form. |
| `modes.light`, `modes.dark` | Complete values for all 55 names in `themeTokenNames`. Missing/empty requirements fail registration. Includes surfaces, typography, spacing, chart colors, loading, motion, and focus/control states. |
| `components.Button` | React presentation component accepting native button props and ref, with native button semantics. Must pass through children, className, data/ARIA attributes, disabled/pressed state, and handlers. |
| `components.MenuSurface` | React presentation component accepting native div props and ref. Must retain id, hidden state, classes, accessible labels, children, and host-owned event behavior. |
| `sources` | Public provenance URLs for the source design system/package. |
| `implementation` | Distinguishes an existing compatibility theme from an official-token/local-React-adapter implementation. |
| `rootClasses` (optional) | Package-owned light/dark root classes needed to activate locally bundled styles. |
| `highContrastClasses` (optional) | Package-owned light/dark high-contrast classes, selected when `forced-colors: active` matches. |

Function/class components and React `memo`/`forwardRef` wrappers are accepted. Registration does not render components or certify their semantics. A vendor wrapper with a non-native element or event API needs an adapter; passing the TypeScript shape alone is not proof of accessibility or interaction compatibility.

The contract deliberately starts with the two live React presentation slots the host currently owns. Ticker, bookmark, news, chart, and drag/resize replacement slots are **candidates for a later contract revision**, not implemented placeholders. Existing skeleton markup and chart canvases remain stable legacy leaves and consume the semantic token contract. Introducing a new renderer inside those leaves requires migrating their DOM ownership first.

## Registration and application

`src/theme/registry.ts` imports the six bundled themes and their scoped styles. It derives the family type, picker order, labels, and validation from the registered definitions. Add a new package import and one registry entry; do not edit a parallel allowlist in the provider or picker.

`applyPreferences` resolves Auto/Light/Dark, removes only package-owned classes from the prior selection, applies the new classes and complete token set, and sets the document color scheme. Unrelated application classes and style properties are preserved. All 55 properties are overwritten on each switch, preventing a Momentum token from leaking into another theme.

`ThemeProvider` owns system color-scheme, forced-colors, and cross-tab storage subscriptions and removes them on cleanup. `useDashboard` refreshes chart colors/dimensions after family, resolved appearance, or forced-colors changes. Published rem-based spacing and radii are converted to pixels for the existing numeric GridStack/Chart.js APIs.

The theme picker keeps its open state and restores the focused choice when a vendor slot changes, including storage updates from another tab. Other legacy DOM leaves stay memoized; theme switching does not rebuild chart/news content.

## Package layout

```text
src/theme/
  contract.ts                   Host requirements and registration validation
  token-names.ts                Required semantic property names
  registry.ts                   Reviewed, bundled package registration
  components.tsx                Default native React presentation adapters
  preferences.ts                Saved preference migration and application
  ThemeProvider.tsx             React state and subscription lifecycle
  plugins/
    default-tokens.ts           Existing compatibility baseline
    oneui|glass|fluent|material|carbon/
      tokens.ts                 Complete mode values preserving current visuals
      styles.css                Family-scoped effects
    momentum/
      index.ts                  Manifest, official asset imports, mode classes
      tokens.ts                 Semantic mapping onto official token names
      components.tsx            Local React button and popup-surface adapters
      styles.css                Scoped interaction/focus/elevation treatment
```

The five compatibility themes retain their existing values and effects. Their component-library alternatives are documented in [React component candidates](react-component-candidates.md); they have not been installed or applied.

## Momentum implementation

The saved identity stays `webex`, with label **Cisco Momentum** and plugin version **1.0.0**. It consumes pinned `@momentum-design/tokens` **0.18.0** and `@momentum-design/fonts` **0.2.6**. Official stable Webex light/dark or high-contrast classes supply colors and dimensions; the plugin maps the app's intent onto those semantic properties rather than maintaining copied hex palettes.

Typography, motion, effects, and elevation use their separate upstream utility classes. Inter is bundled as a WOFF2 asset and exposed through the upstream Momentum font declaration. No remote fonts are fetched. Cards use solid readable surfaces; upstream elevation `drop-shadow(...)` values are used as CSS filters on overlays, not invalid box shadows. Focus and interaction states use their corresponding semantic tokens. Reduced motion removes nonessential transitions and animation; forced colors receives the upstream contrast classes plus system focus/border treatment.

`MomentumButton` and `MomentumMenuSurface` are **local React adapters**, not Cisco's official Web Component wrappers. The official `@momentum-design/components/react` suite remains a candidate pending a separate integration decision. The plugin does not adopt Cisco branding assets or claim app-wide Momentum accessibility certification.

See [Momentum source review](momentum-source-review.md) for the site coverage inventory, exact imports, contradictory documentation notes, and source links. Redistributed license notices for Momentum MIT and Inter OFL ship in `public/notices/` and therefore in the extension package.

## Compatibility checks

Keep regression coverage focused on saved IDs/appearance migrations, complete contract validation, duplicate rejection, vendor-class/token cleanup, React wrapper compatibility, and real upstream token existence in every mode. Run `npm run check`, `npm test`, and `npm run zip`. A token package upgrade also requires comparing light/dark, focused, selected, hover/pressed, disabled, loading/error, reduced-motion, and forced-colors states in the built extension.

The broad existing dashboard's keyboard, drag alternatives, screen-reader behavior, and 320px reflow still require future UX work. Using this plugin does not automatically fix those unrelated application behaviors.
