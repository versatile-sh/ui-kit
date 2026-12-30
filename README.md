# ui-kit

The shared look of every Versatile website: tokens, styles, React parts, clay objects and icons. The parts are the
browser's own controls with our look. Only what opens over the page is built on UI SDK.
A site copies the kit into its own tree. Nothing is published to a registry and nothing is loaded at run time
from somewhere else.

## Take it into a site

1. Write `<site>/kit.config.json`:

   ```json
   {
     "to": "app/kit",
     "bundler": "vite",
     "docs": true,
     "clay": ["platypus", "unplugged"],
     "icons": ["book-open"]
   }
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
8. With Vite, keep the pictures out of the scripts:
   `build: { assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined) }`.
9. Add `node app/kit/verify.mjs` to the site's check. It fails when the copy was edited, or has a file more or less.

Never edit the copy. A change goes here and is synced again. What only one site needs goes in that site's own CSS.

## Parts

| From            | Parts                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| `kit`           | `SiteHeader` `SiteFooter` `Phrase` `Family` `SkipLink` `NotFound`                                     |
| `kit`           | `PageHead` `Part` `Card` `Facts` `Fold`                                                               |
| `kit`           | `Button` `RoundButton` `Command` `Output` `CopyButton` `useCopy` `KitLink` `LinkProvider`             |
| `kit`           | `ThemeSwitch` `switchTheme` `useDark` `themeScript` `LanguageSwitch`                                  |
| `kit`           | `Badge` `Lines` `Marked` `Underlined` `FirstWords` `Wordmark` `Clay` `Icon` `playOnce` `cx` `vars`    |
| `kit/form`      | `TextField` `TextArea` `Select` `Switch` `Check`                                                      |
| `kit/popups`    | `Dialog` `Menu` `Tip`                                                                                 |
| `kit/segmented` | `Segmented` `Panes`                                                                                   |
| `kit/slider`    | `Slider`                                                                                              |
| `kit/docs/*`    | `DocsMenu` `SearchButton` `SearchGate` `codeTheme`                                                    |

Some looks are only a class: `k-site` around a page keeps the footer at the bottom of a short one, `k-wide` and
`k-page` are the two widths, `k-rows` with `k-row` is a list that leads somewhere, `k-link` is a link in a sentence.

A page pays for what it shows. Fields, switches, sliders and segments are native, 0.5 to 2 kB each beside the icons.
The select and the slider bring their own style sheets with them; every other look is in `styles/index.css`.
`Dialog`, `Menu`, `Tip` and the menu of the phone fetch UI SDK when somebody reaches for them, by pointer or by
keyboard. A fetch that fails closes the popup again and leaves the page alone.

`bun run gallery` shows every part with its name, in both themes and the three accents, on port 7820. Choose
from there before writing a component.

## Rules of the look

- White and quiet. Light is the default, dark is black. No glow, gradient text or decorative shadow.
- One large thin sentence, then space. No label above a title, no section numbers, no all caps.
- One main button in a view. Everything else is quiet.
- The accent marks and does not colour. As text on white it is `--accent-ink`. Green, yellow and red are results:
  `--good` is the fill, `--good-ink` the words on it, `--good-mark` a bar, a dot or a line. `--wait` and `--bad`
  have the same three.
- Three round corners and one small one: `--round-window` over the page, `--round-card`, `--round-control`,
  `--round-item` inside a list, `--round-mark`, `--round-key`. A small box keeps the shape and takes less of it.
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
3. A lime piece for a violet site: `bun bin/tint.ts <name>` (needs ImageMagick) writes `<name>-violet.webp` and
   `<name>-violet-tiny.webp`. Grey, cream, pink and black stay as they are. Run it again when the lime one changes.
4. Name it in the `clay` list of the sites that use it and sync them.

## Make a share card

`bun bin/card.ts [name …]` draws the picture a shared link shows, from the words and the clay scenes in `cards/`. The
steps for a new one, with the text for its scene, are in [`cards/README.md`](cards/README.md).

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

`bun run walk` drives the gallery in Chromium by mouse, keyboard and touch: the gliding thumb, the list, the focus
that comes back, the second press on a menu, a fetch that fails. Start the gallery first.

What neither sees: whether it looks right, forced colours and a screen reader. Look at those yourself.

## Clone it

The pictures and the fonts are in [Git LFS](https://git-lfs.com). Install it before you clone, or run `git lfs install && git lfs pull` afterwards.

## Licence

[MIT](LICENSE). The fonts keep their own licence, the SIL Open Font License, beside them in [`kit/fonts`](kit/fonts).
