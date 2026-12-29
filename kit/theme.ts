const KEY = 'theme'

/** Runs before the first paint: a page is light, whatever the system says, unless the reader chose dark. */
export const themeScript = `(()=>{const f=()=>{let t;try{t=localStorage.getItem("${KEY}")}catch{}document.documentElement.classList.toggle("dark",t==="dark")};f();addEventListener("storage",f)})()`

function turn(): void {
  const dark = document.documentElement.classList.toggle('dark')
  try {
    localStorage.setItem(KEY, dark ? 'dark' : 'light')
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
