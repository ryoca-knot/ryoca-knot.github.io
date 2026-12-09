// Right rail: keeps the ARIA state of the search and theme buttons in sync, wires the
// "×" of the search field, and scrolls to the top on pages without a #top section.
document.addEventListener("nav", () => {
  for (const rail of document.querySelectorAll<HTMLElement>(".right-rail")) {
    // search: aria-expanded follows Quartz's .active class on the container
    const button = rail.querySelector<HTMLButtonElement>(".search-button")
    const container = rail.querySelector<HTMLElement>(".search-container")
    if (button && container) {
      const sync = () =>
        button.setAttribute("aria-expanded", String(container.classList.contains("active")))
      sync()
      const observer = new MutationObserver(sync)
      observer.observe(container, { attributes: true, attributeFilter: ["class"] })
      window.addCleanup(() => observer.disconnect())

      // "×": Quartz closes the search when the backdrop itself is clicked
      const close = rail.querySelector<HTMLButtonElement>(".rail-search-close")
      const onClose = () => container.dispatchEvent(new MouseEvent("click"))
      close?.addEventListener("click", onClose)
      window.addCleanup(() => close?.removeEventListener("click", onClose))
    }

    // theme: aria-pressed = dark theme on
    const theme = rail.querySelector<HTMLButtonElement>(".rail-btn-theme")
    if (theme) {
      const syncTheme = () =>
        theme.setAttribute(
          "aria-pressed",
          String(document.documentElement.getAttribute("saved-theme") === "dark"),
        )
      syncTheme()
      document.addEventListener("themechange", syncTheme)
      window.addCleanup(() => document.removeEventListener("themechange", syncTheme))
    }

    // ↑ on a page without a #top section
    const top = rail.querySelector<HTMLAnchorElement>(".rail-btn-top")
    const toTop = (e: MouseEvent) => {
      if (document.getElementById("top")) return
      e.preventDefault()
      window.scrollTo({ top: 0 })
    }
    top?.addEventListener("click", toTop)
    window.addCleanup(() => top?.removeEventListener("click", toTop))
  }
})
