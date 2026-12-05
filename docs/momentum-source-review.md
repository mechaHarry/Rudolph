# Cisco Momentum source review

Reviewed 2026-11-04 for Rudolph's modular theme plugin. This is a public-source integration review, not a claim that the entire app implements or has been certified against Momentum's accessibility contract.

## Decision and scope

Use the official `@momentum-design/tokens` **0.18.0** and `@momentum-design/fonts` **0.2.6** packages as the Momentum plugin's visual source. Keep the persisted `webex` theme ID so existing preferences continue to select Cisco Momentum. Keep application state, data requests, chart rendering, widget positions, and external-link validation outside the theme package.

The plugin's internal React adapters remain application components styled by Momentum tokens. They are **not** the official Momentum React component wrappers. Full replacement by the official `@momentum-design/components` **0.142.7** wrappers is a separately reviewable candidate: the published package requires Node.js 24 or newer, while Rudolph currently supports Node.js 22.12 or newer. The official implementation uses Lit Web Components, with generated React adapters exposed through `@momentum-design/components/react`; it is not a separate React-only component kit. These package versions and export paths were checked against the public npm registry and published archives. The repository's source manifests use development version `0.0.0`, so they cannot establish published versions. [Official package overview](https://github.com/momentum-design/momentum-design), [component package manifest](https://github.com/momentum-design/momentum-design/blob/main/packages/components/package.json), [consumption guide](https://github.com/momentum-design/momentum-design/blob/main/CONSUMPTION.md).

## Coverage inventory

The survey followed all six top-level areas of [momentum.design](https://momentum.design/en/), then used the public repository's generated indexes to locate authoritative guidance. Every navigation area was surveyed; not every asset or interactive Storybook permutation was visually tested.

| Area | What was reviewed | Integration consequence |
|---|---|---|
| Foundations | Color, elevation, glass, motion, theming, typography | Consume semantic theme tokens; distinguish filter effects from shadows; load the actual typeface; reserve glass and animation for deliberate uses. |
| Guidelines | Accessibility, content guidelines, interaction patterns, internationalization, responsive design | Preserve native semantics, visible focus, keyboard operation, state feedback, reduced motion, text expansion, and product-owned responsive layout. |
| Tokens | Main index, font, elevation, effect, stable theme entrypoint, AAOS entrypoint, published CSS, build configuration, and dimension guidance | Verify emitted property names and mode classes against the pinned package. AAOS is a separate automotive namespace and is not suitable for this dashboard. |
| Assets | Icons, illustrations, brand-visual galleries; font, icon, illustration, animation, and brand-visual package guidance | A theme need not import thousands of assets. Use local assets deliberately; do not replace Rudolph's identity with Cisco logos. |
| Components | Storybook landing page and public story manifest; component knowledge index; detailed documentation for applicable primitives | Component adoption is a later UX decision. Charting and drag/resize behavior remain app-owned. |
| Skills | Momentum Concierge overview and knowledge-base organization | Use the public, co-located documentation as evidence; no skill installation, external issue creation, or repository modification was performed. |

The generated indexes contained **6 system-wide topics**, **13 package-level topics**, and **99 component topics**. The public Storybook manifest contained **650 entries across 110 distinct titles** when checked. Those are inventory counts, not assertions that every component state has been inspected. [Root index](https://github.com/momentum-design/momentum-design/blob/main/knowledge-base/index.root.json), [package index](https://github.com/momentum-design/momentum-design/blob/main/knowledge-base/index.packages.json), [component index](https://github.com/momentum-design/momentum-design/blob/main/knowledge-base/index.components.json), [Storybook manifest](https://momentum.design/storybook-static/index.json).

### Foundation and guideline sources

- [Color](https://momentum.design/en/foundations/color/): semantic intent and interaction-state selection, including neutral, sentiment, outline, focus, and inverted colors.
- [Theming](https://momentum.design/en/foundations/theming/): stable light/dark, high contrast, accent overlays, exact runtime classes, and complete token coverage.
- [Typography](https://momentum.design/en/foundations/typography/): Inter/Momentum, body and heading roles, and composable type styles.
- [Elevation](https://momentum.design/en/foundations/elevation/): four levels, restrained surface depth, and increased prominence for overlays.
- [Glass](https://momentum.design/en/foundations/glass/): material and blur pairing, with explicit legibility checks.
- [Motion](https://momentum.design/en/foundations/motion/): duration/easing roles, named transition recipes, and reduced-motion behavior.
- [Accessibility](https://momentum.design/en/guidelines/accessibility/): WCAG 2.2 AA target, consumer responsibilities, contrast, focus, target size, zoom, and non-drag alternatives.
- [Interaction patterns](https://momentum.design/en/guidelines/interaction-patterns/): activation, composite keyboard models, overlay dismissal, loading, empty states, and errors.
- [Content guidelines](https://momentum.design/en/guidelines/content-guidelines/): action-oriented labels, sentence case, readable errors, and localization-friendly writing.
- [Internationalization](https://momentum.design/en/guidelines/internationalization/): logical layout properties, RTL behavior, text expansion, and locale-aware formatting.
- [Responsive design](https://momentum.design/en/guidelines/responsive-design/): product-owned layout and breakpoints, optional responsive context, overlay fit, and reflow.

## Verified token imports and selectors

These paths were inspected in the **published 0.18.0 archive**, rather than inferred from token names:

| Package import suffix under `@momentum-design/tokens/` | Selector that supplies the properties |
|---|---|
| `dist/css/theme/webex/light-stable.css` | `.mds-theme-stable-lightWebex` |
| `dist/css/theme/webex/dark-stable.css` | `.mds-theme-stable-darkWebex` |
| `dist/css/theme/webex/hc-light-stable.css` | `.mds-theme-stable-hcLightWebex` |
| `dist/css/theme/webex/hc-dark-stable.css` | `.mds-theme-stable-hcDarkWebex` |
| `dist/css/typography/complete.css` | `.mds-typography` |
| `dist/css/elevation/complete.css` | `.mds-elevation` |
| `dist/css/effect/complete.css` | `.mds-effect` |
| `dist/css/motion/complete.css` | `.mds-motion` |
| `dist/css/motion/animation.css` | `.mds-animation` |

Import only the resource categories the plugin consumes. An imported stylesheet alone does not activate its variables; the exact matching class must be present on the theme root. Elevation, typography, effect, and motion classes are independent from the light/dark selector. The upstream provider applies classes and context; it does not make missing stylesheets appear. [Token build configuration](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/tokens/config/tokens/core.json), [typography build configuration](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/tokens/config/tokens/typography.json), [official theme provider guidance](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/themeprovider/knowledge-base/themeprovider.component.md).

The source font import is `@momentum-design/fonts/dist/css/fonts.css`. It registers the `Momentum` family using `Inter.var.woff2`, includes `font-display: swap`, supports variable weights, and retains the approved `ss02` feature. WXT/Vite should emit the referenced WOFF2 asset locally. Do not add a remote font CDN or rely on Inter being installed on the user's computer. [Font package guidance](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/fonts/knowledge-base/fonts.md).

### Semantic mapping guide

The following are mappings for a product adapter, not a new upstream token namespace. Every Momentum name below exists in the pinned published CSS.

| Product intent | Momentum property |
|---|---|
| Page canvas | `--mds-color-theme-background-solid-primary-normal` |
| Content surface | `--mds-color-theme-background-solid-secondary-normal` |
| Raised/nested surface | `--mds-color-theme-background-solid-tertiary-normal` |
| Primary text and normal icons | `--mds-color-theme-text-primary-normal` |
| Supporting copy | `--mds-color-theme-text-secondary-normal` |
| Accent text | `--mds-color-theme-text-accent-normal` |
| Positive / negative / warning data | `--mds-color-theme-text-success-normal`, `--mds-color-theme-text-error-normal`, `--mds-color-theme-text-warning-normal` |
| General outline / input outline | `--mds-color-theme-outline-primary-normal`, `--mds-color-theme-outline-input-normal` |
| Neutral hover layer | `--mds-color-theme-background-primary-hover` |
| Primary button fill | `--mds-color-theme-button-primary-normal` |
| Selected secondary button fill | `--mds-color-theme-button-secondary-active-normal` |
| Focus separation, ring, and outer glow | `--mds-color-theme-focus-default-0`, `--mds-color-theme-focus-default-1`, `--mds-color-theme-focus-default-2` |
| Font stack | `--mds-font-family-primary` |
| Default body size / line height | `--mds-font-apps-body-midsize-regular-font-size`, `--mds-font-apps-body-midsize-regular-line-height` |
| Compact metadata size | `--mds-font-apps-body-small-regular-font-size` |
| Compact gap / standard gap | `--mds-spacing-theme-gap-xs`, `--mds-spacing-theme-gap-sm` |
| Standard vertical / horizontal control padding | `--mds-spacing-theme-pad-v-xs`, `--mds-spacing-theme-pad-h-sm` |
| Compact / normal / prominent corner rounding | `--mds-radius-theme-xs`, `--mds-radius-theme-sm`, `--mds-radius-theme-md` |
| Standard border width | `--mds-border-theme-default` |
| Fast / normal transition duration | `--mds-motion-duration-fast`, `--mds-motion-duration-normal` |
| Standard easing | `--mds-motion-easing-standard` |

A positive financial change can use a success-colored token as the app's positive-data convention, but retain the sign and text label; color alone must not communicate direction. A selected primary button needs its matching contrasting foreground, rather than reusing the ordinary canvas text indiscriminately. Chart styling must read the resolved semantic values after theme changes. [Color intent](https://momentum.design/en/foundations/color/).

### Integration traps

1. **Elevation is a filter.** In 0.18.0, `--mds-elevation-*` resolves to `drop-shadow(...)`. Assigning it to `box-shadow` is invalid CSS. Use `filter` on the intended overlay or use no legacy shadow; do not mislabel a hand-authored approximation as the upstream elevation token.
2. **Dimensions use relative units.** Standard radius is `0.5rem` and a compact gap is `0.5rem`. The legacy chart/grid bridge must resolve them to CSS pixels before doing numeric arithmetic; `parseInt('0.5rem')` incorrectly produces zero.
3. **Circle and pill differ.** `--mds-radius-theme-full` is `50%`, intended for circles. A wide pill needs a product/component-appropriate capsule radius.
4. **The docs have a dimension inconsistency.** The responsive page says spacing tokens are not supplied, while the newer [dimension topic](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/tokens/knowledge-base/dimension.md), source JSON, and published archive do supply semantic spacing, border, radius, and size tokens. The plugin uses the verified package contract; the page does remain correct that page layout and breakpoints belong to the product.
5. **High contrast is a separate mode.** Do not infer it from a blue accent or brighten a dark palette. Use the emitted high-contrast class when the product resolves contrast preference, and preserve operating-system forced colors.
6. **Style ownership must be explicit.** Apply and remove only plugin-owned classes and properties. Body-mounted overlays and tooltips must inherit the same theme root. Switching a theme must not remount or cancel data work.

## Candidate component mapping

These are **future component-adoption candidates**, not components installed or substituted by the token plugin. Export names were checked in `@momentum-design/components` 0.142.7's generated React index; some topic examples use inconsistent capitalization.

| Rudolph area | Official React candidate | Fit or constraint |
|---|---|---|
| Header and widget actions | `Button`, `ButtonGroup`, `Tooltip` | Use action buttons for actions; icon-only buttons need names. Tooltip content stays short and non-interactive. |
| Appearance selection | `RadioGroup`, `Radio` | Appropriate single-choice semantics for Auto/Light/Dark; a toggle is not a three-way selector. |
| Theme chooser with richer settings | `Popover` plus selection controls | Mixed forms belong in a generic interactive popover, not a menu. Preserve dismissal and focus-return behavior. |
| Widget action list | `MenuPopover`, `MenuItem`, `MenuSection` | Command menus provide their own arrow-key and focus model. |
| Bookmark folders | `MenuPopover`, `MenuItem`, `MenuItemRadio` only where selection is real | Nested submenus fit folders. Bookmark destinations must preserve actual anchor semantics and safe external-link handling; do not turn navigation into an action-only control. |
| Ticker selection | `Combobox`, `SelectListBox`, `Option` | Remote filtering is supported. Use the required listbox wrapper and unique option values. Keep loading/debounce/backoff in the app. |
| News list | `List`, `ListItem` or real anchor composition | A scrolling news row should not automatically become a heavyweight card. Retain timestamps, external-link semantics, and image fallbacks. |
| Chart widget shell | `Card`, `Text`, icon-only `Button` | Card is a presentation container, not a charting engine or drag/resize grid. Check its minimum widths against the dashboard. |
| Loading regions | `Skeleton` | Match final dimensions; announce loading in a sibling region because the skeleton itself is hidden from assistive technology. |

Detailed sources: [button](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/button/knowledge-base/button.component.md), [popover](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/popover/knowledge-base/popover.component.md), [menu popover](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/menupopover/knowledge-base/menupopover.component.md), [menu item](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/menuitem/knowledge-base/menuitem.component.md), [combobox](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/combobox/knowledge-base/combobox.component.md), [radio group](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/radiogroup/knowledge-base/radiogroup.component.md), [card](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/card/knowledge-base/card.component.md), [text](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/text/knowledge-base/text.component.md), [tooltip](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/tooltip/knowledge-base/tooltip.component.md), [skeleton](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/skeleton/knowledge-base/skeleton.component.md).

Do not use `Searchpopover` for a ticker value selection just because the control contains search text. Its guidance distinguishes independently actionable search results from a list being filtered to one selected value; the latter belongs to `Combobox`. [Searchpopover guidance](https://github.com/momentum-design/momentum-design/blob/main/packages/components/src/components/searchpopover/knowledge-base/searchpopover.component.md).

## Assets, notices, and distribution

The asset galleries include thousands of icons and illustrations; none is required just to establish the theme. The public sources distinguish monochrome control icons, narrative illustrations, animated Lottie/SVG artwork, and logos/product imagery. Keep the product's own identity and avoid adding unrelated branded assets. [Icons](https://momentum.design/en/tokens/icons/), [illustrations](https://momentum.design/en/tokens/illustrations/), [brand visuals](https://momentum.design/en/tokens/brand-visuals/), [animation guidance](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/animations/knowledge-base/animations.md).

Momentum's repository and the token/font package-specific license files identify MIT licensing for its software. The pinned npm archives do not carry those license files. Inter's original upstream font license is SIL Open Font License 1.1; its font redistribution terms should not be replaced by the repository-wide MIT notice. Ship both applicable notices with the built extension, keeping the font unchanged. This is a source/notice inventory, not a legal opinion or a claim that a design-system theme permits using Cisco trademarks. [Momentum MIT license](https://github.com/momentum-design/momentum-design/blob/main/LICENSE), [token package license](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/tokens/LICENSE.md), [font package license](https://github.com/momentum-design/momentum-design/blob/main/packages/assets/fonts/LICENSE.md), [Inter OFL](https://github.com/rsms/inter/blob/master/LICENSE.txt).

## Known limits

- The public stable-theme token page exceeded the web reader's response-size limit. Exact token values, names, selectors, and imports were verified against the pinned npm archive and upstream build configuration instead.
- Storybook is client-rendered. Its landing page and story manifest were inspected; the report does not claim a visual or assistive-technology pass across its 650 entries.
- Component-specific documentation was read deeply for the Rudolph mappings above; the remaining component index was surveyed rather than every component behavior being tested.
- Asset galleries were surveyed by category. Thousands of individual glyphs and illustrations were not exhaustively inspected or downloaded.
- Full WCAG conformance requires testing the composed application. A valid token mapping or official component dependency alone does not establish conformance.
- Canonical guidance, generated website pages, and a published package may differ in freshness. Concrete implementation decisions here prefer the pinned distributable and the narrowest authoritative topic, with discrepancies recorded above.
