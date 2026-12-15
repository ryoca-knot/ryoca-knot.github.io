import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { FullSlug, pathToRoot, resolveRelative } from "../util/path"
import readingTime from "reading-time"
import { formatDate, getDate } from "./Date"
import { isPost } from "./siteData"
import style from "./styles/pageHead.scss"

interface PageHeadDef {
  // slugs (or slug prefixes) this heading is used for
  match: string[]
  // the big page name (shown in capitals); omitted = the page title
  title?: string
  // the Japanese name of the page, at the left of the line under the title
  label: string
}

interface Options {
  pages: PageHeadDef[]
  // blog posts: "← Blog" goes back here
  blogSlug: string
  blogBack: string
  tagLabels?: Record<string, string>
}

// Head of every page but the top (E plan 6.1): a small "RyoCa" back to the top, the big page
// name in the page's color, and a line with the page's Japanese name and its date.
// Blog posts get the Japanese title instead, with "← Blog" and their tags.
export default ((opts: Options) => {
  const PageHead: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => {
    const slug = fileData.slug!
    const pageTitle = fileData.frontmatter?.title ?? ""
    const tagLabel = (t: string) => opts.tagLabels?.[t] ?? t
    const homeName = (allFiles.find((f) => f.slug === "index")?.frontmatter?.name ??
      cfg.pageTitle) as string
    const date = getDate(cfg, fileData)
    const minutes = fileData.text ? Math.max(1, Math.ceil(readingTime(fileData.text).minutes)) : 0
    const dateLine = [date && formatDate(date, "en-US"), minutes > 0 && `${minutes} min read`]
      .filter(Boolean)
      .join(" · ")

    const home = (
      <a class="e-home-link" href={pathToRoot(slug)} aria-label={`${homeName} トップへ`}>
        {homeName}
      </a>
    )

    if (isPost(fileData)) {
      const tags = fileData.frontmatter?.tags ?? []
      return (
        <div class={classNames(displayClass, "e-head", "e-head-post")}>
          {home}
          <p class="e-head-back">
            <a class="e-pill" href={resolveRelative(slug, opts.blogSlug as FullSlug)}>
              {opts.blogBack}
            </a>
          </p>
          <h1 class="e-ptitle e-ptitle-ja">{pageTitle}</h1>
          <div class="e-head-meta">
            <span class="e-head-tags">
              {tags.map((t) => (
                <a href={resolveRelative(slug, `tags/${t}` as FullSlug)}>#{tagLabel(t)}</a>
              ))}
            </span>
            {dateLine && <span class="e-head-date">{dateLine}</span>}
          </div>
        </div>
      )
    }

    const def = opts.pages.find((p) => p.match.some((m) => slug === m || slug.startsWith(m + "/")))
    // tag pages: the tag under the name, the count of its posts on the right
    const tag = slug.startsWith("tags/") ? slug.slice("tags/".length) : undefined
    const posts = allFiles.filter(isPost)
    const right =
      slug === opts.blogSlug
        ? `${posts.length} 件の記事`
        : tag
          ? `${posts.filter((p) => (p.frontmatter?.tags ?? []).includes(tag)).length} 件の記事`
          : dateLine
    const title = def?.title ?? pageTitle
    const label = tag ? `#${tagLabel(tag)}` : (def?.label ?? pageTitle)

    return (
      <div class={classNames(displayClass, "e-head")}>
        {home}
        <h1 class="e-ptitle">{title}</h1>
        <div class="e-head-meta">
          <span>{label}</span>
          {right && <span class="e-head-date">{right}</span>}
        </div>
      </div>
    )
  }

  PageHead.css = style
  return PageHead
}) satisfies QuartzComponentConstructor<Options>
