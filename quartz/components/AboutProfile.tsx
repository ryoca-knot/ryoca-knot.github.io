import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { FullSlug, joinSegments, pathToRoot, resolveRelative } from "../util/path"
import { EVENTS_SLUG, findPage, readEvents } from "./siteData"
import { DataTable, SectionHead } from "./portalParts"
import style from "./styles/aboutProfile.scss"

interface Options {
  lead: string
  designation: string
  base: string
  genre: string
  organizer: { label: string; slug: string }
}

// Profile page, above the Markdown body: photo, lead and bio, then the DATA_ table.
// Photo / name / bio come from the home page's frontmatter (index.md) so both pages
// stay in sync; ACTIVE SINCE is the year of the first entry in events.md
export default ((opts: Options) => {
  const AboutProfile: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => {
    const current = fileData.slug!
    const home = allFiles.find((f) => f.slug === "index")
    const fm = (home?.frontmatter ?? {}) as Record<string, unknown>
    const name = (fm.name as string | undefined) ?? cfg.pageTitle
    const reading = fm.reading as string | undefined
    const bio = (fm.bio as string | undefined)?.trim()
    const avatar = joinSegments(
      pathToRoot(current),
      (fm.avatar as string | undefined) ?? "static/icon.png",
    )
    const years = readEvents(findPage(allFiles, EVENTS_SLUG))
      .map((e) => e.date.slice(0, 4))
      .sort()

    return (
      <div class={classNames(displayClass, "about-profile")} lang="ja">
        <div class="about-cols">
          <figure class="about-photo">
            <img src={avatar} alt={name} />
          </figure>
          <div class="about-text">
            <p class="lead">{opts.lead}</p>
            {bio && <p class="about-bio">{bio}</p>}
          </div>
        </div>
        <section class="portal-section">
          <SectionHead left="DATA_" />
          <DataTable
            rows={[
              ["NAME_", reading ? `${name}（${reading}）` : name],
              ["DESIGNATION_", opts.designation],
              ["BASE_", opts.base],
              ["GENRE_", opts.genre],
              ...(years.length > 0 ? ([["ACTIVE SINCE_", years[0]]] as [string, string][]) : []),
              [
                "ORGANIZER OF_",
                <a href={resolveRelative(current, opts.organizer.slug as FullSlug)}>
                  {opts.organizer.label}
                </a>,
              ],
            ]}
          />
        </section>
        <SectionHead left="NOTES_" right="MORE ABOUT ME" />
      </div>
    )
  }

  AboutProfile.css = style
  return AboutProfile
}) satisfies QuartzComponentConstructor<Options>
