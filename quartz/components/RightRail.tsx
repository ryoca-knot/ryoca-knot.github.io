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

export interface RailPage {
  // key color name (--key-{key}), e.g. "about"
  key: "about" | "trif" | "activity" | "blog" | "links"
  // slugs (and slug prefixes) of the subpages that belong to this item
  match: string[]
}

interface Options {
  // which item each subpage belongs to (its color), as in SiteNav's slug / match
  pages: RailPage[]
}

// Buttons fixed to the right edge of the screen (E plan 4): search, light/dark, back to the
// top of the page. Subpages get a fourth one above them that leads to the top page (6.1).
// It replaces the old header (SiteNav).
export default ((opts: Options) => {
  const RightRail: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const current = fileData.slug!
    const isHome = current === "index"
    const page = opts.pages.find((p) =>
      p.match.some((s) => current === s || current.startsWith(s + "/")),
    )
    const t = i18n(cfg.locale).components
    const placeholder = t.search.searchBarPlaceholder

    return (
      <div class="right-rail" data-page-key={isHome ? "top" : (page?.key ?? "none")}>
        {!isHome && (
          <a class="rail-btn rail-btn-home" href={pathToRoot(current)} aria-label="トップページへ">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path
                d="M3 9.5 10 3.5l7 6V17H12.5v-4.5h-5V17H3z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        )}
        <div class="search rail-search">
          <button
            type="button"
            class="search-button rail-btn rail-btn-search"
            aria-label="サイト内を検索"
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
                  type="search"
                  aria-label="サイト内を検索"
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
              d="M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
          </svg>
          <svg class="icon-sun" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <circle cx="10" cy="10" r="3.5" />
              <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4" />
            </g>
          </svg>
        </button>
        {/* the top of this page (pages without a #top: rightRail.inline.ts scrolls up) */}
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
      <path d="M13.5 13.5 18 18" />
    </svg>
  )
}
