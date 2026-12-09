import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { pathToRoot } from "../util/path"
import { i18n } from "../i18n"
import { concatenateResources } from "../util/resources"
// Quartz's own search and theme toggle: same scripts, new look
// @ts-ignore
import searchScript from "./scripts/search.inline"
// @ts-ignore
import darkmodeScript from "./scripts/darkmode.inline"
// @ts-ignore
import railScript from "./scripts/rightRail.inline"
import searchStyle from "./styles/search.scss"
import style from "./styles/rightRail.scss"

export interface RailItem {
  // in-page anchor on the top page, e.g. "about"
  id: string
  // vertical tab text, e.g. "プロフィール"
  label: string
  // key color name (--key-{key}), e.g. "about"
  key: "about" | "trif" | "activity" | "blog" | "links"
  // slugs (and slug prefixes) of the subpages that belong to this item
  match?: string[]
}

interface Options {
  items: RailItem[]
}

// Fixed column at the right edge: search, light/dark, the table of contents, back to top.
// It replaces the old header (SiteNav), on the top page and on every subpage.
export default ((opts: Options) => {
  const RightRail: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const current = fileData.slug!
    const isHome = current === "index"
    // on subpages the tabs lead to the sections of the top page
    const base = isHome ? "" : `${pathToRoot(current)}/`
    const pageItem = opts.items.find((item) =>
      (item.match ?? []).some((s) => current === s || current.startsWith(s + "/")),
    )
    const t = i18n(cfg.locale).components
    const placeholder = t.search.searchBarPlaceholder

    return (
      <div class="right-rail" data-page-key={isHome ? "top" : (pageItem?.key ?? "top")}>
        <div class="rail-tools">
          <div class="search rail-search">
            <button
              type="button"
              class="search-button rail-btn rail-btn-search"
              aria-label={t.search.title}
              aria-expanded="false"
              aria-controls="rail-search-panel"
            >
              <SearchIcon />
            </button>
            <div class="search-container" id="rail-search-panel">
              <div class="search-space" role="search">
                <div class="rail-search-field">
                  <SearchIcon />
                  <input
                    autocomplete="off"
                    class="search-bar"
                    name="search"
                    type="text"
                    aria-label={placeholder}
                    placeholder={placeholder}
                  />
                  <button type="button" class="rail-search-close" aria-label="検索を閉じる">
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
                <div class="search-layout" data-preview="false"></div>
              </div>
            </div>
          </div>
          <button
            type="button"
            class="darkmode rail-btn rail-btn-theme"
            aria-label={t.themeToggle.darkMode}
            aria-pressed="false"
          >
            {/* light: moon (go dark), dark: sun (go light) */}
            <svg class="icon-moon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path
                d="M16.5 12.3A7 7 0 0 1 7.7 3.5a7 7 0 1 0 8.8 8.8Z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
            <svg class="icon-sun" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                <circle cx="10" cy="10" r="3.6" />
                <path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" />
              </g>
            </svg>
          </button>
        </div>
        <nav class="rail-tabs" aria-label="ページ内の目次">
          {opts.items.map((item) => (
            <a
              class="rail-tab"
              data-k={item.key}
              href={`${base}#${item.id}`}
              aria-current={pageItem === item ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        {/* the top of this page (subpages have no #top: rightRail.inline.ts scrolls up) */}
        <a class="rail-btn rail-btn-top" href="#top" aria-label="ページの先頭へ">
          <span aria-hidden="true">↑</span>
        </a>
      </div>
    )
  }

  RightRail.beforeDOMLoaded = darkmodeScript
  RightRail.afterDOMLoaded = concatenateResources(searchScript, railScript)
  RightRail.css = concatenateResources(searchStyle, style)
  return RightRail
}) satisfies QuartzComponentConstructor<Options>

function SearchIcon() {
  return (
    <svg
      class="rail-search-icon"
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="6" />
      <path d="M13.5 13.5 18 18" stroke-linecap="round" />
    </svg>
  )
}
