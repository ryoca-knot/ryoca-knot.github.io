// Top page (E plan 2.1, 5.5)
// - #about / #trifourlium / #blog / #links in the URL open that row and scroll to it,
//   also on hashchange and for in-page links to a row

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function rowFor(hash: string): HTMLDetailsElement | null {
  const id = decodeURIComponent(hash.replace(/^#/, ""))
  const el = id ? document.getElementById(id) : null
  return el?.closest<HTMLDetailsElement>(".e-home details") ?? null
}

function reveal(row: HTMLDetailsElement) {
  row.open = true
  requestAnimationFrame(() =>
    row.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }),
  )
}

document.addEventListener("nav", () => {
  const home = document.querySelector<HTMLElement>(".e-home")
  if (!home) return

  // the hash of the address
  const fromHash = () => {
    const row = rowFor(location.hash)
    if (row) reveal(row)
  }
  fromHash()
  window.addEventListener("hashchange", fromHash)
  window.addCleanup(() => window.removeEventListener("hashchange", fromHash))

  // links on this page to a row: open it first (the router then scrolls to it)
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href*='#']")
    if (!a) return
    const url = new URL(a.href, location.href)
    if (url.pathname !== location.pathname) return
    const row = rowFor(url.hash)
    if (row) row.open = true
  }
  document.addEventListener("click", onClick)
  window.addCleanup(() => document.removeEventListener("click", onClick))
})
