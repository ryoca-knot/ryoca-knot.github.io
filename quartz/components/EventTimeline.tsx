import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { formatEventDate, readEvents, SiteEvent, splitEvents } from "./siteData"
import { ESec } from "./EPage"
import style from "./styles/eventTimeline.scss"

interface Options {
  // "出演 59 回 / 今後の予定 0 件"
  counts: { past: [string, string]; upcoming: [string, string] }
  upcoming: { en: string; ja: string; empty: string }
  past: { en: string; ja: string }
  // the role shown as a label in the page's color
  highlightRole: string
  // venue when an entry has none
  defaultVenue: string
}

function Gigs({ events, opts }: { events: SiteEvent[]; opts: Options }) {
  return (
    <ul class="e-gigs">
      {events.map((e) => (
        <li class="e-g3 e-bb e-gig">
          <span class="e-c e-br e-gig-date">{formatEventDate(e.date)}</span>
          <span class="e-c e-br e-gig-title">
            {e.url ? (
              <a href={e.url} target="_blank" rel="noopener noreferrer">
                {e.title}
              </a>
            ) : (
              e.title
            )}
            {e.note && <span class="e-gig-note">{e.note}</span>}
          </span>
          <span class="e-c e-gig-where">
            <span class="e-gig-venue">@ {e.venue ?? opts.defaultVenue}</span>
            {e.role &&
              (e.role === opts.highlightRole ? (
                <span class="e-chip">{e.role}</span>
              ) : (
                <span class="e-gig-role">{e.role}</span>
              ))}
          </span>
        </li>
      ))}
    </ul>
  )
}

// Gigs page (E plan 6.2): the `events:` frontmatter of the page as the counts, the years,
// UPCOMING and PAST (one block per year, newest first)
export default ((opts: Options) => {
  const EventTimeline: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
    const { upcoming, past } = splitEvents(readEvents(fileData))

    const byYear = new Map<string, SiteEvent[]>()
    for (const e of past) {
      const year = e.date.slice(0, 4)
      byYear.set(year, [...(byYear.get(year) ?? []), e])
    }

    return (
      <div class={classNames(displayClass, "e-events")}>
        <div class="e-events-bar">
          <span>
            {opts.counts.past[0]} <b class="e-big-n">{past.length}</b> {opts.counts.past[1]} /{" "}
            {opts.counts.upcoming[0]} <b class="e-big-n">{upcoming.length}</b>{" "}
            {opts.counts.upcoming[1]}
          </span>
          <span class="e-events-years">
            {[...byYear.entries()].map(([year, items]) => (
              <a class="e-pill" href={`#y${year}`}>
                {year}
                <span class="e-pill-n">{items.length}</span>
              </a>
            ))}
          </span>
        </div>

        <section>
          <ESec en={opts.upcoming.en} ja={opts.upcoming.ja} />
          {upcoming.length > 0 ? (
            <Gigs events={upcoming} opts={opts} />
          ) : (
            <p class="e-gigs-empty">{opts.upcoming.empty}</p>
          )}
        </section>

        <section>
          <ESec en={opts.past.en} ja={opts.past.ja} />
          {[...byYear.entries()].map(([year, items]) => (
            <>
              <div class="e-year" id={`y${year}`}>
                <span class="e-year-n">{year}</span>
                <span class="e-sub">{items.length}件</span>
              </div>
              <Gigs events={items} opts={opts} />
            </>
          ))}
        </section>
      </div>
    )
  }

  EventTimeline.css = style
  return EventTimeline
}) satisfies QuartzComponentConstructor<Options>
