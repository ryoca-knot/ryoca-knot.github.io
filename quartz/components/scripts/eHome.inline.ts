// Top page (E plan 2.1, 5.5)
// - #about / #trifourlium / #blog / #links in the URL open that row and scroll to it,
//   also on hashchange and for in-page links to a row
// - Blog: ← → move the card row by one card (also the arrow keys on the row)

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

  // ---- Blog: the card row ----
  const blog = home.querySelector<HTMLElement>(".e-blog")
  const track = blog?.querySelector<HTMLElement>(".e-track")
  if (!blog || !track) return

  const step = () => {
    const card = [...track.querySelectorAll<HTMLElement>(".e-post")].find((c) => !c.hidden)
    return card?.getBoundingClientRect().width || track.clientWidth / 3
  }
  const move = (dir: number) =>
    track.scrollBy({ left: dir * step(), behavior: reduced() ? "auto" : "smooth" })

  const arrows = [...blog.querySelectorAll<HTMLButtonElement>(".e-arrow")]
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2
    for (const a of arrows) {
      a.disabled = a.dataset.dir === "-1" ? track.scrollLeft <= 2 : track.scrollLeft >= max
    }
  }
  const onArrow = (e: Event) => move(Number((e.currentTarget as HTMLElement).dataset.dir))
  for (const a of arrows) {
    a.addEventListener("click", onArrow)
    window.addCleanup(() => a.removeEventListener("click", onArrow))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault()
      move(e.key === "ArrowRight" ? 1 : -1)
    }
  }
  track.addEventListener("keydown", onKey)
  window.addCleanup(() => track.removeEventListener("keydown", onKey))
  track.addEventListener("scroll", update, { passive: true })
  window.addCleanup(() => track.removeEventListener("scroll", update))
  window.addEventListener("resize", update)
  window.addCleanup(() => window.removeEventListener("resize", update))

  // a category picked: back to the first card
  const onFilter = () => {
    track.scrollTo({ left: 0 })
    update()
  }
  blog.addEventListener("e-filter", onFilter)
  window.addCleanup(() => blog.removeEventListener("e-filter", onFilter))

  // the row has no width while closed
  const row = blog.closest("details")
  row?.addEventListener("toggle", update)
  window.addCleanup(() => row?.removeEventListener("toggle", update))

  update()
})
