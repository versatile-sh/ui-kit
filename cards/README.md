# Share cards

The picture a shared link shows, 1200 x 630. Every site has one, from one template: words on the left, a clay scene on
a slab on the right, in the accent of the site.

- `cards.ts`: the words, the accent and the scene of each card.
- `<scene>.webp`: the clay scene, with a transparent background.
- `../bin/card.ts`: the template. `bun bin/card.ts [name …]` writes `cards/out/<name>.png` (needs Chromium; set
  `CHROMIUM` when it is not at `/usr/bin/chromium`). It makes a headline smaller until it fits.

## Add a card

1. Make the scene with an image tool that writes real transparency. Show it a piece of `clay/` first, so that it keeps
   the same clay, then use the text below.
2. `magick scene.png -trim +repage -resize 1080x1080 -quality 88 cards/<scene>.webp`
3. Add the card to `cards.ts` and run `bun bin/card.ts <name>`.
4. Look at the picture, then copy it into the site.

## The text for a scene

Say in two or three sentences what the scene shows: one main piece that tells what the product does, and few parts
that touch it. Then add:

```text
Studio photograph of a handmade modelling clay (plasticine) object, about 12 cm tall.
Material: matte, coloured all the way through, slightly waxy. Surfaces smoothed by hand, two or three discreet
fingerprints, small seams, pressed edges, thick rounded forms, slightly uneven.
Camera: product photography, 70 mm lens, 12 degrees above the object, the object turned about 20 degrees.
Everything in focus.
Light: one large softbox on the left at 45 degrees, white fill from the right. No hard highlight, no coloured light.
Colours: only charcoal #2b2b30, ivory white #f4f3ee and <accent>. No other colour.
Background: fully transparent with real alpha. No table, no floor, no scenery, no shadow outside the object.
Forbidden: gloss, glaze, plastic, metal, realistic glass, outlines, eyes or faces on things, floating particles, text,
letters, digits, logos, perfect geometry.
One compact scene: the pieces touch or overlap and read as one group with a clear main piece. The whole group is
visible, with about 4 percent of free space on every side. It has to read at a glance at 500 px wide.
```

The accents: bright lime `#c6f432`, soft violet `#9a78ff`, warm pink `#ff6f9c`.

The platypus always wears its hat.
