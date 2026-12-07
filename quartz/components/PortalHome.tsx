import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import {
  EVENTS_SLUG,
  findPage,
  formatEventDate,
  LINKS_SLUG,
  readEvents,
  readLinks,
  splitEvents,
  weekday,
} from "./siteData"
import { DataTable, PostCard, recentPosts, SectionHead } from "./portalParts"
import { LinkRow, LinkRows, linkRowsFrom } from "./LinkList"
import style from "./styles/portalHome.scss"

export interface Genre {
  name: string
  // 16 steps, "1" = lit
  pattern: string
  // UK garage: shift the even steps for a swing feel
  swing?: boolean
  // J-Pop: its own accent color instead of the key color
  accent?: boolean
}

interface Options {
  // italic line under the name, e.g. "DJ, from Niigata"
  tagline: string
  designation: string
  base: string
  organizer: { label: string; slug: string }
  genres: Genre[]
  portraitCredit?: string
  // LINKS_ 01: the latest mix
  listen: { label: string; url: string }
  // LINKS_ last row
  contact: { label: string; slug: string }
  event: {
    slug: string
    name: string
    concept: string
    // events.md titles containing this are editions of the event
    match: string
    flyer?: string
  }
  profile: { lead: string; slug: string }
  // display names per tag (e.g. music -> NOWLISTENING)
  tagLabels?: Record<string, string>
}

// Genre sequencer: one 16-step row per genre (the grid is decoration)
export function Sequencer({ genres }: { genres: Genre[] }) {
  return (
    <div class="sequencer">
      <div class="section-head">
        <span>GENRE_</span>
        <span>16 STEPS</span>
      </div>
      {genres.map((g) => (
        <div
          class={classNames(undefined, "seq-row", g.swing ? "swing" : "", g.accent ? "accent" : "")}
        >
          <span class="seq-name">{g.name}</span>
          <span class="seq-steps" aria-hidden="true">
            {g.pattern.split("").map((s) => (
              <i class={s === "1" ? "on" : ""} />
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}

// Home (slug "index"): hero, links, event, latest posts and profile, in priority order
export default ((opts: Options) => {
  const PortalHome: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => {
    const current = fileData.slug!
    const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
    const name = (fm.name as string | undefined) ?? cfg.pageTitle
    const bio = (fm.bio as string | undefined)?.trim()
    const avatar = joinSegments(
      pathToRoot(current),
      (fm.avatar as string | undefined) ?? "static/icon.png",
    )
    const rel = (slug: string) => resolveRelative(current, slug as FullSlug)

    // LINKS_: latest mix, links.md entries, contact
    const rows: LinkRow[] = [
      {
        label: opts.listen.label,
        href: opts.listen.url,
        external: true,
        big: true,
        right: (
          <span class="pill pill-key">
            PLAY <span aria-hidden="true">▶</span>
          </span>
        ),
      },
      ...linkRowsFrom(readLinks(findPage(allFiles, LINKS_SLUG))),
      {
        label: opts.contact.label,
        href: rel(opts.contact.slug),
        right: <span class="link-row-note mono">CONTACT_</span>,
      },
    ]

    // EVENT_: the next edition, or the latest one
    const editions = readEvents(findPage(allFiles, EVENTS_SLUG)).filter((e) =>
      e.title.includes(opts.event.match),
    )
    const { upcoming, past } = splitEvents(editions)
    const edition = upcoming[0] ?? past[0]

    const posts = recentPosts(cfg, allFiles, 3)

    return (
      <div class={classNames(displayClass, "portal-home")} lang="ja">
        {/* 1. hero */}
        <section class="home-hero">
          <h1 class="display home-name">{name}</h1>
          <p class="italic home-tagline">{opts.tagline}</p>
          <div class="home-hero-cols">
            <div class="home-hero-data">
              <DataTable
                rows={[
                  ["DESIGNATION_", opts.designation],
                  ["BASE_", opts.base],
                  ["ORGANIZER OF_", <a href={rel(opts.organizer.slug)}>{opts.organizer.label}</a>],
                ]}
              />
              <Sequencer genres={opts.genres} />
            </div>
            <figure class="home-portrait">
              <img src={avatar} alt={name} />
              {opts.portraitCredit && (
                <figcaption class="mono">PORTRAIT_{opts.portraitCredit}</figcaption>
              )}
            </figure>
          </div>
        </section>

        {/* 2. links */}
        <section class="portal-section" id="links">
          <SectionHead left="LINKS_" right={String(rows.length).padStart(2, "0")} />
          <LinkRows rows={rows} />
        </section>

        {/* 3. event */}
        <section class="portal-section home-event">
          <SectionHead left="TRIFOURLIUM_" right={`ORGANIZED BY ${name.toUpperCase()}`} />
          <div class="home-event-cols">
            <div class="home-event-flyer">
              {opts.event.flyer ? (
                <img src={joinSegments(pathToRoot(current), opts.event.flyer)} alt="" />
              ) : (
                <span class="placeholder mono">FLYER_</span>
              )}
            </div>
            <div class="home-event-body">
              <h2 class="display">{opts.event.name}</h2>
              <p class="italic">{opts.event.concept}</p>
              {edition && (
                <p class="home-event-date">
                  <span class="mono">{upcoming[0] ? "NEXT_" : "LATEST_"}</span>
                  {formatEventDate(edition.date)} ({weekday(edition.date)}) — {edition.title}
                  {edition.venue && ` @ ${edition.venue}`}
                </p>
              )}
              <a class="pill pill-line" href={rel(opts.event.slug)}>
                イベント詳細 <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* 4. latest posts */}
        {posts.length > 0 && (
          <section class="portal-section">
            <SectionHead left="BLOG_" right={<a href={rel("blog")}>VIEW ALL →</a>} />
            <div class="post-cards">
              {posts.map((p) => (
                <PostCard cfg={cfg} current={current} post={p} labels={opts.tagLabels} />
              ))}
            </div>
          </section>
        )}

        {/* 5. profile */}
        <section class="portal-section home-profile">
          <SectionHead left="ABOUT_" />
          <div class="home-profile-cols">
            <p class="lead">{opts.profile.lead}</p>
            <div>
              {bio && <p class="home-bio">{bio}</p>}
              <a class="text-link" href={rel(opts.profile.slug)}>
                プロフィールを詳しく →
              </a>
            </div>
          </div>
        </section>
      </div>
    )
  }

  PortalHome.css = style
  return PortalHome
}) satisfies QuartzComponentConstructor<Options>
