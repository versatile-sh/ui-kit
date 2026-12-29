import { vars } from '../kit'

/** An article as the docs layer styles it, written by hand with the markup of Fumadocs. */
export const DocsSample = () => (
  <article className="prose g-docs">
    <h2>Install</h2>
    <p>
      The guide opens with one sentence, a <a href="#docs">link inside it</a> and <code>inline code</code>.
    </p>
    <pre className="k-code">{'go install versatile.sh/vxc@latest\nvxc lint ./...'}</pre>
    <h3>Commands</h3>
    <div>
      <table>
        <thead>
          <tr>
            <th>Command</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>vxc lint</td>
            <td>Reads the code and says what is wrong.</td>
          </tr>
          <tr>
            <td>vxc fmt</td>
            <td>Writes the code in one shape.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div className="g-callout" style={vars({ '--callout-color': 'var(--color-fd-warning)' })}>
      <p>A callout says what goes wrong when a step is skipped.</p>
    </div>
    <div className="fd-steps">
      <div className="fd-step">
        <h4>Install the tool</h4>
        <p>One command, no setup.</p>
      </div>
      <div className="fd-step">
        <h4>Run it in the repository</h4>
        <p>It reads the configuration you have.</p>
      </div>
    </div>
    <blockquote>A sentence worth keeping apart.</blockquote>
  </article>
)
