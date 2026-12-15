import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { FullSlug, resolveRelative } from "../util/path"
import { SectionHead } from "./portalParts"

interface Options {
  text: string
  // hash: a section of that page, e.g. "links" for the top page
  contact: { label: string; slug: string; hash?: string }
  gigs: { label: string; slug: string }
}

// CONTACT_ at the end of the profile page: one line, the key-color contact pill and an
// outlined link to the gigs page
export default ((opts: Options) => {
  const ContactBlock: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
    const rel = (slug: string) => resolveRelative(fileData.slug!, slug as FullSlug)
    return (
      <section class={classNames(displayClass, "portal-section", "contact-block")} lang="ja">
        <SectionHead left="CONTACT_" />
        <p>{opts.text}</p>
        <p class="pill-row">
          <a
            class="pill pill-key"
            href={`${rel(opts.contact.slug)}${opts.contact.hash ? `#${opts.contact.hash}` : ""}`}
          >
            {opts.contact.label}
          </a>
          <a class="pill pill-line" href={rel(opts.gigs.slug)}>
            {opts.gigs.label} <span aria-hidden="true">→</span>
          </a>
        </p>
      </section>
    )
  }
  return ContactBlock
}) satisfies QuartzComponentConstructor<Options>
