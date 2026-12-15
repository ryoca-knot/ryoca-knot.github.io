import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { formatDate, getDate } from "./Date"
import { EVENTS_SLUG, findPage, readLinks, SiteLink } from "./siteData"
import { recentPosts } from "./portalParts"
import { Icon } from "./icons"
import { introParagraphs, readLinkCards, render, splitPage } from "./homeContent"
import { toString } from "hast-util-to-string"
import { concatenateResources } from "../util/resources"
// @ts-ignore
import script from "./scripts/eHome.inline"
// @ts-ignore
import filterScript from "./scripts/eFilters.inline"
import style from "./styles/eHome.scss"

type Key = "about" | "trif" | "activity" | "blog" | "links"

// Texts shown only on the top page (E plan 0.2-1, 5): passed from quartz.layout.ts.
// Everything else is read from content/ (index.md, trifourlium.md, events.md, blog.md, posts).
interface Options {
  about: {
    title: string
    label: string
    slug: string
    more: string
  }
  trifourlium: {
    title: string
    label: string
    slug: string
    // paragraphs before the first heading of the page
    intro: number
    // section of the page holding the link cards ("各種リンク")
    linksSection: string
    more: string
    // picture behind the row, from the site root (e.g. "static/teien.jpg")
    image?: string
  }
  activity: {
    title: string
    // picture behind the row, from the site root
    image?: string
    label: string
  }
  blog: {
    title: string
    // picture behind the row, from the site root
    image?: string
    // "最新：" + the newest post's title
    latest: string
    slug: string
    intro: string
    more: string
    // display names per tag (e.g. music -> NowListening); others are capitalized
    labels?: Record<string, string>
  }
  links: {
    title: string
    // picture behind the row, from the site root
    image?: string
    label: string
    // pages whose frontmatter may hold `links:` (the first one that has them is used)
    sources: string[]
    note: [string, string]
    // icons shown as "icon + id" (the id is the first part of `note`)
    idStyle: string[]
    // icon of the first cell (mail)
    first: string
  }
}

// icons for the link cards of the Trifourlium page, by host (VRChat / Booth: none yet)
const hostIcons: Record<string, string> = {
  "x.com": "x",
  "twitter.com": "x",
  "twitch.tv": "twitch",
  "mixcloud.com": "mixcloud",
  "bandcamp.com": "bandcamp",
  "discord.com": "discord",
}

export function iconFor(host?: string) {
  if (!host) return "link"
  const h = host.replace(/^www\./, "")
  const hit = Object.keys(hostIcons).find((k) => h === k || h.endsWith("." + k))
  return hit ? hostIcons[hit] : "link"
}

// "〜を見る →": the last row of a panel, leading to another page
export function MoreLink(props: { href: string; children: ComponentChildren }) {
  return (
    <div class="e-more-row">
      <a class="e-more" href={props.href}>
        <span>{props.children}</span>
        <span class="e-dot" aria-hidden="true">
          →
        </span>
      </a>
    </div>
  )
}

// a headline row that opens in place (5.2)
// the picture fills the gap between the heading and the label / triangle
// x / y: which part of the picture shows (e.g. "20%"); the middle if left out
// size: zoom, as a width of the strip (e.g. "160%"); the whole width fits if left out
function RowPic(props: { bg: string; x?: string; y?: string; size?: string }) {
  const style = [
    `--row-bg: url("${props.bg}")`,
    props.x && `--row-bg-x: ${props.x}`,
    props.y && `--row-bg-y: ${props.y}`,
    props.size && `--row-bg-size: ${props.size} auto`,
  ]
    .filter(Boolean)
    .join("; ")
  return <span class="e-row-pic" aria-hidden="true" style={style} />
}

function Row(props: {
  id: string
  k: Key
  title: string
  label: ComponentChildren
  // a picture laid behind the row, cropped to a thin strip
  // bgX / bgY / bgSize: as in RowPic
  bg?: string
  bgX?: string
  bgY?: string
  bgSize?: string
  children: ComponentChildren
}) {
  return (
    <details class="e-row" id={props.id} data-k={props.k}>
      <summary class={props.bg ? "e-row-bg" : undefined}>
        <span class="e-h">{props.title}</span>
        {props.bg && <RowPic bg={props.bg} x={props.bgX} y={props.bgY} size={props.bgSize} />}
        <span class="e-lab">{props.label}</span>
        <span class="e-tri" aria-hidden="true" />
      </summary>
      <div class="e-panel">{props.children}</div>
    </details>
  )
}

export default ((opts: Options) => {
  const EHome: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => {
    const current = fileData.slug!
    const rel = (slug: string) => resolveRelative(current, slug as FullSlug)
    const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
    const name = (fm.name as string | undefined) ?? cfg.pageTitle
    const reading = fm.reading as string | undefined
    // bio: the first line is where RyoCa is from, the rest is the introduction
    const [origin, ...bioRest] = String(fm.bio ?? "")
      .trim()
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
    const avatar = fm.avatar ? joinSegments(pathToRoot(current), fm.avatar as string) : undefined

    const trifPage = findPage(allFiles, opts.trifourlium.slug)
    // a picture path from the site root -> relative to this page
    const pic = (src?: string) => (src ? joinSegments(pathToRoot(current), src) : undefined)
    const posts = recentPosts(cfg, allFiles)
    const links = readLinks(
      opts.links.sources.map((s) => findPage(allFiles, s)).find((p) => readLinks(p).length > 0),
    )

    return (
      <div class={`e-home ${displayClass ?? ""}`}>
        {/* logo (5.1) */}
        <section id="top" class="e-top">
          {/* the logo (mark + name): black in light, white in dark; the h1 reads as the name */}
          <h1 class="e-logo">
            <img
              class="e-logo-light"
              src={joinSegments(pathToRoot(current), "static/logo/horizontal_black.png")}
              alt={name}
              width={5207}
              height={852}
            />
            <img
              class="e-logo-dark"
              src={joinSegments(pathToRoot(current), "static/logo/horizontal_white.png")}
              alt=""
              width={5207}
              height={852}
            />
          </h1>
        </section>

        <nav class="e-list" aria-label="ページの目次">
          {/* About (5.3) */}
          <Row
            id="about"
            k="about"
            title={opts.about.title}
            label={opts.about.label}
            bg={avatar}
            bgY="55%"
          >
            <div class="e-g3 e-bb e-about">
              <div class="e-c e-br e-about-photo">
                {avatar ? (
                  <img src={avatar} alt={`${name}のプロフィール画像`} loading="lazy" />
                ) : (
                  <div class="e-ph" aria-hidden="true" />
                )}
              </div>
              <div class="e-c e-span2 e-about-text">
                {/* name, reading, origin: beside the photo on phones */}
                <span class="e-about-head">
                  <span class="e-name">{name}</span>
                  {reading && <span class="e-about-reading">{reading}</span>}
                  {origin && <span class="e-about-origin">{origin}</span>}
                </span>
                {bioRest.length > 0 && (
                  <p class="e-about-bio">
                    {bioRest.map((line, i) => (
                      <>
                        {i > 0 && <br />}
                        {line}
                      </>
                    ))}
                  </p>
                )}
              </div>
            </div>
            <MoreLink href={rel(opts.about.slug)}>{opts.about.more}</MoreLink>
          </Row>

          {/* Trifourlium (5.4) */}
          <Row
            id="trifourlium"
            k="trif"
            title={opts.trifourlium.title}
            label={opts.trifourlium.label}
            bg={pic(opts.trifourlium.image)}
            bgX="20%"
            bgY="15%"
            bgSize="300%"
          >
            {trifPage && <TrifPanel page={trifPage} opts={opts.trifourlium} />}
            <MoreLink href={rel(opts.trifourlium.slug)}>{opts.trifourlium.more}</MoreLink>
          </Row>

          {/* Activity: goes to the gigs page */}
          <a
            class={opts.activity.image ? "e-go e-row-bg" : "e-go"}
            href={rel(EVENTS_SLUG)}
            data-k="activity"
          >
            <span class="e-h">{opts.activity.title}</span>
            {opts.activity.image && (
              <RowPic bg={pic(opts.activity.image)!} x="10%" y="40%" size="160%" />
            )}
            <span class="e-lab">{opts.activity.label}</span>
            <span class="e-tri e-tri-go" aria-hidden="true" />
          </a>

          {/* Blog (5.5) */}
          <Row
            id="blog"
            k="blog"
            title={opts.blog.title}
            label={posts[0] ? `${opts.blog.latest}${posts[0].frontmatter?.title ?? ""}` : ""}
            bg={pic(opts.blog.image)}
          >
            <BlogPanel
              posts={posts}
              cfg={cfg}
              current={current}
              opts={opts.blog}
              legend={blogLegend(findPage(allFiles, opts.blog.slug))}
            />
          </Row>

          {/* Links & Contact (5.6) */}
          <Row
            id="links"
            k="links"
            title={opts.links.title}
            label={opts.links.label}
            bg={pic(opts.links.image)}
          >
            <LinksPanel opts={opts.links} links={links} />
          </Row>
        </nav>
      </div>
    )
  }

  EHome.css = style
  EHome.afterDOMLoaded = concatenateResources(filterScript, script)
  return EHome
}) satisfies QuartzComponentConstructor<Options>

// link cards of one section of a page ("各種リンク"), three to a row
export function TrifCards({ page, section }: { page: QuartzPluginData; section: string }) {
  const cards = readLinkCards(page, section)
  if (cards.length === 0) return null
  return (
    <ul class="e-g3 e-bb e-cards">
      {cards.map((c, i) => (
        <li class={`e-c e-card-cell ${i % 3 < 2 ? "e-br" : ""}`}>
          {c.label && <span class="e-card-label">{c.label}</span>}
          <a class="e-card" href={c.url} target="_blank" rel="noopener noreferrer">
            <span class="e-icon">
              <Icon name={iconFor(c.host)} size={20} />
            </span>
            <span class="e-card-text">
              <span class="e-card-name">{c.title}</span>
              {c.description && <span class="e-card-desc">{c.description}</span>}
              {c.host && <span class="e-card-host">{c.host}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

function TrifPanel({ page, opts }: { page: QuartzPluginData; opts: Options["trifourlium"] }) {
  const intro = introParagraphs(page, opts.intro)
  return (
    <>
      {intro.length > 0 && (
        <div class="e-g3">
          <div class="e-c e-span2 e-trif-intro">{render(page.filePath!, intro)}</div>
        </div>
      )}
      <h3 class="e-label first">{opts.linksSection}_</h3>
      <TrifCards page={page} section={opts.linksSection} />
    </>
  )
}

// "日記: Diary. ／ 音楽: NowListening": the list on the blog page
export function blogLegend(page: QuartzPluginData | undefined): string | undefined {
  const list = splitPage(page).intro.find((n) => n.tagName === "ul")
  if (!list) return undefined
  const items = list.children
    .filter((c) => c.type === "element" && c.tagName === "li")
    .map((li) => toString(li).trim())
  return items.length > 0 ? items.join(" ／ ") : undefined
}

// category buttons (All + one per tag, most posts first) for a list of posts
export function Filters(props: { posts: QuartzPluginData[]; labels?: Record<string, string> }) {
  const label = (tag: string) => props.labels?.[tag] ?? tag.charAt(0).toUpperCase() + tag.slice(1)
  const counts = new Map<string, number>()
  for (const p of props.posts) {
    for (const tag of p.frontmatter?.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  const tags = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  return (
    <div class="e-filters" role="group" aria-label="カテゴリ">
      <button type="button" class="e-pill" data-tag="" aria-pressed="true">
        All<span class="e-pill-n">{props.posts.length}</span>
      </button>
      {tags.map(([tag, n]) => (
        <button type="button" class="e-pill" data-tag={tag} aria-pressed="false">
          {label(tag)}
          <span class="e-pill-n">{n}</span>
        </button>
      ))}
    </div>
  )
}

function BlogPanel(props: {
  posts: QuartzPluginData[]
  cfg: QuartzComponentProps["cfg"]
  current: FullSlug
  opts: Options["blog"]
  legend?: string
}) {
  const { posts, cfg, current, opts } = props
  return (
    <div class="e-blog" data-filter-scope>
      <div class="e-arrows">
        <button type="button" class="e-arrow" data-dir="-1" aria-label="前の記事へ">
          ←
        </button>
        <button type="button" class="e-arrow" data-dir="1" aria-label="次の記事へ">
          →
        </button>
      </div>
      <div class="e-blog-bar">
        <span class="e-blog-intro">{opts.intro}</span>
        {props.legend && <span class="e-blog-legend">{props.legend}</span>}
        <Filters posts={posts} labels={opts.labels} />
      </div>
      <ul class="e-track" tabIndex={0} aria-label="記事の一覧（左右の矢印キーでも送れます）">
        {posts.map((p) => {
          const date = getDate(cfg, p)
          const tags = p.frontmatter?.tags ?? []
          return (
            <li class="e-post" data-tags={tags.join(" ")}>
              <a href={resolveRelative(current, p.slug!)}>
                {date && (
                  <time class="e-post-date" datetime={date.toISOString()}>
                    {formatDate(date, "en-US")}
                  </time>
                )}
                <span class="e-post-title">{p.frontmatter?.title}</span>
                {tags.length > 0 && (
                  <span class="e-post-tags">{tags.map((t) => `#${t}`).join(" ")}</span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
      <MoreLink href={resolveRelative(current, opts.slug as FullSlug)}>
        {opts.more}（<span class="e-count">{posts.length}</span>件）
      </MoreLink>
    </div>
  )
}

function LinksPanel({ opts, links }: { opts: Options["links"]; links: SiteLink[] }) {
  const first = links.find((l) => l.icon === opts.first)
  const rest = links.filter((l) => l !== first)

  const Cell = ({ link, cls }: { link: SiteLink; cls: string }) => {
    const idStyle = opts.idStyle.includes(link.icon ?? "")
    const id = (link.note ?? link.label).split(" / ")[0]
    const inner = (
      <>
        <span class="e-icon">
          <Icon name={link.icon} size={20} />
        </span>
        {idStyle ? (
          <span class="e-card-id">{id}</span>
        ) : (
          <span class="e-card-text">
            <span class="e-card-name">{link.label}</span>
            {link.note && <span class="e-card-desc">{link.note}</span>}
          </span>
        )}
      </>
    )
    const aria = idStyle ? `${link.label} ${id}` : undefined
    // no URL (Discord): not a link
    return link.url ? (
      <a
        class={`e-c e-card ${cls}`}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={aria}
      >
        {inner}
      </a>
    ) : (
      <div class={`e-c e-card ${cls}`} role="group" aria-label={aria}>
        {inner}
      </div>
    )
  }

  return (
    <div class="e-g3 e-links">
      {first && <Cell link={first} cls="e-br e-bb" />}
      <p class="e-c e-span2 e-bb e-links-note">
        {opts.note[0]}
        <span class="e-sub">{opts.note[1]}</span>
      </p>
      {rest.map((l, i) => (
        <Cell link={l} cls={`e-bb ${i % 3 < 2 ? "e-br" : ""}`} />
      ))}
    </div>
  )
}
