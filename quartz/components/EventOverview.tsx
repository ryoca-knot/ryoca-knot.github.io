import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { joinSegments, pathToRoot } from "../util/path"
import {
  EVENTS_SLUG,
  findPage,
  formatEventDate,
  readEvents,
  splitEvents,
  weekday,
} from "./siteData"
import { DataTable, SectionHead } from "./portalParts"
import style from "./styles/eventOverview.scss"

interface Options {
  // events.md titles containing this are editions of the event
  match: string
  concept: { lead: string; text: string }
  venue: string
  // "予約・詳細 ↗" (e.g. the VRChat group)
  booking?: { label: string; url: string }
  visual?: string
}

// Event page, above the Markdown body: key visual, NEXT_ / CONCEPT_ and the archive of
// past editions, all read from events.md
export default ((opts: Options) => {
  const EventOverview: QuartzComponent = ({
    fileData,
    allFiles,
    displayClass,
  }: QuartzComponentProps) => {
    const editions = readEvents(findPage(allFiles, EVENTS_SLUG)).filter((e) =>
      e.title.includes(opts.match),
    )
    const { upcoming, past } = splitEvents(editions)
    const next = upcoming[0]
    const volOf = (title: string) => title.replace(opts.match, "").trim() || "—"

    return (
      <div class={classNames(displayClass, "event-overview")} lang="ja">
        <div class="event-visual">
          {opts.visual ? (
            <img src={joinSegments(pathToRoot(fileData.slug!), opts.visual)} alt="" />
          ) : (
            <span class="placeholder mono">KEY VISUAL_</span>
          )}
        </div>

        <div class="event-cols">
          <section class="portal-section">
            <SectionHead left="NEXT_" right={next ? volOf(next.title).toUpperCase() : "TBA"} />
            {next ? (
              <>
                <p class="event-next-date display">
                  {formatEventDate(next.date)}
                  <small>{weekday(next.date)}</small>
                </p>
                <DataTable
                  rows={[
                    ["EDITION_", next.title],
                    ["VENUE_", next.venue ?? opts.venue],
                    ...(next.note ? ([["NOTE_", next.note]] as [string, string][]) : []),
                  ]}
                />
              </>
            ) : (
              <p class="event-next-none">次回の日程は決まりしだいお知らせします。</p>
            )}
            {opts.booking && (
              <a
                class="pill pill-key"
                href={next?.url ?? opts.booking.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {opts.booking.label} <span aria-hidden="true">↗</span>
              </a>
            )}
          </section>
          <section class="portal-section">
            <SectionHead left="CONCEPT_" />
            <p class="lead">{opts.concept.lead}</p>
            <p>{opts.concept.text}</p>
          </section>
        </div>

        {past.length > 0 && (
          <section class="portal-section">
            <SectionHead left="ARCHIVE_" right="PAST EDITIONS" />
            <table class="rule-table">
              <thead>
                <tr>
                  <th>VOL.</th>
                  <th>DATE</th>
                  <th>VENUE</th>
                </tr>
              </thead>
              <tbody>
                {past.map((e) => (
                  <tr>
                    <td class="strong">{volOf(e.title)}</td>
                    <td class="mono">{formatEventDate(e.date)}</td>
                    <td>{e.venue ?? opts.venue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        <SectionHead left="ABOUT_" right="DETAILS & LINKS" />
      </div>
    )
  }

  EventOverview.css = style
  return EventOverview
}) satisfies QuartzComponentConstructor<Options>
