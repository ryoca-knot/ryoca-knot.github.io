import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { readLinks, SiteLink } from "./siteData"
import { SectionHead } from "./portalParts"
import { ComponentChildren } from "preact"

export interface LinkRow {
  label: string
  href?: string
  // right edge: a note, a pill, or "↗" for external links
  right?: ComponentChildren
  external?: boolean
  // first row of the home list: bigger
  big?: boolean
}

// links.md entries as rows: entries without a url (Discord ID, mail) show their note
export function linkRowsFrom(links: SiteLink[]): LinkRow[] {
  return links.map((l) => ({
    label: l.label,
    href: l.url,
    external: !!l.url,
    right: l.url ? (
      <>
        {l.note && <span class="link-row-note">{l.note}</span>}
        <span class="link-row-arrow" aria-hidden="true">
          ↗
        </span>
      </>
    ) : (
      <span class="link-row-note">{l.note}</span>
    ),
  }))
}

// Thin-ruled list: number (mono) / name (bold) / note at the right
export function LinkRows({ rows }: { rows: LinkRow[] }) {
  return (
    <ol class="link-rows">
      {rows.map((r, i) => {
        const inner = (
          <>
            <span class="link-row-no">{String(i + 1).padStart(2, "0")}</span>
            <span class="link-row-label">{r.label}</span>
            <span class="link-row-right">{r.right}</span>
          </>
        )
        return (
          <li class={r.big ? "big" : ""}>
            {r.href ? (
              <a
                class="link-row"
                href={r.href}
                {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {inner}
              </a>
            ) : (
              <div class="link-row">{inner}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// Links page: the `links:` frontmatter of the current page as rows
export default (() => {
  const LinkList: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
    const rows = linkRowsFrom(readLinks(fileData))
    if (rows.length === 0) return null
    return (
      <section class={classNames(displayClass, "portal-section")}>
        <SectionHead left="LINKS_" right={String(rows.length).padStart(2, "0")} />
        <LinkRows rows={rows} />
      </section>
    )
  }
  return LinkList
}) satisfies QuartzComponentConstructor
