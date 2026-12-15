// Category buttons (top page Blog, Blog page): All / one per tag. They hide the posts of the
// other tags and update the count. Without JavaScript every post is shown.
document.addEventListener("nav", () => {
  for (const scope of document.querySelectorAll<HTMLElement>("[data-filter-scope]")) {
    const buttons = [...scope.querySelectorAll<HTMLButtonElement>(".e-filters .e-pill")]
    const items = [...scope.querySelectorAll<HTMLElement>("[data-tags]")]
    const count = scope.querySelector<HTMLElement>(".e-count")

    const onClick = (e: Event) => {
      const button = e.currentTarget as HTMLButtonElement
      const tag = button.dataset.tag ?? ""
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === button))
      let shown = 0
      for (const item of items) {
        item.hidden = tag !== "" && !(item.dataset.tags ?? "").split(" ").includes(tag)
        if (!item.hidden) shown++
      }
      if (count) count.textContent = String(shown)
      scope.dispatchEvent(new CustomEvent("e-filter"))
    }
    for (const b of buttons) {
      b.addEventListener("click", onClick)
      window.addCleanup(() => b.removeEventListener("click", onClick))
    }
  }
})
