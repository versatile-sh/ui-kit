# ui-kit, for agents

- `kit/` is what the sites get. They copy it and never edit the copy, so a fix lands here.
- A value of colour, type size or corner that is not in `kit/styles/tokens.css` does not exist.
- Look in the gallery (`bun run gallery`) before adding a part. A new part or state gets an entry there and a test.
- `kit/drawings.ts` comes from `bin/icons.ts`, `gallery/phrase.ts` from `bin/phrase.ts`. Do not edit them by hand.
- The platypus keeps his hat on in every picture and movement. Nobody has ever seen his head.
- No new dependency in `package.json` without a reason a reviewer can check.
- What the browser has is used as it is: a field, a list, a range, a radio. UI SDK is only for what opens over the
  page, in a file of its own that `Later` fetches. Never import it from a part that shows at once.
- Run `bun run check` and `bun run walk` before saying something works, and look at the changed screens at 390 and 1440, light and dark.
- A size over budget is a finding. Do not raise the budget to pass.
- No inline comments. A short doc comment on an exported symbol, kept true.
