import { describe, expect, mock, test } from 'bun:test'
import { act, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  Button,
  CopyButton,
  Fold,
  LinkProvider,
  RoundButton,
  SiteHeader,
  ThemeSwitch,
  type LinkProps,
} from '../kit'
import { Check, Select, Switch, TextArea, TextField } from '../kit/form'
import { Dialog, Menu, Tip } from '../kit/popups'
import { Panes, Segmented } from '../kit/segmented'
import { Slider } from '../kit/slider'
import { themeScript } from '../kit/theme'
import { all, click, get, nameOf, press, render, settle } from './dom'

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

  test('is a named group of radios moved by the arrows', async () => {
    await render(<Held />)
    expect(nameOf(get('[role=radiogroup]'))).toBe('System')
    const [linux, mac] = all('[role=radio]')
    expect([linux, mac].map((radio) => nameOf(radio!))).toEqual(['Linux', 'macOS'])
    act(() => linux!.focus())
    await press('ArrowRight')
    expect(document.activeElement).toBe(mac!)
    expect(mac!.getAttribute('aria-checked')).toBe('true')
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
    act(() => go!.focus())
    await press('ArrowRight')
    expect(document.activeElement).toBe(brew!)
    await click(brew!)
    expect(brew!.getAttribute('aria-selected')).toBe('true')
    expect(all('[role=tabpanel]')[0]!.hidden).toBe(true)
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
    expect(nameOf(get('[role=combobox]'))).toContain('Team')
    expect(nameOf(get('[role=switch]'))).toBe('Clean my voice')
    expect(nameOf(get('[role=checkbox]'))).toBe('Remember me')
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
    await click(get('[role=checkbox]'))
    expect(heard.mock.calls.map(([next]) => next)).toEqual([true, false])
  })

  test('Select opens on intent, chooses, and gives the focus back', async () => {
    const chosen = mock<(next: string) => void>(() => undefined)
    await render(<Select label="Team" items={items} value="5" onChange={chosen} />)
    expect(all('[role=option]').filter((o) => !o.closest('[hidden]'))).toHaveLength(0)
    const trigger = get('[role=combobox]')
    await click(trigger)
    expect(all('[role=option]').map((option) => nameOf(option))).toEqual(['5 people', '10 people'])
    await press('Escape')
    await settle(50)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })
})

describe('Slider', () => {
  test('is named and moves by the keyboard to both ends', async () => {
    const Held = () => {
      const [value, setValue] = useState(10)
      return <Slider label="People" min={5} max={50} step={5} value={value} onChange={setValue} />
    }
    await render(<Held />)
    const thumb = get('input[type=range]')
    const now = () => (thumb as HTMLInputElement).value
    expect(nameOf(thumb)).toBe('People')
    act(() => thumb.focus())
    await press('ArrowRight')
    expect(now()).toBe('15')
    await press('End')
    expect(now()).toBe('50')
    await press('ArrowRight')
    expect(now()).toBe('50')
    await press('Home')
    expect(now()).toBe('5')
    expect(get('.k-slider-value').textContent).toBe('5')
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
    await click(trigger)
    const dialog = get('[role=dialog]')
    expect(nameOf(dialog)).toBe('Talk to us')
    expect(dialog.contains(document.activeElement)).toBe(true)
    await press('Escape')
    await settle(100)
    expect(document.querySelector('[role=dialog]:not([hidden])')).toBeNull()
    expect(document.activeElement).toBe(trigger)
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
    await click(trigger)
    expect(all('[role=menuitem]').map((item) => nameOf(item))).toEqual(['English', 'Português'])
    await press('Escape')
    await settle(50)
    expect(document.activeElement).toBe(trigger)
    await click(trigger)
    await click(all('[role=menuitem]')[0]!)
    expect(acted).toHaveBeenCalledWith('en')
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
})

describe('CopyButton', () => {
  test('says that it copied', async () => {
    const written = mock<(text: string) => Promise<void>>(async () => undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: written } })
    await render(<CopyButton text="go install" label="Copy" done="Copied" />)
    expect(get('[role=status]').textContent).toBe('')
    await click(get('button'))
    expect(written).toHaveBeenCalledWith('go install')
    expect(get('[role=status]').textContent).toBe('Copied')
    expect(get('button').querySelector('[role=status]')).toBeNull()
    expect(get('button').hasAttribute('data-done')).toBe(true)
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
