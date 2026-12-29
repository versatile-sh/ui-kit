import { describe, expect, mock, test } from 'bun:test'
import { act, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  Button,
  Command,
  CopyButton,
  Family,
  Fold,
  LanguageSwitch,
  Lines,
  LinkProvider,
  NotFound,
  Output,
  RoundButton,
  SiteHeader,
  SkipLink,
  ThemeSwitch,
  type LinkProps,
} from '../kit'
import { Check, Select, Switch, TextArea, TextField } from '../kit/form'
import { Dialog, Menu, Tip } from '../kit/popups'
import { Later } from '../kit/reach'
import { Panes, Segmented } from '../kit/segmented'
import { Slider } from '../kit/slider'
import { themeScript } from '../kit/theme'
import { all, appears, click, get, hasFocus, nameOf, press, render, settle, write } from './dom'

const happy = (window as unknown as { happyDOM: { setViewport(size: { width: number }): void } }).happyDOM
const Routed = ({ children, ...props }: LinkProps) => (
  <a data-routed="" {...props}>
    {children}
  </a>
)
const words = { menu: 'Menu', close: 'Close', theme: 'Switch the theme', code: 'Code' }
const items = [
  { value: '5', label: '5 people' },
  { value: '10', label: '10 people' },
]

describe('Button', () => {
  test('is a button that does not submit, or a link of the router', async () => {
    await render(
      <LinkProvider link={Routed}>
        <Button>Act</Button>
        <Button href="/docs">Inside</Button>
        <Button href="https://go.dev">Outside</Button>
      </LinkProvider>,
    )
    expect(get('button').getAttribute('type')).toBe('button')
    expect(get('a[href="/docs"]').hasAttribute('data-routed')).toBe(true)
    expect(get('a[href="https://go.dev"]').hasAttribute('data-routed')).toBe(false)
  })

  test('names a round button and hides its drawing', async () => {
    await render(<RoundButton icon="x" label="Close" />)
    expect(nameOf(get('button'))).toBe('Close')
    expect(get('svg').getAttribute('aria-hidden')).toBe('true')
  })
})

describe('Lines', () => {
  test('reads as one sentence and draws the stroke under the last line only', async () => {
    await render(
      <h1>
        <Lines of={['Run anywhere.', 'Be versatile.']} stroke />
      </h1>,
    )
    expect(get('h1').textContent?.trim()).toBe('Run anywhere. Be versatile.')
    expect(all('.k-underlined').map((mark) => mark.textContent)).toEqual(['Be versatile.'])
  })
})

describe('LanguageSwitch', () => {
  test('each language answers to the letters it shows', async () => {
    await render(
      <LanguageSwitch
        label="Language"
        tongues={[
          { href: '/', tag: 'en', name: 'English', short: 'EN', current: true },
          { href: '/pt', tag: 'pt-BR', name: 'Português', short: 'PT', current: false },
        ]}
      />,
    )
    const links = all('a')
    expect(links.map((link) => nameOf(link))).toEqual(['EN, English', 'PT, Português'])
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual(['true', null])
  })

  test('changes the language in place where a site asks for it, but a press for a new tab follows the link', async () => {
    const chosen = mock<(tag: string) => void>(() => undefined)
    await render(
      <LanguageSwitch
        label="Language"
        tongues={[{ href: '#pt', tag: 'pt-BR', name: 'Português', short: 'PT' }]}
        onSelect={chosen}
      />,
    )
    const kept = async (more: MouseEventInit) => {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...more })
      await act(async () => get('a').dispatchEvent(event))
      return event.defaultPrevented
    }
    expect(await kept({ ctrlKey: true })).toBe(false)
    expect(chosen).not.toHaveBeenCalled()
    expect(await kept({})).toBe(true)
    expect(chosen.mock.calls).toEqual([['pt-BR']])
  })
})

describe('Fold', () => {
  test('keeps its answer in the page without a script', () => {
    const html = renderToStaticMarkup(
      <Fold title="Question?" name="faq">
        <p>Answer.</p>
      </Fold>,
    )
    expect(html).toContain('<details class="k-fold" name="faq">')
    expect(html).toContain('<summary>Question?')
    expect(html).toContain('Answer.')
  })
})

describe('Segmented', () => {
  const Held = () => {
    const [value, setValue] = useState('a')
    return (
      <Segmented
        label="System"
        value={value}
        onChange={setValue}
        choices={[
          { value: 'a', label: 'Linux' },
          { value: 'b', label: 'macOS' },
        ]}
      />
    )
  }

  test('is a named group of radios that share one name, so the browser moves them by the arrows', async () => {
    await render(<Held />)
    expect(nameOf(get('[role=radiogroup]'))).toBe('System')
    const [linux, mac] = all('input[type=radio]') as HTMLInputElement[]
    expect([linux, mac].map((radio) => nameOf(radio!))).toEqual(['Linux', 'macOS'])
    expect(linux!.name).not.toBe('')
    expect(mac!.name).toBe(linux!.name)
    await click(mac!)
    expect([linux!.checked, mac!.checked]).toEqual([false, true])
  })

  test('shares the whole width of its place only when asked to fill it', async () => {
    const choices = [
      { value: 'cold', label: 'Cold' },
      { value: 'warm', label: 'Warm' },
    ]
    await render(
      <>
        <Segmented label="Free" value="cold" onChange={() => undefined} choices={choices} />
        <Segmented
          label="Full"
          value="cold"
          onChange={() => undefined}
          choices={choices}
          fill
          className="mine"
        />
      </>,
    )
    const [free, full] = all('[role=radiogroup]')
    expect(free!.hasAttribute('data-fill')).toBe(false)
    expect(full!.hasAttribute('data-fill')).toBe(true)
    expect(full!.className).toBe('k-segmented mine')
  })

  test('two of them on one page do not share their name', async () => {
    await render(
      <>
        <Held />
        <Held />
      </>,
    )
    expect(new Set((all('input[type=radio]') as HTMLInputElement[]).map(({ name }) => name)).size).toBe(2)
  })
})

describe('Panes', () => {
  test('keeps every pane in the page and follows the keyboard', async () => {
    await render(
      <Panes
        label="Install"
        panes={[
          { value: 'go', label: 'Go', pane: 'go install' },
          { value: 'brew', label: 'Homebrew', pane: 'brew install' },
        ]}
      />,
    )
    expect(nameOf(get('[role=tablist]'))).toBe('Install')
    expect(all('[role=tabpanel]').map((pane) => pane.textContent)).toEqual(['go install', 'brew install'])
    const [go, brew] = all('[role=tab]')
    expect(all('[role=tab]').map((tab) => tab.tabIndex)).toEqual([0, -1])
    act(() => go!.focus())
    await press('ArrowRight')
    expect(hasFocus(brew)).toBe(true)
    expect(brew!.getAttribute('aria-selected')).toBe('true')
    expect(all('[role=tab]').map((tab) => tab.tabIndex)).toEqual([-1, 0])
    expect(all('[role=tabpanel]').map((pane) => pane.hidden)).toEqual([true, false])
    await press('ArrowRight')
    expect(hasFocus(go)).toBe(true)
    await press('End')
    expect(hasFocus(brew)).toBe(true)
    await press('Home')
    expect(go!.getAttribute('aria-selected')).toBe('true')
  })

  test('shows the first pane without a script', () => {
    const html = renderToStaticMarkup(
      <Panes
        label="Install"
        panes={[
          { value: 'go', label: 'Go', pane: 'go install' },
          { value: 'brew', label: 'Homebrew', pane: 'brew install' },
        ]}
      />,
    )
    expect(html.match(/hidden=""/g)).toHaveLength(1)
    expect(html).toContain('go install')
  })
})

describe('form', () => {
  test('names every control by its label', async () => {
    await render(
      <>
        <TextField label="Name" note="Shown to everybody." />
        <TextArea label="Message" />
        <Select label="Team" items={items} value="10" onChange={() => undefined} />
        <Switch label="Clean my voice" checked onChange={() => undefined} />
        <Check label="Remember me" checked={false} onChange={() => undefined} />
      </>,
    )
    expect(nameOf(get('input.k-input'))).toBe('Name')
    expect(nameOf(get('textarea'))).toBe('Message')
    expect(nameOf(get('select'))).toBe('Team')
    expect(nameOf(get('[role=switch]'))).toBe('Clean my voice')
    expect(nameOf(get('input.k-check'))).toBe('Remember me')
    const described = get('input.k-input').getAttribute('aria-describedby') ?? ''
    expect(document.getElementById(described)?.textContent).toBe('Shown to everybody.')
  })

  test('Switch and Check report the new state', async () => {
    const heard = mock<(next: boolean) => void>(() => undefined)
    await render(
      <>
        <Switch label="Voice" checked={false} onChange={heard} />
        <Check label="Here" checked onChange={heard} />
      </>,
    )
    await click(get('[role=switch]'))
    await click(get('.k-check'))
    expect(heard.mock.calls.map(([next]) => next)).toEqual([true, false])
  })

  test('Select reports the choice, and shows its placeholder until there is one', async () => {
    const chosen = mock<(next: string) => void>(() => undefined)
    await render(
      <>
        <Select label="Team" items={items} value="5" onChange={chosen} />
        <Select label="Plan" items={items} placeholder="Choose one" />
      </>,
    )
    const [team, plan] = all('select') as HTMLSelectElement[]
    expect([...team!.options].map(({ text }) => text)).toEqual(['5 people', '10 people'])
    expect(team!.value).toBe('5')
    await write(team!, '10')
    expect(chosen).toHaveBeenCalledWith('10')
    expect([plan!.value, plan!.options[0]!.text, plan!.options[0]!.disabled]).toEqual([
      '',
      'Choose one',
      true,
    ])
  })

  test('says in the page why a value cannot be sent, and takes the reader to the first one', async () => {
    await render(
      <form>
        <TextField label="Name" />
        <TextField label="Email" note="With an at sign." required />
        <TextField label="Company" required />
      </form>,
    )
    const [, email, company] = all('input') as HTMLInputElement[]
    await act(async () => get<HTMLFormElement>('form').requestSubmit())
    await settle()
    expect(hasFocus(email)).toBe(true)
    expect(all('.k-field-error')).toHaveLength(2)
    expect([email, company].map((field) => field!.getAttribute('aria-invalid'))).toEqual(['true', 'true'])
    const said = (email!.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.className)
    expect(said).toEqual(['k-field-note', 'k-field-error'])
    await write(email!, 'ada@go.dev')
    expect(all('.k-field-error')).toHaveLength(1)
    expect(email!.hasAttribute('aria-invalid')).toBe(false)
  })

  test('shows the error of the site', async () => {
    await render(<TextField label="Email" error="This address is taken." />)
    const input = get('input')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'This address is taken.',
    )
  })
})

describe('Slider', () => {
  test('is named, reports a number and says its value in words', async () => {
    const heard = mock<(next: number) => void>(() => undefined)
    const Held = () => {
      const [value, setValue] = useState(10)
      const change = (next: number) => {
        heard(next)
        setValue(next)
      }
      return (
        <Slider
          label="People"
          min={5}
          max={50}
          step={5}
          value={value}
          onChange={change}
          format={(people) => `${people} people`}
        />
      )
    }
    await render(<Held />)
    const range = get<HTMLInputElement>('input[type=range]')
    expect(nameOf(range)).toBe('People')
    expect([range.min, range.max, range.step]).toEqual(['5', '50', '5'])
    await write(range, '50')
    expect(heard).toHaveBeenCalledWith(50)
    expect(range.getAttribute('aria-valuetext')).toBe('50 people')
    expect(get('.k-slider-value').textContent).toBe('50 people')
    expect(range.style.getPropertyValue('--part')).toBe('1')
  })

  test('says why it cannot be moved', async () => {
    await render(
      <Slider
        label="Volume"
        min={0}
        max={1}
        value={0.5}
        onChange={() => undefined}
        note="Turn the noise on first."
        disabled
      />,
    )
    const range = get<HTMLInputElement>('input[type=range]')
    expect(range.disabled).toBe(true)
    expect(document.getElementById(range.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'Turn the noise on first.',
    )
  })
})

describe('Dialog', () => {
  test('takes the focus, is named, closes with Escape and gives the focus back', async () => {
    await render(
      <Dialog trigger={<Button>Talk</Button>} title="Talk to us" say="One sentence." close="Close">
        <TextField label="Email" />
      </Dialog>,
    )
    const trigger = get('button')
    expect(document.querySelector('[role=dialog]:not([hidden])')).toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    await click(trigger)
    const dialog = await appears('[role=dialog]')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(nameOf(dialog)).toBe('Talk to us')
    expect(dialog.contains(document.activeElement)).toBe(true)
    await press('Escape')
    await settle(100)
    expect(document.querySelector('[role=dialog]:not([hidden])')).toBeNull()
    expect(hasFocus(trigger)).toBe(true)
  })
})

describe('Later', () => {
  test('closes again when its file does not come, and asks again at the next press', async () => {
    let tries = 0
    const load = async () => {
      if (++tries === 1) throw new Error('offline')
      return { default: ({ open }: { open: boolean }) => <p id="late">{String(open)}</p> }
    }
    const Held = () => {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>{String(open)}</button>
          <Later load={load} lost={() => setOpen(false)} part={{ open }} />
        </>
      )
    }
    await render(<Held />)
    await click(get('button'))
    expect([get('button').textContent, all('#late').length]).toEqual(['false', 0])
    await click(get('button'))
    expect(get('#late').textContent).toBe('true')
  })
})

describe('Dialog held outside', () => {
  test('opens without a trigger and asks to close', async () => {
    const asked = mock<(open: boolean) => void>(() => undefined)
    await render(<Dialog open onOpenChange={asked} title="Settings" close="Close" />)
    await appears('[role=dialog]')
    await click(get('[role=dialog] button'))
    expect(asked).toHaveBeenCalledWith(false)
  })
})

describe('Menu', () => {
  test('opens on intent, reports the action and gives the focus back', async () => {
    const acted = mock<(next: string) => void>(() => undefined)
    await render(
      <Menu
        trigger={<Button>Language</Button>}
        onAction={acted}
        actions={[
          { value: 'en', label: 'English' },
          { value: 'pt', label: 'Português', chosen: true },
        ]}
      />,
    )
    const trigger = get('button')
    const shown = () => trigger.getAttribute('aria-expanded')
    expect([trigger.getAttribute('aria-haspopup'), shown()]).toEqual(['menu', 'false'])
    await click(trigger)
    await appears('[role=menuitem]')
    expect(shown()).toBe('true')
    expect(all('[role=menuitem]').map((item) => nameOf(item))).toEqual(['English', 'Português'])
    await press('Escape')
    await settle(50)
    expect(hasFocus(trigger)).toBe(true)
    expect(shown()).toBe('false')
    await click(trigger)
    await click(all('[role=menuitem]')[0]!)
    expect(acted).toHaveBeenCalledWith('en')
    expect(shown()).toBe('false')
  })

  test('opens at its last item with the arrow up', async () => {
    await render(
      <Menu
        trigger={<Button>Language</Button>}
        actions={[
          { value: 'en', label: 'English' },
          { value: 'pt', label: 'Português' },
        ]}
      />,
    )
    act(() => get('button').focus())
    await press('ArrowUp')
    await appears('[role=menuitem]')
    await settle(50)
    expect(nameOf(document.activeElement!)).toBe('Português')
  })
})

describe('Tip', () => {
  test('leaves its control without a second tooltip of the browser', async () => {
    await render(
      <Tip words="Opens the help">
        <RoundButton icon="question" label="Help" />
      </Tip>,
    )
    expect(get('button').getAttribute('title')).toBe('')
    expect(nameOf(get('button'))).toBe('Help')
  })

  test('says its words when the pointer rests, and leaves at once', async () => {
    await render(
      <Tip words="Opens the help">
        <RoundButton icon="question" label="Help" />
      </Tip>,
    )
    const button = get('button')
    const move = (type: string) =>
      act(
        async () =>
          void button.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' })),
      )
    await move('pointerover')
    await settle(100)
    expect(all('[role=tooltip]')).toHaveLength(0)
    const tip = await appears('[role=tooltip]')
    expect(tip.textContent).toBe('Opens the help')
    expect(button.getAttribute('aria-describedby')).toBe(tip.id)
    await move('pointerout')
    expect(button.hasAttribute('aria-describedby')).toBe(false)
  })
})

describe('SkipLink', () => {
  const skip = async () => {
    await click(get('.k-skip'))
    return document.activeElement?.id
  }

  test('moves the focus to the page, or to the text of the docs', async () => {
    await render(
      <>
        <SkipLink label="Skip to content" />
        <header>
          <a href="/">vxc</a>
        </header>
        <main id="main">Page</main>
      </>,
    )
    expect(await skip()).toBe('main')
    document.body.replaceChildren()
    await render(
      <>
        <SkipLink label="Skip to content" />
        <article id="nd-page">Docs</article>
      </>,
    )
    expect(await skip()).toBe('nd-page')
  })
})

describe('NotFound', () => {
  test('says what happened and gives one way on', async () => {
    await render(
      <NotFound
        piece={{ src: '/unplugged.webp', width: 440, height: 440 }}
        title="Page not found"
        say="The address may have changed."
        action={{ href: '/docs', label: 'Back to the docs' }}
      />,
    )
    expect(get('h1').textContent).toBe('Page not found')
    expect(all('a').map((way) => way.getAttribute('href'))).toEqual(['/docs'])
    expect(all('footer')).toHaveLength(0)
  })
})

describe('Family', () => {
  const piece = { src: '/a.webp', width: 1, height: 1 }

  test('leads to the page of each product, and leaves out the one that a site gives no piece for', async () => {
    const pieces = {
      versatile: piece,
      vxc: piece,
      vtc: piece,
      shinsoku: piece,
      mitoshi: undefined,
      setsuzoku: piece,
    }
    await render(<Family lang="pt" pieces={pieces} />)
    expect(all('.k-family a').map((way) => way.getAttribute('href'))).toEqual([
      'https://versatile.sh',
      'https://vxc.versatile.sh',
      'https://vtc.versatile.sh',
      'https://shinsoku.versatile.sh',
      'https://setsuzoku.versatile.sh',
    ])
    expect(nameOf(get('nav'))).toBe('A família')
  })
})

describe('Command', () => {
  test('may break after a slash and keeps the text whole', async () => {
    await render(<Command text="curl -fsSL https://go.dev/install | sh" copy="Copy" copied="Copied" />)
    expect(get('code').textContent).toBe('curl -fsSL https://go.dev/install | sh')
    expect(get('code').innerHTML).toBe('curl -fsSL https://go.dev/<wbr>install | sh')
  })
})

describe('Output', () => {
  test('keeps the lines of what was printed, with what was typed and how it ended', async () => {
    await render(
      <Output
        command="vtc compare"
        lines={['12 shards', { text: 'DIFF one test', tone: 'bad' }]}
        exit={1}
        aria-label="A run"
      />,
    )
    const block = get('pre[lang=en][aria-label="A run"]')
    expect(block.textContent).toBe('$ vtc compare\n12 shards\nDIFF one test\nexit 1')
    expect(all('[data-tone]').map((line) => line.dataset['tone'])).toEqual(['quiet', 'bad', 'quiet'])
  })

  test('takes the text as it was printed', async () => {
    await render(<Output lines={'$ shinsoku ls\n  web#build'} />)
    expect(get('pre').textContent).toBe('$ shinsoku ls\n  web#build')
  })
})

describe('CopyButton', () => {
  const clipboard = (value: unknown) =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value })
  const said = () => [
    get('button').getAttribute('data-state'),
    get('[role=status]').textContent,
    get('button').getAttribute('data-note'),
  ]

  test('says that it copied, and only of the text it copied', async () => {
    const written = mock<(text: string) => Promise<void>>(async () => undefined)
    clipboard({ writeText: written })
    function Turned() {
      const [text, setText] = useState('go install')
      return (
        <>
          <CopyButton text={text} label="Copy" done="Copied" />
          <Button onClick={() => setText('brew install')}>Another way</Button>
        </>
      )
    }
    await render(<Turned />)
    expect(said()).toEqual(['idle', '', null])
    await click(get('button'))
    expect(written).toHaveBeenCalledWith('go install')
    expect(said()).toEqual(['copied', 'Copied', null])
    expect(get('button').querySelector('[role=status]')).toBeNull()
    await click(get('.k-button'))
    expect(said()).toEqual(['idle', '', null])
  })

  test('says a refusal in the language of the page, or in the words of the site', async () => {
    document.documentElement.lang = 'pt-BR'
    clipboard({ writeText: () => Promise.reject(new Error('refused')) })
    await render(<CopyButton text="go install" label="Copiar" done="Copiado" />)
    await click(get('button'))
    expect(said()).toEqual(['failed', 'Não deu para copiar', 'Não deu para copiar'])
    document.body.replaceChildren()
    await render(<CopyButton text="go install" label="Copiar" done="Copiado" failed="Copie à mão" />)
    await click(get('button'))
    expect(said()).toEqual(['failed', 'Copie à mão', 'Copie à mão'])
    document.documentElement.lang = 'en'
  })

  test('says a refusal where the browser has no clipboard', async () => {
    clipboard(undefined)
    await render(<CopyButton text="go install" label="Copy" done="Copied" />)
    await click(get('button'))
    expect(said()).toEqual(['failed', 'Could not copy', 'Could not copy'])
  })
})

describe('ThemeSwitch', () => {
  test('writes the key and the colour of the browser bar', async () => {
    document.head.innerHTML = '<meta name="theme-color" content="#f8f8f9">'
    await render(<ThemeSwitch label="Theme" />)
    const meta = () => get('meta[name="theme-color"]').getAttribute('content')
    await click(get('button'))
    expect([localStorage.getItem('theme'), meta(), document.documentElement.className]).toEqual([
      'dark',
      '#010101',
      'dark',
    ])
    await click(get('button'))
    expect([localStorage.getItem('theme'), meta(), document.documentElement.className]).toEqual([
      'light',
      '#f8f8f9',
      '',
    ])
  })

  test('says whether the dark theme is on, also when the page starts in it', async () => {
    const checked = () => get('[role=switch]').getAttribute('aria-checked')
    await render(<ThemeSwitch label="Dark theme" />)
    expect(checked()).toBe('false')
    await click(get('button'))
    expect(checked()).toBe('true')
    document.body.replaceChildren()
    await render(<ThemeSwitch label="Dark theme" />)
    expect(checked()).toBe('true')
    await click(get('button'))
    expect(checked()).toBe('false')
  })

  test('follows another switch, and a choice made in another tab', async () => {
    new Function('addEventListener', themeScript)(window.addEventListener.bind(window))
    await render(
      <>
        <ThemeSwitch label="Header" />
        <ThemeSwitch label="Menu" />
      </>,
    )
    const checked = () => all('[role=switch]').map((node) => node.getAttribute('aria-checked'))
    await click(get('[aria-label=Header]'))
    expect(checked()).toEqual(['true', 'true'])
    await act(async () => {
      localStorage.setItem('theme', 'light')
      window.dispatchEvent(new Event('storage'))
    })
    expect(checked()).toEqual(['false', 'false'])
  })

  test('the server writes it off, whatever the reader chose', () => {
    document.documentElement.classList.add('dark')
    expect(renderToStaticMarkup(<ThemeSwitch label="Dark theme" />)).toContain('aria-checked="false"')
  })

  test('the script of the head is light unless the reader chose dark', () => {
    const run = () => new Function(themeScript)()
    run()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    localStorage.setItem('theme', 'dark')
    run()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})

describe('SiteHeader', () => {
  const header = (
    <SiteHeader
      brand={<a href="/">vxc</a>}
      ways={[{ href: '/docs', label: 'Docs', current: true }]}
      words={words}
      code="https://github.com/versatile-sh"
      action={{ href: '/start', label: 'Install' }}
    />
  )
  const openSheet = async () => {
    await render(header)
    await click(get('.k-menu-button'))
    await settle(50)
    return get('[role=dialog]')
  }
  const open = () => get('.k-menu-button').getAttribute('aria-expanded')

  test('names its navigation and marks the current page', async () => {
    await render(header)
    expect(nameOf(get('nav'))).toBe('Menu')
    expect(get('nav a').getAttribute('aria-current')).toBe('page')
    expect(all('[role=dialog]')).toHaveLength(0)
  })

  test('five ways or more give way to the menu earlier', async () => {
    await render(header)
    expect(get('.k-header').hasAttribute('data-long')).toBe(false)
    document.body.replaceChildren()
    const ways = ['a', 'b', 'c', 'd', 'e'].map((name) => ({ href: `/${name}`, label: name }))
    await render(<SiteHeader brand={<a href="/">vxc</a>} ways={ways} words={words} />)
    expect(get('.k-header').hasAttribute('data-long')).toBe(true)
  })

  test('its links stay still while the menu opens and closes', async () => {
    const drawn = mock<(href: string) => void>(() => undefined)
    const Counted = ({ children, ...props }: LinkProps) => {
      drawn(props.href)
      return <a {...props}>{children}</a>
    }
    await render(<LinkProvider link={Counted}>{header}</LinkProvider>)
    const before = drawn.mock.calls.length
    await click(get('.k-menu-button'))
    await settle(50)
    expect(get('.k-menu-button').parentElement!.hasAttribute('data-stays')).toBe(true)
    expect(drawn.mock.calls.slice(before).flat()).toEqual(['/docs', '/start'])
    await press('Escape')
    await settle(50)
    expect(open()).toBe('false')
  })

  test('shows something else in place of the ways, which are then in the menu', async () => {
    await render(
      <SiteHeader
        brand={<a href="/">live</a>}
        ways={[{ href: '/lobby', label: 'Rooms' }]}
        instead={<RoundButton icon="github-logo" label="Stars" />}
        words={words}
      />,
    )
    expect(get('.k-header').hasAttribute('data-folded')).toBe(true)
    expect(get('.k-tools').firstElementChild).toBe(get('[aria-label=Stars]'))
    await click(get('.k-menu-button'))
    await settle(50)
    expect(get('[role=dialog] nav a').getAttribute('href')).toBe('/lobby')
  })

  test('the sheet of a phone is named, closes with Escape and gives the focus back', async () => {
    const sheet = await openSheet()
    expect(nameOf(sheet)).toBe('Menu')
    await press('Escape')
    await settle(50)
    expect(open()).toBe('false')
    expect(document.activeElement).toBe(get('.k-menu-button'))
  })

  test('the sheet closes when a page of it is chosen', async () => {
    const sheet = await openSheet()
    await click(get('nav a', sheet))
    expect(open()).toBe('false')
  })

  test('the sheet closes when its action or its brand is chosen', async () => {
    for (const chosen of ['a[href="/start"]', 'a[href="/"]']) {
      const sheet = await openSheet()
      await click(get(chosen, sheet))
      expect(open()).toBe('false')
      document.body.replaceChildren()
    }
  })

  test('the sheet closes when the window grows past the phone', async () => {
    const viewport = (width: number) => act(async () => happy.setViewport({ width }))
    await viewport(400)
    await openSheet()
    await viewport(1200)
    await settle()
    expect(open()).toBe('false')
    await viewport(1440)
  })
})
