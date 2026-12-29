import './gallery.css'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Badge,
  Button,
  Card,
  Clay,
  Command,
  Facts,
  Fold,
  Icon,
  Marked,
  Part,
  RoundButton,
  SiteFooter,
  SiteHeader,
  Underlined,
  Wordmark,
} from '../kit'
import { Check, Select, Switch, TextArea, TextField } from '../kit/form'
import { Dialog, Menu, Tip } from '../kit/popups'
import { Panes, Segmented } from '../kit/segmented'
import { PHRASE } from './phrase'

const pieces = import.meta.glob<string>('../clay/*.webp', { eager: true, import: 'default', query: '?url' })
const named = Object.entries(pieces).map(([path, src]) => ({ name: path.split('/').at(-1)?.slice(0, -5) ?? '', src }))
const piece = (name: string) => ({
  src: named.find((one) => one.name === name)?.src ?? '',
  width: 640,
  height: 640,
})

const products = [
  { id: 'vxc', clay: 'platypus', say: 'Lime: versatile, live, vxc' },
  { id: 'mitoshi', clay: 'binoculars', say: 'Violet: mitoshi' },
  { id: 'bench', clay: 'gauge', say: 'Pink: bench, setsuzoku' },
]

const ways = [
  { href: '#buttons', label: 'Docs' },
  { href: '#forms', label: 'Benchmarks', current: true },
  { href: '#clay', label: 'Blog' },
]

const Accents = () => (
  <div className="g-accents">
    {products.map(({ id, clay, say }) => (
      <Card key={id} data-product={id}>
        <Clay piece={piece(clay)} size="9rem" />
        <h3>
          One <Marked>clay</Marked>, <Underlined>any shape</Underlined>
        </h3>
        <p>{say}</p>
        <div className="g-row">
          <Button main href="#start">
            Get started
          </Button>
          <Button href="#docs" icon="book-open">
            Read the docs
          </Button>
        </div>
        <div className="g-row">
          <Badge tone="accent">New</Badge>
          <Badge>Go</Badge>
          <Badge tone="good">Same output</Badge>
          <Badge tone="bad">Slower</Badge>
          <Badge tone="wait">Preview</Badge>
        </div>
      </Card>
    ))}
  </div>
)

function Forms() {
  const [os, setOs] = useState('linux')
  const [team, setTeam] = useState('10')
  const [on, setOn] = useState(true)
  const [agreed, setAgreed] = useState(true)
  return (
    <>
      <div className="g-row">
        <Segmented
          label="System"
          value={os}
          onChange={setOs}
          choices={[
            { value: 'linux', label: 'Linux' },
            { value: 'macos', label: 'macOS' },
            { value: 'windows', label: 'Windows' },
          ]}
        />
        <Segmented
          label="Density"
          quiet
          value={os}
          onChange={setOs}
          choices={[
            { value: 'linux', label: 'Day' },
            { value: 'macos', label: 'Week' },
            { value: 'windows', label: 'Month' },
          ]}
        />
        <Tip words="Opens the menu under its button">
          <RoundButton icon="question" label="Help" />
        </Tip>
        <Menu
          trigger={<Button icon="translate">Language</Button>}
          actions={[
            { value: 'en', label: 'English', note: 'The language of the source' },
            { value: 'pt', label: 'Português', chosen: true },
            { value: 'es', label: 'Español' },
          ]}
        />
        <Dialog
          trigger={<Button icon="envelope-simple">Talk to us</Button>}
          title="Talk to us"
          say="One sentence is enough. We answer within a day."
          close="Close"
        >
          <TextField label="Email" type="email" placeholder="you@company.com" />
          <Button main>Send</Button>
        </Dialog>
      </div>
      <div className="g-form" style={{ marginTop: '2rem' }}>
        <TextField label="Name" placeholder="Ada" note="It is shown to everybody in the room." />
        <Select
          label="Team"
          value={team}
          onChange={setTeam}
          items={[
            { value: '5', label: '5 people' },
            { value: '10', label: '10 people' },
            { value: '50', label: '50 people' },
          ]}
        />
        <Switch label="Clean my voice" note="Takes out the noise around you." checked={on} onChange={setOn} />
        <Check label="Remember me here" checked={agreed} onChange={setAgreed} />
        <TextArea label="Message" />
      </div>
    </>
  )
}

const Gallery = () => (
  <>
    <SiteHeader
      brand={
        <a className="k-brand" href="#top">
          <img src={piece('platypus').src} width={28} height={38} alt="" />
          vxc
        </a>
      }
      ways={ways}
      words={{ menu: 'Menu', close: 'Close', theme: 'Switch the theme', language: 'Language', code: 'Code on GitHub' }}
      tongues={[
        { href: '#en', tag: 'en', name: 'English', short: 'EN', current: true },
        { href: '#pt', tag: 'pt-BR', name: 'Português', short: 'PT' },
      ]}
      code="https://github.com/versatile-sh"
      action={{ href: '#start', label: 'Install' }}
    />
    <main className="k-wide" id="top">
      <div className="g-hero">
        <Clay piece={piece('platypus')} size="clamp(9rem, 18vw, 15rem)" first arrives />
        <h1 className="k-hero-title">
          Lint, format and test Go
          <br />
          <Underlined>in one breath</Underlined>
        </h1>
        <p className="k-lead">The same answers as the tools you use today, with one install and no setup.</p>
        <Command text="go install versatile.sh/vxc@latest" />
        <div className="g-row">
          <Button main size="large" href="#start">
            Get started
          </Button>
          <Button size="large" href="#docs" icon="chart-bar">
            See the numbers
          </Button>
        </div>
      </div>
      <Part id="accents" title="One look, three colours">
        <Accents />
      </Part>
      <Part id="forms" title={<>Everything that <Marked>answers</Marked></>} say="Each control keeps its place, moves only its thumb and works from the keyboard.">
        <Forms />
      </Part>
      <Part id="panes" title="Panes and folds" at="start">
        <div className="g-accents">
          <Panes
            label="How to install"
            panes={[
              { value: 'go', label: 'Go', pane: <Command text="go install versatile.sh/vxc@latest" /> },
              { value: 'brew', label: 'Homebrew', pane: <Command text="brew install versatile-sh/tap/vxc" /> },
              { value: 'curl', label: 'Script', pane: <Command text="curl -fsSL https://vxc.versatile.sh/install | sh" /> },
            ]}
          />
          <div>
            <Fold title="Does it change my code?" name="faq" open>
              <p>Only when you ask for it. The check reads and the format command writes.</p>
            </Fold>
            <Fold title="Where do the numbers come from?" name="faq">
              <p>From public repositories, with the command to run each one again.</p>
            </Fold>
          </div>
          <Card>
            <Facts
              items={[
                ['License', 'MIT'],
                ['Written in', 'Go'],
                ['Made by', <Wordmark key="made" />],
              ]}
            />
          </Card>
        </div>
      </Part>
      <Part id="clay" title="One clay, any shape">
        <div className="g-clay">
          {named.map(({ name, src }) => (
            <Clay key={name} piece={{ src, width: 440, height: 440 }} size="7rem" />
          ))}
        </div>
      </Part>
      <Part id="icons" title="Icons">
        <div className="g-row">
          <Icon name="terminal-window" /> <Icon name="seal-check" /> <Icon name="gauge" /> <Icon name="video-camera" />
        </div>
      </Part>
    </main>
    <SiteFooter
      say="Made by versatile.sh"
      round={[
        { href: 'https://github.com/versatile-sh', icon: 'github-logo', label: 'GitHub' },
        { href: 'https://versatile.sh/links', icon: 'discord-logo', label: 'Discord' },
      ]}
      columns={[
        { title: 'Product', ways: [{ href: '#a', label: 'Install' }, { href: '#b', label: 'Benchmarks' }] },
        { title: 'Docs', ways: [{ href: '#c', label: 'Start here' }, { href: '#d', label: 'Commands' }] },
        { title: 'Project', ways: [{ href: '#e', label: 'License' }, { href: '#f', label: 'Contribute' }] },
      ]}
      outline={PHRASE.vxc}
    />
  </>
)

const root = document.getElementById('root')
if (root) createRoot(root).render(<Gallery />)
