import './gallery.css'
import { useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Badge,
  Button,
  Card,
  Clay,
  Command,
  CopyButton,
  Facts,
  Family,
  FirstWords,
  Fold,
  Icon,
  LanguageSwitch,
  Lines,
  Marked,
  NotFound,
  Output,
  PageHead,
  Part,
  RoundButton,
  SiteFooter,
  SiteHeader,
  SkipLink,
  ThemeSwitch,
  Underlined,
  Wordmark,
} from '../kit'
import { DRAWINGS, type Drawing } from '../kit/drawings'
import { Check, Select, Switch, TextArea, TextField } from '../kit/form'
import { Dialog, Menu, Tip } from '../kit/popups'
import { Panes, Segmented } from '../kit/segmented'
import { Slider } from '../kit/slider'
import { DocsSample } from './docs-sample'
import { FoldedHeader, LongHeaders } from './long-headers'
import { PHRASE } from './phrase'

const files = import.meta.glob<string>('../clay/*.webp', { eager: true, import: 'default', query: '?url' })
const pictures = new Map(
  Object.entries(files).map(([path, src]) => [path.split('/').at(-1)!.replace('.webp', ''), src]),
)
const piece = (name: string) => ({ src: pictures.get(name) ?? '', width: 440, height: 440 })
const pieces = [...pictures.keys()].filter((name) => !/-(tiny|half)$/.test(name)).sort()

const accents = [
  { value: 'versatile', label: 'Lime', who: 'versatile, live, vxc', clay: 'platypus' },
  { value: 'mitoshi', label: 'Violet', who: 'mitoshi', clay: 'binoculars' },
  { value: 'bench', label: 'Pink', who: 'bench, setsuzoku', clay: 'gauge' },
]

/** Lets the browser refuse the copy of this one press, to show what the button says then. */
const refuseOnce = () => {
  const writeText = () => Promise.reject(new Error('refused'))
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  setTimeout(() => Reflect.deleteProperty(navigator, 'clipboard'))
}

const colours = [
  'ground',
  'card',
  'raised',
  'sunken',
  'fg',
  'fg-soft',
  'muted',
  'line',
  'line-strong',
  'field-edge',
  'accent',
  'accent-stroke',
  'accent-wash',
  'accent-ink',
  'on-accent',
  'good',
  'bad',
  'wait',
  'code-name',
  'code-word',
  'code-text',
]

const titles = ['hero', 'page', 'h2', 'doc', 'h3', 'menu', 'brand', 'h4']
const sizes = [...titles, 'lead', 'body', 'small', 'meta']

const ways = [
  { href: '#buttons', label: 'Docs' },
  { href: '#forms', label: 'Benchmarks', current: true },
  { href: '#clay', label: 'Blog' },
]

const sections = [
  ['colours', 'Colours'],
  ['type', 'Type'],
  ['buttons', 'Buttons'],
  ['words', 'Words'],
  ['forms', 'Fields'],
  ['choosing', 'Choosing'],
  ['popups', 'Popups'],
  ['page', 'Page parts'],
  ['docs', 'Docs'],
  ['clay', 'Clay'],
  ['icons', 'Icons'],
  ['headers', 'Long headers'],
]

const Item = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="g-item">
    <p className="g-name">{name}</p>
    <div>{children}</div>
  </div>
)

const Group = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section className="g-list" aria-labelledby={id}>
    <h2 id={id} style={{ fontSize: 'var(--size-h2)', marginBottom: 'var(--gap-5)' }}>
      {title}
    </h2>
    {children}
  </section>
)

function Fields() {
  const [team, setTeam] = useState('10')
  const [on, setOn] = useState(true)
  const [agreed, setAgreed] = useState(true)
  const [people, setPeople] = useState(20)
  const items = [
    { value: '5', label: '5 people' },
    { value: '10', label: '10 people' },
    { value: '50', label: '50 people' },
  ]
  return (
    <Group id="forms" title="Fields">
      <Item name="TextField, TextArea">
        <div className="g-form">
          <TextField label="Name" placeholder="Ada" note="It is shown to everybody in the room." />
          <TextField label="Email" defaultValue="ada@" aria-invalid="true" note="With an error." />
          <TextField label="Disabled" defaultValue="Cannot be changed" disabled />
          <TextArea label="Message" />
        </div>
      </Item>
      <Item name="Select">
        <div className="g-form">
          <Select label="Team" value={team} onChange={setTeam} items={items} />
          <Select label="With a placeholder" placeholder="Choose one" items={items} />
        </div>
      </Item>
      <Item name="Switch, Check">
        <div className="g-form">
          <Switch
            label="Clean my voice"
            note="Takes out the noise around you."
            checked={on}
            onChange={setOn}
          />
          <Switch label="Off" checked={false} onChange={() => undefined} />
          <Switch label="Disabled" checked disabled onChange={() => undefined} />
          <Check label="Remember me here" checked={agreed} onChange={setAgreed} />
          <Check label="Not checked" checked={false} onChange={() => undefined} />
          <Check label="Disabled" checked disabled onChange={() => undefined} />
        </div>
      </Item>
      <Item name="Slider: moving, at its start, at its end">
        <div className="g-form">
          <Slider label="People" min={5} max={50} step={5} value={people} onChange={setPeople} />
          <Slider
            label="Volume"
            min={-80}
            max={-20}
            value={-50}
            onChange={() => undefined}
            format={(value) => `${value} dB`}
            note="With words, a note and disabled."
            disabled
          />
          <Slider label="At the start" min={0} max={100} value={0} onChange={() => undefined} />
          <Slider label="At the end" min={0} max={100} value={100} onChange={() => undefined} />
        </div>
      </Item>
    </Group>
  )
}

function Choosing() {
  const [os, setOs] = useState('linux')
  const choices = [
    { value: 'linux', label: 'Linux' },
    { value: 'macos', label: 'macOS' },
    { value: 'windows', label: 'Windows' },
  ]
  return (
    <Group id="choosing" title="Choosing">
      <Item name="Segmented">
        <Segmented label="System" value={os} onChange={setOs} choices={choices} />
      </Item>
      <Item name="Segmented quiet, one choice disabled">
        <Segmented
          label="Range"
          quiet
          value={os}
          onChange={setOs}
          choices={choices.map((choice, at) => ({ ...choice, disabled: at === 2 }))}
        />
      </Item>
      <Item name="Segmented fill, in a narrow panel">
        <div style={{ maxWidth: '22rem' }}>
          <Segmented label="Who hears" fill value={os} onChange={setOs} choices={choices} />
        </div>
      </Item>
      <Item name="Segmented, more than one line holds">
        <div style={{ maxWidth: '13rem' }}>
          <Segmented label="Where it runs" value={os} onChange={setOs} choices={choices} />
        </div>
      </Item>
      <Item name="Panes">
        <Panes
          label="How to install"
          panes={[
            {
              value: 'go',
              label: 'Go',
              pane: <Command text="go install versatile.sh/vxc@latest" copy="Copy" copied="Copied" />,
            },
            {
              value: 'brew',
              label: 'Homebrew',
              pane: <Command text="brew install versatile-sh/tap/vxc" copy="Copy" copied="Copied" />,
            },
          ]}
        />
      </Item>
    </Group>
  )
}

function Gallery() {
  const [accent, setAccent] = useState('versatile')
  const chooseAccent = (value: string) => {
    setAccent(value)
    document.documentElement.dataset['product'] = value
  }
  return (
    <div className="k-site">
      <SkipLink label="Skip to content" />
      <SiteHeader
        brand={
          <a className="k-brand" href="#top">
            <img src={piece('platypus').src} width={28} height={38} alt="" />
            vxc
          </a>
        }
        ways={ways}
        words={{
          menu: 'Menu',
          close: 'Close',
          theme: 'Switch the theme',
          language: 'Language',
          code: 'Code on GitHub',
        }}
        tongues={[
          { href: '#en', tag: 'en', name: 'English', short: 'EN', current: true },
          { href: '#pt', tag: 'pt-BR', name: 'Português', short: 'PT' },
        ]}
        code="https://github.com/versatile-sh"
        action={{ href: '#start', label: 'Install' }}
      />
      <main className="k-wide" id="main">
        <div className="g-hero">
          <Clay piece={piece('platypus')} size="clamp(9rem, 18vw, 15rem)" first arrives />
          <FirstWords>go toolchain</FirstWords>
          <h1 className="k-hero-title">
            Lint, format and test Go
            <br />
            <Underlined>in one breath</Underlined>
          </h1>
          <p className="k-lead">
            Every part of the kit with its name, in the theme of the header and the accent below.
          </p>
          <Segmented label="Accent" value={accent} onChange={chooseAccent} choices={accents} />
          <nav className="g-index" aria-label="Sections">
            {sections.map(([id, name]) => (
              <a key={id} href={`#${id}`}>
                {name}
              </a>
            ))}
          </nav>
        </div>

        <Group id="colours" title="Colours">
          <Item name="Tokens">
            <ul className="g-named">
              {colours.map((name) => (
                <li key={name}>
                  <span className="g-swatch" style={{ background: `var(--${name})` }} />
                  --{name}
                </li>
              ))}
            </ul>
          </Item>
          <Item name="The three accents side by side">
            <div className="g-grid">
              {accents.map(({ value, label, who, clay }) => (
                <Card key={value} data-product={value}>
                  <Clay piece={piece(clay)} size="7rem" />
                  <p>
                    {label}: {who}
                  </p>
                  <Button main href="#top">
                    Get started
                  </Button>
                  <div className="g-row">
                    <Badge tone="accent">New</Badge>
                    <Marked>marked</Marked>
                    <Underlined>underlined</Underlined>
                  </div>
                </Card>
              ))}
            </div>
          </Item>
        </Group>

        <Group id="type" title="Type">
          {sizes.map((size) => (
            <Item key={size} name={`--size-${size}`}>
              <div
                style={{
                  fontSize: `var(--size-${size})`,
                  fontFamily: titles.includes(size) ? 'var(--face-title)' : 'var(--face-text)',
                  fontWeight: titles.includes(size) ? 300 : 400,
                  color: 'var(--fg)',
                }}
              >
                Ação rápida, one breath
              </div>
            </Item>
          ))}
          <Item name="--face-code">
            <code>go test ./... // 0O 1lI</code>
          </Item>
        </Group>

        <Group id="buttons" title="Buttons">
          {(['small', undefined, 'large'] as const).map((size) => (
            <Item key={size ?? 'medium'} name={`Button, ${size ?? 'medium'}: main, plain, quiet, disabled`}>
              <div className="g-row">
                <Button main size={size}>
                  Save
                </Button>
                <Button size={size} icon="book-open">
                  Read the docs
                </Button>
                <Button quiet size={size}>
                  Cancel
                </Button>
                <Button size={size} disabled>
                  Disabled
                </Button>
              </div>
            </Item>
          ))}
          <Item name="Button as a link; the main one ends with an arrow">
            <div className="g-row">
              <Button main href="#top">
                Get started
              </Button>
              <Button href="#docs" icon="chart-bar">
                See the numbers
              </Button>
            </div>
          </Item>
          <Item name="Button with a long label">
            <div className="g-grid">
              <div>
                <Button>Unverbindlich ausprobieren und sofort loslegen</Button>
              </div>
              <div>
                <Button main>Experimentar sem compromisso na sua própria máquina</Button>
              </div>
            </div>
          </Item>
          <Item name="RoundButton">
            <div className="g-row">
              <RoundButton icon="github-logo" label="GitHub" />
              <RoundButton icon="x" label="Close" quiet />
              <RoundButton icon="plus" label="Add" size="small" />
              <RoundButton icon="gear" label="Disabled" disabled />
            </div>
          </Item>
          <Item name="Command">
            <Command text="go install versatile.sh/vxc@latest" copy="Copy" copied="Copied" />
          </Item>
          <Item name="Command, longer than its place">
            <div style={{ maxWidth: '20rem' }}>
              <Command
                text="curl -fsSL https://vxc.versatile.sh/install.sh | sh -s -- --version latest"
                copy="Copy"
                copied="Copied"
              />
            </div>
          </Item>
          <Item name="Command with another text shown">
            <Command
              text="Read https://vxc.versatile.sh and set up the linter in this repository."
              shown="Copy the prompt for your agent"
              copy="Copy"
              copied="Copied"
            />
          </Item>
          <Item name="Output">
            <Output
              command="vtc compare"
              lines={[
                { text: 'SAME  412 tests, same names, same results', tone: 'good' },
                { text: 'DIFF  1 test ran in one side only', tone: 'bad' },
                '      TestPlanKeepsTheOrderOfShardsWhenOneOfThemIsEmpty',
              ]}
              exit={1}
            />
          </Item>
          <Item name="CopyButton">
            <CopyButton text="versatile" label="Copy the name" done="Copied" />
          </Item>
          <Item name="CopyButton, when the browser refuses">
            <div onClickCapture={refuseOnce}>
              <CopyButton text="versatile" label="Copy it, refused" done="Copied" />
            </div>
          </Item>
        </Group>

        <Group id="words" title="Words">
          <Item name="Badge">
            <div className="g-row">
              <Badge>Go</Badge>
              <Badge tone="accent">New</Badge>
              <Badge tone="good">Same output</Badge>
              <Badge tone="bad">Slower</Badge>
              <Badge tone="wait">Preview</Badge>
            </div>
          </Item>
          <Item name="Marked, Underlined">
            <h3 style={{ fontSize: 'var(--size-h2)' }}>
              One <Marked>clay</Marked>, <Underlined>any shape</Underlined>
            </h3>
          </Item>
          <Item name="Lines">
            <h3 style={{ fontSize: 'var(--size-h2)' }}>
              <Lines of={['Soft pieces.', 'Hard numbers.']} stroke />
            </h3>
          </Item>
          <Item name="Wordmark">
            <p style={{ fontSize: 'var(--size-h3)' }}>
              <Wordmark />
            </p>
          </Item>
          <Item name="FirstWords">
            <FirstWords>video room</FirstWords>
          </Item>
        </Group>

        <Fields />
        <Choosing />

        <Group id="popups" title="Popups">
          <Item name="Menu">
            <Menu
              trigger={<Button icon="translate">Language</Button>}
              actions={[
                { value: 'en', label: 'English', note: 'The language of the source' },
                { value: 'pt', label: 'Português', chosen: true },
                { value: 'es', label: 'Español' },
              ]}
            />
          </Item>
          <Item name="Tip">
            <Tip words="Opens the help of this page">
              <RoundButton icon="question" label="Help" />
            </Tip>
          </Item>
          <Item name="Dialog">
            <Dialog
              trigger={<Button icon="envelope-simple">Talk to us</Button>}
              title="Talk to us"
              say="One sentence is enough."
              close="Close"
            >
              <TextField label="Email" type="email" placeholder="you@company.com" />
              <Button main>Send</Button>
            </Dialog>
          </Item>
          <Item name="The sheet of the header">
            <p>Narrow the window under 60rem and press the menu button of the header.</p>
          </Item>
          <Item name="ThemeSwitch, LanguageSwitch">
            <div className="g-row">
              <ThemeSwitch label="Switch the theme" />
              <LanguageSwitch
                label="Language"
                tongues={[
                  { href: '#en', tag: 'en', name: 'English', short: 'EN' },
                  { href: '#pt', tag: 'pt-BR', name: 'Português', short: 'PT', current: true },
                  { href: '#es', tag: 'es', name: 'Español', short: 'ES' },
                ]}
              />
            </div>
          </Item>
        </Group>

        <Group id="page" title="Page parts">
          <Item name="PageHead">
            <PageHead
              back={<a href="#top">Back to the guide</a>}
              name="Benchmarks"
              say="Every number with the command that made it."
            >
              <Button href="#top">Run them yourself</Button>
            </PageHead>
          </Item>
          <Item name="Part, at the start">
            <Part id="part-sample" title="One part of a page" say="A thin title and one sentence." at="start">
              <p>What it shows.</p>
            </Part>
          </Item>
          <Item name="Card, Facts">
            <Card>
              <Facts
                items={[
                  ['License', 'MIT'],
                  ['Written in', 'Go'],
                  ['Made by', <Wordmark key="made" />],
                ]}
              />
            </Card>
          </Item>
          <Item name="Fold">
            <Fold title="Does it change my code?" name="faq" open>
              <p>Only when you ask for it. The check reads and the format command writes.</p>
            </Fold>
            <Fold title="Where do the numbers come from?" name="faq">
              <p>From public repositories, with the command to run each one again.</p>
            </Fold>
          </Item>
          <Item name="k-rows, k-row">
            <ul className="k-rows">
              {ways.slice(0, 3).map(({ href, label }) => (
                <li key={label}>
                  <a className="k-row" href={href}>
                    <span>
                      <b>{label}</b>
                      <small>What the reader finds behind this line, in one sentence.</small>
                    </span>
                    <Icon name="arrow-right" />
                  </a>
                </li>
              ))}
            </ul>
          </Item>
          <Item name="k-link">
            <p>
              A link in the middle of a sentence is{' '}
              <a className="k-link" href="#parts">
                underlined in the accent
              </a>
              .
            </p>
          </Item>
          <Item name="NotFound">
            <NotFound
              piece={piece('unplugged')}
              title="Page not found"
              say="The address may have changed."
              action={{ href: '#page', label: 'Back to the docs' }}
            />
          </Item>
          <Item name="SkipLink">
            <p>Press Tab on a page that has just opened: it is the first thing the keyboard reaches.</p>
          </Item>
          <Item name="Family">
            <Family
              lang="en"
              pieces={{
                versatile: piece('ball'),
                vxc: piece('platypus'),
                vtc: piece('scale'),
                shinsoku: piece('stopwatch'),
                mitoshi: piece('binoculars'),
                setsuzoku: piece('leaves'),
                live: piece('camera'),
              }}
            />
          </Item>
        </Group>

        <Group id="docs" title="Docs">
          <Item name="SearchButton, SearchGate">
            <p>
              They live in the docs of a site, with the sheet of Fumadocs: press the magnifying glass there,
              or Ctrl K.
            </p>
          </Item>
          <Item name="An article in the docs layer">
            <DocsSample />
          </Item>
        </Group>

        <Group id="clay" title="Clay">
          <Item name="Clay square, so that names under different shapes stand in one line">
            <div className="g-row">
              {['book', 'pencil', 'camera'].map((name) => (
                <p key={name}>
                  <Clay piece={piece(name)} size="7rem" square />
                  <br />
                  {name}
                </p>
              ))}
            </div>
          </Item>
          <Item name={`${pieces.length} pieces, with their -tiny`}>
            <ul className="g-named">
              {pieces.map((name) => (
                <li key={name}>
                  <Clay piece={piece(name)} size="7rem" />
                  {name}
                  {pictures.has(`${name}-tiny`) && <Clay piece={piece(`${name}-tiny`)} size="2rem" />}
                </li>
              ))}
            </ul>
          </Item>
        </Group>

        <Group id="icons" title="Icons">
          <Item name="bin/icons.ts">
            <ul className="g-named">
              {(Object.keys(DRAWINGS) as Drawing[]).map((name) => (
                <li key={name}>
                  <Icon name={name} />
                  {name}
                </li>
              ))}
            </ul>
          </Item>
        </Group>
        <h2 id="headers" style={{ fontSize: 'var(--size-h2)', marginTop: 'var(--gap-part)' }}>
          Long headers
        </h2>
      </main>
      <LongHeaders />
      <FoldedHeader />
      <SiteFooter
        say="Made by versatile.sh"
        round={[
          { href: 'https://github.com/versatile-sh', icon: 'github-logo', label: 'GitHub' },
          { href: 'https://versatile.sh/links', icon: 'discord-logo', label: 'Discord' },
        ]}
        columns={[
          {
            title: 'Product',
            ways: [
              { href: '#a', label: 'Install' },
              { href: '#b', label: 'Benchmarks' },
            ],
          },
          {
            title: 'Docs',
            ways: [
              { href: '#c', label: 'Start here' },
              { href: '#d', label: 'Commands' },
            ],
          },
          {
            title: 'Project',
            ways: [
              { href: '#e', label: 'License' },
              { href: '#f', label: 'Contribute' },
            ],
          },
        ]}
        outline={PHRASE.vxc}
      />
    </div>
  )
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<Gallery />)
