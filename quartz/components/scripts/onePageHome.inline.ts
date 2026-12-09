// Top page, Blog: ← → move the card row by one card, the category buttons filter it.
// Without JavaScript every post is shown and the row scrolls by itself.
document.addEventListener("nav", () => {
  const section = document.querySelector<HTMLElement>(".one-page #blog")
  const row = section?.querySelector<HTMLElement>(".d-posts")
  if (!section || !row) return

  const visible = () => [...row.querySelectorAll<HTMLElement>(".d-post")].filter((c) => !c.hidden)

  const step = (dir: number) => {
    const card = visible()[0]
    if (!card) return
    row.scrollBy({ left: dir * card.getBoundingClientRect().width, behavior: "smooth" })
  }

  const arrows = [...section.querySelectorAll<HTMLButtonElement>(".d-arrow")]
  const updateArrows = () => {
    const max = row.scrollWidth - row.clientWidth - 1
    for (const a of arrows) {
      a.disabled = a.dataset.dir === "-1" ? row.scrollLeft <= 0 : row.scrollLeft >= max
    }
  }
  const onArrow = (e: Event) => step(Number((e.currentTarget as HTMLElement).dataset.dir))
  for (const a of arrows) {
    a.addEventListener("click", onArrow)
    window.addCleanup(() => a.removeEventListener("click", onArrow))
  }
  row.addEventListener("scroll", updateArrows, { passive: true })
  window.addCleanup(() => row.removeEventListener("scroll", updateArrows))
  window.addEventListener("resize", updateArrows)
  window.addCleanup(() => window.removeEventListener("resize", updateArrows))

  const filters = [...section.querySelectorAll<HTMLButtonElement>(".d-filter")]
  const onFilter = (e: Event) => {
    const button = e.currentTarget as HTMLButtonElement
    const tag = button.dataset.tag ?? ""
    for (const f of filters) f.setAttribute("aria-pressed", String(f === button))
    for (const card of row.querySelectorAll<HTMLElement>(".d-post")) {
      card.hidden = tag !== "" && !(card.dataset.tags ?? "").split(" ").includes(tag)
    }
    row.scrollTo({ left: 0 })
    updateArrows()
  }
  for (const f of filters) {
    f.addEventListener("click", onFilter)
    window.addCleanup(() => f.removeEventListener("click", onFilter))
  }

  updateArrows()
})
