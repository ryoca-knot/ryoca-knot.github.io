import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { formatEventDate, readEvents, SiteEvent, splitEvents } from "./siteData"
import { SectionHead } from "./portalParts"
import style from "./styles/eventTimeline.scss"

function GigTable({ events }: { events: SiteEvent[] }) {
  return (
    <table class="rule-table gig-table">
      <thead>
        <tr>
          <th>DATE</th>
          <th>EVENT</th>
          <th>ROLE</th>
          <th>VENUE</th>
        </tr>
      </thead>
      <tbody>
        {events.map((e) => (
          <tr>
            <td class="mono">{formatEventDate(e.date)}</td>
            <td class="strong">
              {e.url ? (
                <a href={e.url} target="_blank" rel="noopener noreferrer">
                  {e.title}
                </a>
              ) : (
                e.title
              )}
              {e.note && <span class="gig-note">{e.note}</span>}
            </td>
            <td class="mono">{e.role ?? ""}</td>
            <td>{e.venue ?? "VRChat"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// Gigs page: the `events:` frontmatter of the current page as UPCOMING_ and one block per
// year (newest first), the year in the left column
export default (() => {
  const EventTimeline: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
    const { upcoming, past } = splitEvents(readEvents(fileData))

    const byYear = new Map<string, SiteEvent[]>()
    for (const e of past) {
      const year = e.date.slice(0, 4)
      byYear.set(year, [...(byYear.get(year) ?? []), e])
    }

    return (
      <div class={classNames(displayClass, "event-timeline")} lang="ja">
        <section class="portal-section">
          <SectionHead
            left="UPCOMING_"
            right={
              <>
                <i class="next-dot" aria-hidden="true" /> NEXT
              </>
            }
          />
          {upcoming.length > 0 ? (
            <GigTable events={upcoming} />
          ) : (
            <p class="gig-empty">いまのところ予定はありません。</p>
          )}
        </section>

        <section class="portal-section">
          <SectionHead left="ARCHIVE_" right={`BY YEAR — ${past.length} GIGS`} />
          {[...byYear.entries()].map(([year, items]) => (
            <div class="gig-year" id={`year-${year}`}>
              <p class="display gig-year-label">
                {year}
                <small class="mono">{items.length} GIGS</small>
              </p>
              <GigTable events={items} />
            </div>
          ))}
        </section>
      </div>
    )
  }

  EventTimeline.css = style
  return EventTimeline
}) satisfies QuartzComponentConstructor
