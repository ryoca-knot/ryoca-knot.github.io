import { ComponentChildren } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { formatDate, getDate } from "./Date"
import { EVENTS_SLUG, findPage, readEvents, readLinks, SiteLink } from "./siteData"
import { recentPosts } from "./portalParts"
import { Icon } from "./icons"
import { contourPaths } from "./homeContour"
import { introParagraphs, PageBody, readLinkCards, render, SubHead, splitPage } from "./homeContent"
import { toString } from "hast-util-to-string"
// @ts-ignore
import script from "./scripts/onePageHome.inline"
import style from "./styles/onePageHome.scss"

// Section heading: English title in the item's color + Japanese subtitle
interface Heading {
  en: string
  ja: string
}

// Texts shown only on the top page (D plan 0.2-1: passed from quartz.layout.ts)
interface Options {
  hero: {
    // italic line under the name
    tagline: string
    // small vertical text at the left edge (decoration)
    side?: string
  }
  about: {
    heading: Heading
    slug: string
    more: string
  }
  trifourlium: {
    slug: string
    label: string
    place: string
    // paragraphs before the first heading shown above the links
    intro: number
    // section of the page holding the link cards ("各種リンク")
    linksSection: string
    more: string
  }
  activity: {
    heading: Heading
    lines: string[]
    more: string
  }
  blog: {
    heading: Heading
    slug: string
    intro: string
    more: string
    // display names per tag (e.g. music -> NowListening); others are capitalized
    labels?: Record<string, string>
  }
  links: {
    heading: Heading
    // page whose frontmatter has `links:` (index after the move in D plan 2.3)
    sources: string[]
    note: [string, string]
    // icons shown as "icon + id" (the id is the first part of `note`)
    idStyle: string[]
    // icon of the first cell (mail)
    first: string
  }
}

// icons for the link cards of the Trifourlium page, by host
const hostIcons: Record<string, string> = {
  "x.com": "x",
  "twitter.com": "x",
  "twitch.tv": "twitch",
  "mixcloud.com": "mixcloud",
  "bandcamp.com": "bandcamp",
  "discord.com": "discord",
}

function iconFor(host?: string) {
  if (!host) return "link"
  const h = host.replace(/^www\./, "")
  const hit = Object.keys(hostIcons).find((k) => h === k || h.endsWith("." + k))
  return hit ? hostIcons[hit] : "link"
}

function SectionHead(props: { id: string; heading: Heading; children?: ComponentChildren }) {
  return (
    <div class="d-head">
      <h2 id={`${props.id}-h`} class="d-h2">
        <span class="d-h2-en">{props.heading.en}</span>
        <span class="d-h2-ja">{props.heading.ja}</span>
      </h2>
      {props.children}
    </div>
  )
}

// "→" row leading to another page
function MoreLink(props: { href: string; children: ComponentChildren }) {
  return (
    <div class="d-more-row">
      <a class="d-more" href={props.href}>
        <span>{props.children}</span>
        <span class="d-dot" aria-hidden="true">
          →
        </span>
      </a>
    </div>
  )
}

// "↓" row that opens in place
function Fold(props: { label: string; children: ComponentChildren }) {
  return (
    <details class="d-fold">
      <summary class="d-more">
        <span>{props.label}</span>
        <span class="d-dot" aria-hidden="true">
          ↓
        </span>
      </summary>
      <div class="d-fold-body">{props.children}</div>
    </details>
  )
}

export default ((opts: Options) => {
  const OnePageHome: QuartzComponent = ({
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

    const aboutPage = findPage(allFiles, opts.about.slug)
    const trifPage = findPage(allFiles, opts.trifourlium.slug)
    const events = readEvents(findPage(allFiles, EVENTS_SLUG))
    const posts = recentPosts(cfg, allFiles)

    return (
      <div class={`one-page ${displayClass ?? ""}`}>
        <Hero name={name} {...opts.hero} />

        {/* About */}
        <section class="d-sec" id="about" data-k="about" aria-labelledby="about-h">
          <SectionHead id="about" heading={opts.about.heading} />
          <div class="d-row d-profile">
            <div class="d-c d-profile-img">
              {avatar ? (
                <img src={avatar} alt={`${name}のプロフィール画像`} />
              ) : (
                <div class="d-img-empty" aria-hidden="true" />
              )}
            </div>
            <div class="d-c d-span2 d-profile-text">
              <span class="d-profile-name">{name}</span>
              {reading && <span class="d-profile-reading">{reading}</span>}
              {origin && <span class="d-profile-origin">{origin}</span>}
              {bioRest.length > 0 && (
                <p class="d-profile-bio">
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
          {aboutPage && (
            <Fold label={opts.about.more}>
              <PageBody data={aboutPage} />
            </Fold>
          )}
        </section>

        {/* Trifourlium */}
        <section class="d-sec" id="trifourlium" data-k="trif" aria-labelledby="trifourlium-h">
          <div class="d-panel">
            <div class="d-panel-top">
              <span class="d-panel-label">{opts.trifourlium.label}</span>
              <span class="d-panel-place">{opts.trifourlium.place}</span>
            </div>
            <h2 id="trifourlium-h" class="d-panel-title">
              {trifPage?.frontmatter?.title ?? "Trifourlium"}
            </h2>
          </div>
          {trifPage && <TrifBody page={trifPage} opts={opts.trifourlium} />}
        </section>

        {/* Activity */}
        <section class="d-sec" id="activity" data-k="activity" aria-labelledby="activity-h">
          <SectionHead id="activity" heading={opts.activity.heading} />
          <div class="d-row">
            <div class="d-c d-span2 d-prose">
              {opts.activity.lines.map((l) => (
                <p>{l}</p>
              ))}
            </div>
          </div>
          <MoreLink href={rel(EVENTS_SLUG)}>
            {opts.activity.more}（{events.length}件）
          </MoreLink>
        </section>

        {/* Blog */}
        <BlogSection
          posts={posts}
          cfg={cfg}
          current={current}
          opts={opts.blog}
          legend={blogLegend(findPage(allFiles, opts.blog.slug))}
        />

        {/* Links */}
        <LinksSection
          opts={opts.links}
          links={readLinks(
            opts.links.sources
              .map((s) => findPage(allFiles, s))
              .find((p) => readLinks(p).length > 0),
          )}
        />
      </div>
    )
  }

  OnePageHome.css = style
  OnePageHome.afterDOMLoaded = script
  return OnePageHome
}) satisfies QuartzComponentConstructor<Options>

function Hero(props: { name: string; tagline: string; side?: string }) {
  return (
    <section class="d-hero" id="top">
      <svg
        class="d-contour"
        aria-hidden="true"
        viewBox="0 0 1280 420"
        preserveAspectRatio="xMaxYMin meet"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
      >
        {contourPaths.map((d) => (
          <path d={d} vector-effect="non-scaling-stroke" />
        ))}
      </svg>
      {props.side && (
        <span class="d-side" aria-hidden="true">
          {props.side}
        </span>
      )}
      <h1 class="d-name">{props.name}</h1>
      <p class="d-tagline">{props.tagline}</p>
    </section>
  )
}

function TrifBody({ page, opts }: { page: QuartzPluginData; opts: Options["trifourlium"] }) {
  const fp = page.filePath!
  const intro = introParagraphs(page, opts.intro)
  const cards = readLinkCards(page, opts.linksSection)
  return (
    <>
      {intro.length > 0 && (
        <div class="d-row">
          <div class="d-c d-span2 d-prose d-trif-intro">{render(fp, intro)}</div>
        </div>
      )}
      {cards.length > 0 && (
        <>
          <SubHead first>{opts.linksSection}_</SubHead>
          <ul class="d-tiles">
            {cards.map((c) => (
              <li class="d-c d-linkcard">
                {c.label && <span class="d-linkcard-label">{c.label}</span>}
                <a class="d-link" href={c.url} target="_blank" rel="noopener noreferrer">
                  <span class="d-icon">
                    <Icon name={iconFor(c.host)} size={20} />
                  </span>
                  <span class="d-link-text">
                    <span class="d-link-name">{c.title}</span>
                    {c.description && <span class="d-link-desc">{c.description}</span>}
                    {c.host && <span class="d-link-host">{c.host}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <Fold label={opts.more}>
        <PageBody data={page} intro={false} omit={[opts.linksSection]} />
      </Fold>
    </>
  )
}

// "日記: Diary. ／ 音楽: NowListening": the list on the blog page
function blogLegend(page: QuartzPluginData | undefined): string | undefined {
  const list = splitPage(page).intro.find((n) => n.tagName === "ul")
  if (!list) return undefined
  const items = list.children
    .filter((c) => c.type === "element" && c.tagName === "li")
    .map((li) => toString(li).trim())
  return items.length > 0 ? items.join(" ／ ") : undefined
}

function BlogSection(props: {
  posts: QuartzPluginData[]
  cfg: QuartzComponentProps["cfg"]
  current: FullSlug
  opts: Options["blog"]
  legend?: string
}) {
  const { posts, cfg, current, opts } = props
  const label = (tag: string) => opts.labels?.[tag] ?? tag.charAt(0).toUpperCase() + tag.slice(1)
  const counts = new Map<string, number>()
  for (const p of posts) {
    for (const tag of p.frontmatter?.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  const tags = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

  return (
    <section class="d-sec" id="blog" data-k="blog" aria-labelledby="blog-h">
      <SectionHead id="blog" heading={opts.heading}>
        <div class="d-arrows">
          <button type="button" class="d-arrow" data-dir="-1" aria-label="前の記事へ">
            ←
          </button>
          <button type="button" class="d-arrow" data-dir="1" aria-label="次の記事へ">
            →
          </button>
        </div>
      </SectionHead>
      <div class="d-blog-bar">
        <p class="d-blog-intro">{opts.intro}</p>
        {props.legend && <p class="d-blog-legend">{props.legend}</p>}
        <div class="d-filters" role="group" aria-label="カテゴリ">
          <button type="button" class="d-filter" data-tag="" aria-pressed="true">
            All<span class="d-filter-n">{posts.length}</span>
          </button>
          {tags.map(([tag, n]) => (
            <button type="button" class="d-filter" data-tag={tag} aria-pressed="false">
              {label(tag)}
              <span class="d-filter-n">{n}</span>
            </button>
          ))}
        </div>
      </div>
      <ul class="d-posts" tabIndex={0} aria-label="記事">
        {posts.map((p) => {
          const date = getDate(cfg, p)
          const postTags = p.frontmatter?.tags ?? []
          return (
            <li class="d-post" data-tags={postTags.join(" ")}>
              <a href={resolveRelative(current, p.slug!)}>
                {date && (
                  <time class="d-post-date" datetime={date.toISOString()}>
                    {formatDate(date, "en-US")}
                  </time>
                )}
                <span class="d-post-title">{p.frontmatter?.title}</span>
                {postTags.length > 0 && (
                  <span class="d-post-tags">{postTags.map((t) => `#${t}`).join(" ")}</span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
      <MoreLink href={resolveRelative(current, opts.slug as FullSlug)}>
        {opts.more}（{posts.length}件）
      </MoreLink>
    </section>
  )
}

function LinksSection({ opts, links }: { opts: Options["links"]; links: SiteLink[] }) {
  const first = links.find((l) => l.icon === opts.first)
  const rest = links.filter((l) => l !== first)

  const Cell = ({ link }: { link: SiteLink }) => {
    const idStyle = opts.idStyle.includes(link.icon ?? "")
    const id = (link.note ?? link.label).split(" / ")[0]
    const inner = (
      <>
        <span class="d-icon">
          <Icon name={link.icon} size={20} />
        </span>
        {idStyle ? (
          <span class="d-link-id">{id}</span>
        ) : (
          <span class="d-link-text">
            <span class="d-link-name">{link.label}</span>
            {link.note && <span class="d-link-desc">{link.note}</span>}
          </span>
        )}
      </>
    )
    const href = link.url
    return href ? (
      <a
        class="d-c d-link"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={idStyle ? `${link.label} ${id}` : undefined}
      >
        {inner}
      </a>
    ) : (
      <div class="d-c d-link">{inner}</div>
    )
  }

  return (
    <section class="d-sec" id="links" data-k="links" aria-labelledby="links-h">
      <SectionHead id="links" heading={opts.heading} />
      <div class="d-tiles d-links">
        {first && <Cell link={first} />}
        <p class="d-c d-links-note">
          {opts.note[0]}
          <br />
          <span>{opts.note[1]}</span>
        </p>
        {rest.map((l) => (
          <Cell link={l} />
        ))}
      </div>
    </section>
  )
}
