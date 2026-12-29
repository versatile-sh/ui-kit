# ui-kit

The shared look of every Versatile website: tokens, styles, React parts built on UI SDK, clay objects and icons.
A site copies the kit into its own tree. Nothing is published to a registry and nothing is loaded at run time
from somewhere else.

## Take it into a site

1. Write `<site>/kit.config.json`:

   ```json
   { "to": "app/kit", "bundler": "vite", "docs": true, "clay": ["platypus", "unplugged"], "icons": ["book-open"] }
   ```

   `bundler` is `vite` or `next`. `docs` is only for a site on Fumadocs. Clay names are the files of `clay/`,
   icon names are in `bin/icons.ts`. An unknown name is refused before anything is written.
2. `bun <ui-kit>/bin/sync.ts <site folder>`
3. Depend on `@ui-sdk/core` and `@ui-sdk/react`, both `0.1.0-beta.26`.
4. Load the styles in this order:

   ```css
   @layer ui-sdk, theme, base, kit, components, utilities;
   @import '@ui-sdk/core/layer.css';
   @import './kit/styles/index.css';
   @import './kit/styles/tailwind.css'; /* only with Tailwind */
   @import './kit/docs/docs.css'; /* only with docs */
   ```

5. In the head: `<meta name="theme-color" content="#f8f8f9">`, then `themeScript` inline.
6. `<html data-product="mitoshi|bench|setsuzoku">` picks the accent. Without it the accent is lime.
7. One `LinkProvider` at the root, with the link of the site's router.
8. Add `node app/kit/verify.mjs` to the site's check. It fails when the copy was edited, or has a file more or less.

Never edit the copy. A change goes here and is synced again. What only one site needs goes in that site's own CSS.

## Parts

| From | Parts |
| --- | --- |
| `kit` | `SiteHeader` `SiteFooter` `Phrase` `Family` `PageHead` `Part` `Card` `Facts` `Fold` |
| `kit` | `Button` `RoundButton` `Command` `CopyButton` `ThemeSwitch` `LanguageSwitch` `KitLink` `LinkProvider` |
| `kit` | `Badge` `Marked` `Underlined` `FirstWords` `Wordmark` `Clay` `Icon` `playOnce` `cx` `vars` |
| `kit/form` | `TextField` `TextArea` `Select` `Switch` `Check` |
| `kit/popups` | `Dialog` `Menu` `Tip` |
| `kit/segmented` | `Segmented` `Panes` |
| `kit/slider` | `Slider` |
| `kit/docs/*` | `DocsMenu`, the search dialog, `codeTheme` |

`bun run gallery` shows every part with its name, in both themes and the three accents, on port 7820. Choose
from there before writing a component.

## Rules of the look

- White and quiet. Light is the default, dark is black. No glow, gradient text or decorative shadow.
- One large thin sentence, then space. No label above a title, no section numbers, no all caps.
- One main button in a view. Everything else is quiet.
- The accent marks and does not colour. As text on white it is `--accent-ink`. Green, yellow and red are results.
- Three round corners and one small one: `--round-card`, `--round-control`, `--round-mark`, `--round-key`.
- Colour, type size and corner come from `kit/styles/tokens.css` and from nowhere else.
- Motion answers a touch, 0.12 to 0.3 s, transform and opacity. Everything works with reduced motion and without
  a script.
- One large clay piece on a first screen, then one small piece every two or three sections. A piece means
  something there, is never cropped and is never twice on a page.
- Plain words, short sentences, the same meaning in every language.

## Add a clay piece

1. Put `clay/<name>.webp` and `clay/<name>-tiny.webp` (168 px) in `clay/`. Both must be WebP with transparency
   in the extended format (`VP8X`), because the sync reads the size from the header.
2. Look at it in the gallery, on white and on black.
3. Name it in the `clay` list of the sites that use it and sync them.

## Add an icon

Add its Phosphor name to the list in `bin/icons.ts`, run `bun bin/icons.ts`, and name it in the `icons` list of the
site. A part of the kit that shows a new drawing by itself also needs it in `OWN` of `bin/sync.ts`.

## Release a change to the sites

1. Change the kit, look at it in the gallery, run `bun run check`.
2. Raise `version` in `package.json` and commit.
3. In each site: `bun <ui-kit>/bin/sync.ts <site>`, run the site's check, look at its pages, commit the copy.

## Check

`bun run check` is types, lint, format and tests. The tests read the style sheets for contrast (text 4.5:1, field edges and focus ring 3:1, every accent,
both themes), undefined tokens and unused classes; they run the sync in a temporary folder, drive the parts in
happy-dom and hold the compressed size under a budget (`test/size.test.ts`).

What they do not see: layout, real focus trapping, forced colours, touch and motion. Look at those in a browser.
