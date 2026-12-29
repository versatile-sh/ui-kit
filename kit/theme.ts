const KEY = 'theme'
const BAR = { light: '#f8f8f9', dark: '#010101' }

/** Runs before the first paint: a page is light, whatever the system says, unless the reader chose dark. Put it after the `theme-color` tag, which it keeps in step. */
export const themeScript = `(()=>{const f=()=>{let t;try{t=localStorage.getItem("${KEY}")}catch{}const d=t==="dark";document.documentElement.classList.toggle("dark",d);document.querySelector('meta[name="theme-color"]')?.setAttribute("content",d?"${BAR.dark}":"${BAR.light}")};f();addEventListener("storage",f)})()`

function turn(): void {
  const theme = document.documentElement.classList.toggle('dark') ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[theme])
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    return
  }
}

/** Turns the page to its other theme. The new one opens as a circle around the control that was pressed. */
export function switchTheme(from?: Element | null): void {
  const root = document.documentElement
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    turn()
    return
  }
  const box = from?.getBoundingClientRect()
  const x = box ? box.left + box.width / 2 : innerWidth / 2
  const y = box ? box.top + box.height / 2 : 0
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.dataset['turning'] = ''
  const change = document.startViewTransition(turn)
  change.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        {
          duration: 520,
          easing: 'cubic-bezier(0.45, 0, 0.15, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    .catch(() => undefined)
  void change.finished.finally(() => delete root.dataset['turning'])
}
