import { chromium } from 'playwright-core'

/** Drives the parts of the gallery in a real browser, by mouse, keyboard and touch: `bun run walk [address]`. */
const url = process.argv[2] ?? 'http://127.0.0.1:7820/'
const browser = await chromium.launch({ executablePath: process.env['CHROMIUM'] ?? '/usr/bin/chromium' })
const wrong: string[] = []
const say = (name: string, right: boolean, more = '') => {
  console.log(right ? 'ok   ' : 'WRONG', name, more)
  if (!right) wrong.push(name)
}

async function desktop() {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  page.setDefaultTimeout(6000)
  const errors: string[] = []
  page.on(
    'console',
    (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text().slice(0, 220)),
  )
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 220)))
  const fetched: string[] = []
  page.on(
    'request',
    (request) =>
      /ui-sdk_react|dialog-window|menu-list|tip-words|header-sheet/.test(request.url()) &&
      fetched.push(request.url()),
  )
  await page.goto(url, { waitUntil: 'networkidle' })
  say('no UI SDK before a touch', fetched.length === 0, fetched.slice(0, 6).join(' '))

  const folded = page.locator('[data-long=folded]')
  await folded.scrollIntoViewIfNeeded()
  await folded.getByRole('link', { name: 'PT, Português' }).click()
  say(
    'a header without its ways shows the rest, and changes the language in place',
    !(await folded.locator('.k-nav').isVisible()) &&
      !(await folded.locator('.k-menu-button').isVisible()) &&
      (await folded.getByRole('button', { name: 'Discord' }).isVisible()) &&
      (await folded.locator('.k-turner [aria-current]').innerText()) === 'PT' &&
      !page.url().includes('#pt'),
    page.url(),
  )

  const os = page.getByRole('radiogroup', { name: 'System' })
  const thumb = () =>
    os.evaluate((node) => {
      const style = getComputedStyle(node, '::before')
      const chosen = node.querySelector<HTMLElement>('label:has(:checked)')!
      return {
        left: style.left,
        right: style.right,
        width: style.width,
        chosen: chosen.offsetLeft,
        of: chosen.offsetWidth,
        colour: style.backgroundColor,
      }
    })
  await os.scrollIntoViewIfNeeded()
  const before = await thumb()
  say(
    'the thumb lies under the chosen segment',
    Math.abs(parseFloat(before.left) - before.chosen) < 1 &&
      Math.abs(parseFloat(before.width) - before.of) < 1,
    JSON.stringify(before),
  )
  await os.evaluate((node: HTMLElement) =>
    node.addEventListener('transitionrun', ({ propertyName, pseudoElement }) => {
      if (pseudoElement === '::before')
        node.dataset['glides'] = `${node.dataset['glides'] ?? ''} ${propertyName}`
    }),
  )
  await os.getByRole('radio', { name: 'Linux' }).focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(500)
  const after = await thumb()
  say('the arrow key chooses the next', await os.getByRole('radio', { name: 'macOS' }).isChecked())
  const glides = (await os.getAttribute('data-glides')) ?? ''
  say(
    'the thumb glides',
    glides.includes('left') && parseFloat(before.left) < parseFloat(after.left),
    `${before.left} ${after.left}, by${glides}`,
  )
  say('the thumb arrives', Math.abs(parseFloat(after.left) - after.chosen) < 1, JSON.stringify(after))
  await os.getByText('Windows').click()
  say('a press chooses', await os.getByRole('radio', { name: 'Windows' }).isChecked())
  await page.waitForTimeout(350)
  const lines = await page.getByRole('radiogroup', { name: 'Where it runs' }).evaluate((node) => {
    const [first, , last] = [...node.querySelectorAll<HTMLElement>('label')]
    return { first: first!.offsetTop, last: last!.offsetTop, thumb: getComputedStyle(node, '::before').top }
  })
  say(
    'segments that do not fit take a second line, and the thumb goes there',
    lines.last > lines.first && Math.abs(parseFloat(lines.thumb) - lines.last) < 1,
    JSON.stringify(lines),
  )

  const tabs = page.getByRole('tablist', { name: 'How to install' })
  await tabs.getByRole('tab', { name: 'Go' }).focus()
  await page.keyboard.press('ArrowRight')
  say(
    'the arrow key opens the next pane',
    (await tabs.getByRole('tab', { name: 'Homebrew' }).getAttribute('aria-selected')) === 'true',
  )
  say('only one pane shows', (await page.locator('.k-pane:visible').count()) === 1)

  const team = page.getByRole('combobox', { name: 'Team' })
  await team.scrollIntoViewIfNeeded()
  await team.click()
  await page.waitForTimeout(300)
  say('the list opens', await team.evaluate((node) => node.matches(':open')))
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  say('the list chooses by keyboard', (await team.inputValue()) === '50', await team.inputValue())
  say(
    'the list closes and keeps the focus',
    await team.evaluate((node) => !node.matches(':open') && document.activeElement === node),
  )

  const voice = page.getByRole('switch', { name: 'Clean my voice' })
  const was = await voice.isChecked()
  await page.getByText('Clean my voice').click()
  say('the label turns the switch', (await voice.isChecked()) === !was)
  await voice.focus()
  await page.keyboard.press('Space')
  say('the space bar turns it back', (await voice.isChecked()) === was)
  await page.getByRole('checkbox', { name: 'Remember me here' }).click()
  say('the box answers', !(await page.getByRole('checkbox', { name: 'Remember me here' }).isChecked()))

  const people = page.getByRole('slider', { name: 'People' })
  await people.focus()
  await page.keyboard.press('ArrowRight')
  say('the slider moves by one step', (await people.inputValue()) === '25', await people.inputValue())
  await page.keyboard.press('End')
  say('and to its end', (await people.inputValue()) === '50')

  const dialogTrigger = page
    .locator(
      '#popups ~ * button[aria-haspopup=dialog], section[aria-labelledby=popups] button[aria-haspopup=dialog]',
    )
    .first()
  await dialogTrigger.scrollIntoViewIfNeeded()
  await dialogTrigger.click()
  await page.getByRole('dialog').waitFor()
  say(
    'the dialog takes the focus',
    await page.getByRole('dialog').evaluate((node) => node.contains(document.activeElement)),
  )
  await page.waitForTimeout(350)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(450)
  say(
    'Escape closes it and gives the focus back',
    (await page.getByRole('dialog').count()) === 0 &&
      (await dialogTrigger.evaluate((node) => document.activeElement === node)),
  )

  const menuTrigger = page.locator('section[aria-labelledby=popups] button[aria-haspopup=menu]').first()
  await menuTrigger.click()
  await page.getByRole('menu').waitFor()
  await page.waitForTimeout(300)
  const box = (await menuTrigger.boundingBox())!
  const list = (await page.getByRole('menu').boundingBox())!
  say(
    'the menu opens under its button',
    Math.abs(list.x - box.x) < 2 && list.y >= box.y + box.height,
    JSON.stringify([box, list]),
  )
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(450)
  say(
    'a second press closes it',
    (await page.getByRole('menu').count()) === 0 &&
      (await menuTrigger.getAttribute('aria-expanded')) === 'false',
  )
  await menuTrigger.focus()
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(350)
  say(
    'the arrow up opens at the last item',
    await page
      .getByRole('menuitem')
      .last()
      .evaluate((node) => document.activeElement === node || node.hasAttribute('data-highlighted')),
  )
  await page.keyboard.press('Escape')
  await page.waitForTimeout(350)
  say(
    'Escape gives the focus back to its button',
    await menuTrigger.evaluate((node) => document.activeElement === node),
  )

  const tipped = page.locator('section[aria-labelledby=popups] button[title=""]').first()
  await tipped.hover()
  await page.waitForTimeout(200)
  const early = await page.getByRole('tooltip').count()
  await page.getByRole('tooltip').waitFor()
  await page.waitForTimeout(250)
  say('the tip waits, then shows', early === 0, await page.getByRole('tooltip').innerText())
  await page.mouse.move(5, 500)
  await page.waitForTimeout(350)
  say('and leaves', (await page.getByRole('tooltip').count()) === 0)
  await tipped.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await page.waitForTimeout(400)
  say('the tip shows on the keyboard', (await page.getByRole('tooltip').count()) === 1)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  say('Escape hides it', (await page.getByRole('tooltip').count()) === 0)
  say('no errors in the console', errors.length === 0, [...new Set(errors)].slice(0, 4).join(' | '))
}

/** A hand that trembles just inside an edge: the button may not run away from it, and a slow press there arrives. */
async function edges() {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  page.setDefaultTimeout(6000)
  await page.goto(url, { waitUntil: 'networkidle' })
  const shown = page.locator('section[aria-labelledby=buttons]')
  const controls = {
    Save: shown.getByRole('button', { name: 'Save' }).first(),
    'Read the docs': shown.getByRole('button', { name: 'Read the docs' }).first(),
    Close: shown.getByRole('button', { name: 'Close' }).first(),
    'A way of the header': page.locator('.k-nav-link').first(),
  }
  for (const [name, button] of Object.entries(controls)) {
    await button.evaluate((node: HTMLElement) => {
      node.scrollIntoView({ block: 'center' })
      node.addEventListener('click', () => (node.dataset['clicked'] = 'yes'))
    })
    const { x, y, width, height } = (await button.boundingBox())!
    const lip = name === 'Save' ? 4 : 0
    const places = {
      '1 px in at the top': [x + width / 2, y + 1],
      '3 px in at the top': [x + width / 2, y + 3],
      '1 px in at the foot': [x + width / 2, y + height + lip - 1],
      '1 px in at the left': [x + 1, y + height / 2],
      '1 px in at the right': [x + width - 1, y + height / 2],
    } as const
    for (const [place, [left, top]] of Object.entries(places)) {
      await page.mouse.move(5, 5)
      await page.waitForTimeout(250)
      await button.evaluate((node: HTMLElement) => delete node.dataset['clicked'])
      const along = place.endsWith('left') || place.endsWith('right') ? [0, 1] : [1, 0]
      const under: boolean[] = []
      for (let step = 0; step < 12; step++) {
        await page.mouse.move(left + (step % 2) * along[0]!, top + (step % 2) * along[1]!)
        await page.waitForTimeout(40)
        under.push(await button.evaluate((node) => node.matches(':hover')))
      }
      const fled = under.filter((is) => !is).length
      await page.mouse.down()
      await page.waitForTimeout(200)
      await page.mouse.up()
      const clicked = (await button.getAttribute('data-clicked')) === 'yes'
      say(
        `${name}: ${place}`,
        fled === 0 && clicked,
        `away in ${fled} of 12 moves, the click ${clicked ? 'arrived' : 'was lost'}`,
      )
    }
  }
}

/** What happens first on a page: the keyboard skips the header, and a command is copied. */
async function arriving() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.keyboard.press('Tab')
  const skip = page.locator('.k-skip')
  const shown = await skip.evaluate(
    (node) => node === document.activeElement && node.getBoundingClientRect().top >= 0,
  )
  await page.keyboard.press('Enter')
  say(
    'the first Tab shows the way past the header',
    shown && (await page.locator('#main').evaluate((node) => node === document.activeElement)),
  )

  const copy = page.getByRole('button', { name: 'Copy the name' })
  await copy.click()
  await page.waitForTimeout(100)
  say(
    'the copy arrives and shows its check',
    (await copy.getAttribute('data-state')) === 'copied' &&
      (await page.evaluate(() => navigator.clipboard.readText())) === 'versatile',
  )
  await page.waitForTimeout(1700)
  say('and the button goes quiet again', (await copy.getAttribute('data-state')) === 'idle')
  const refused = page.getByRole('button', { name: 'Copy it, refused' })
  await refused.click()
  await page.waitForTimeout(100)
  const note = await refused.evaluate((node) => {
    const { content, position, width } = getComputedStyle(node, '::before')
    return { content, position, wide: parseFloat(width) }
  })
  say(
    'a refusal stands over its button',
    note.content.includes('Could not copy') && note.position === 'absolute' && note.wide > 80,
    JSON.stringify(note),
  )
}

async function still() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
  await page.goto(url, { waitUntil: 'networkidle' })
  const boxes = await page
    .locator('.k-clay[data-square]')
    .evaluateAll((nodes) => nodes.map((node) => `${node.clientWidth} by ${node.clientHeight}`))
  say('pieces of different shapes take the same square', new Set(boxes).size === 1, boxes.join(', '))
  const row = page.locator('a.k-row').first()
  await row.scrollIntoViewIfNeeded()
  const look = () =>
    row.evaluate((node) => {
      const { height } = node.getBoundingClientRect()
      const line = getComputedStyle(node.querySelector('b')!).textDecorationLine
      return `${line} ${getComputedStyle(node.querySelector('svg')!).translate} ${height}`
    })
  const before = await look()
  await row.hover()
  await page.waitForTimeout(250)
  const pointed = await look()
  say(
    'a row: its title and its arrow answer the pointer, and nothing around them moves',
    before.replace('none none', 'underline 3px') === pointed,
    `${before}, then ${pointed}`,
  )
  await page.close()
}

async function phone() {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  await page.goto(url, { waitUntil: 'networkidle' })
  const cut = await page
    .locator('.k-segmented, .k-command > code')
    .evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).length)
  say('phone: every choice and every command shows in full', cut === 0, `${cut} cut`)
  const menu = page.locator('.k-menu-button').first()
  await menu.tap()
  await page.getByRole('dialog').waitFor()
  await page.waitForTimeout(400)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(450)
  say(
    'phone: the menu opens, closes and gives the focus back',
    (await page.getByRole('dialog').count()) === 0 &&
      (await menu.evaluate((node) => document.activeElement === node)),
  )
  const rest = page.locator('section[aria-labelledby=buttons]').getByRole('button', { name: 'Close' })
  const ground = () => rest.evaluate((node) => getComputedStyle(node).backgroundColor)
  const untouched = await ground()
  await rest.tap()
  await page.waitForTimeout(300)
  say('phone: a tap leaves no look of hover', (await ground()) === untouched, untouched)
  const actions = page.locator('section[aria-labelledby=popups] button[aria-haspopup=menu]').first()
  await actions.scrollIntoViewIfNeeded()
  await actions.tap()
  await page.getByRole('menu').waitFor()
  await page.waitForTimeout(350)
  await actions.tap({ force: true })
  await page.waitForTimeout(450)
  say('phone: a second tap closes the menu', (await page.getByRole('menu').count()) === 0)
  await context.route(/dialog-window/, (route) => route.abort())
  const again = await context.newPage()
  await again.goto(url, { waitUntil: 'networkidle' })
  const trigger = again.locator('section[aria-labelledby=popups] button[aria-haspopup=dialog]').first()
  await trigger.scrollIntoViewIfNeeded()
  await trigger.tap()
  await again.waitForTimeout(400)
  say(
    'a dialog that cannot be fetched leaves the page alone',
    (await trigger.getAttribute('aria-expanded')) === 'false' &&
      (await again.locator('h1').first().isVisible()),
  )
}

await Promise.all(
  [desktop(), phone(), edges(), arriving(), still()].map((run) =>
    run.catch((error: unknown) =>
      say('ran to its end', false, String(error).split('\n').slice(0, 3).join(' ')),
    ),
  ),
)
await browser.close()
console.log(wrong.length ? `${wrong.length} wrong` : 'all right')
process.exit(wrong.length ? 1 : 0)
