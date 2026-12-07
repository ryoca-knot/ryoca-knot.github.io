import { concatenateResources } from "../util/resources"
import { pathToRoot, resolveRelative, SimpleSlug } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { i18n } from "../i18n"
import style from "./styles/siteNav.scss"

interface NavLink {
  label: string
  // "/" for home, otherwise a slug such as "about" or "blog"
  slug: string
  // extra slug prefixes that also mark this link as active (e.g. "Diary" folder)
  match?: string[]
  // id rendered as data-t; the active link's key picks the page's key color
  key?: string
  // page key color: light = deep color (light theme), dark = pale color (dark theme)
  color?: { light: string; dark: string }
  // text of the vertical tab at the right edge while this link is active
  tab?: string
}

type SiteNavConfig = {
  // logo text (Instrument Serif Italic); falls back to the page title
  logo?: string
  links: NavLink[]
  // pill button at the right ("LISTEN ↗"), e.g. the latest mix
  listen?: { label: string; url: string }
  // extra components (search, darkmode, ...) placed at the right edge
  components?: QuartzComponent[]
}

export default ((config: SiteNavConfig) => {
  const components = config.components ?? []

  const SiteNav: QuartzComponent = (props: QuartzComponentProps) => {
    const { fileData, cfg } = props
    const current = fileData.slug!
    const title = cfg?.pageTitle ?? i18n(cfg.locale).propertyDefaults.title

    const isActive = (link: NavLink) => {
      const own = link.slug === "/" ? current === "index" : false
      return (
        own ||
        [link.slug, ...(link.match ?? [])]
          .filter((s) => s !== "/")
          .some((s) => current === s || current.startsWith(s + "/"))
      )
    }
    const active = config.links.find(isActive)

    return (
      <>
        <nav class="site-nav">
          <a class="site-nav-title" href={pathToRoot(current)}>
            {config.logo ?? title}
          </a>
          <ul class="site-nav-links">
            {config.links.map((link) => (
              <li>
                <a
                  class={link === active ? "active" : ""}
                  data-t={link.key}
                  href={
                    link.slug === "/"
                      ? pathToRoot(current)
                      : resolveRelative(current, link.slug as SimpleSlug)
                  }
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div class="site-nav-tools">
            {config.listen && (
              <a
                class="pill pill-key site-nav-listen"
                href={config.listen.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {config.listen.label} <span aria-hidden="true">↗</span>
              </a>
            )}
            {components.map((C) => (
              <C {...props} />
            ))}
          </div>
        </nav>
        {/* vertical Japanese tab fixed to the right edge, filled with the key color */}
        {active?.tab && (
          <div class="v-tab" lang="ja" aria-hidden="true">
            <span>{active.tab}</span>
          </div>
        )}
      </>
    )
  }

  SiteNav.afterDOMLoaded = concatenateResources(...components.map((c) => c.afterDOMLoaded))
  SiteNav.beforeDOMLoaded = concatenateResources(...components.map((c) => c.beforeDOMLoaded))
  // The active link's colors become the page's key color:
  //   --key       deep color in the light theme, pale color in the dark theme
  //   --key-on    text on a --key fill
  //   --secondary Quartz's link color, follows --key
  //   --key-fill / --key-soft the original deep / pale pair (both themes)
  const colorRules = config.links
    .filter((link) => link.key && link.color)
    .map((link) => {
      const { light, dark } = link.color!
      const page = `body:has(.site-nav-links a.active[data-t="${link.key}"])`
      return `${page} { --key: ${light}; --secondary: ${light}; --key-fill: ${light}; --key-soft: ${dark}; }
:root[saved-theme="dark"] ${page} { --key: ${dark}; --secondary: ${dark}; }`
    })
    .join("\n")

  SiteNav.css = concatenateResources(style, colorRules, ...components.map((c) => c.css))

  return SiteNav
}) satisfies QuartzComponentConstructor<SiteNavConfig>
