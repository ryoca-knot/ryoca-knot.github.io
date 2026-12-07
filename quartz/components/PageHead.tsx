import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { FullSlug, resolveRelative } from "../util/path"
import readingTime from "reading-time"
import { getDate } from "./Date"
import { formatDot, isPost } from "./siteData"
import style from "./styles/pageHead.scss"

interface PageHeadDef {
  // slugs (or slug prefixes) this heading is used for
  match: string[]
  // small mono label, e.g. "PROFILE_"
  label: string
  // big Archivo Wide title; "@name" = the name in index.md, omitted = the page title
  title?: string
  // italic line under the title
  sub?: string
}

interface Options {
  pages: PageHeadDef[]
  // blog posts: "← BLOG_" goes back here
  blogSlug: string
  tagLabels?: Record<string, string>
}

// Page heading for every page but home: mono label, big wide title, italic subtitle.
// Blog posts get the article heading instead (back link, meta line, Japanese title).
export default ((opts: Options) => {
  const PageHead: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => {
    const slug = fileData.slug!
    const pageTitle = fileData.frontmatter?.title ?? ""
    const tagLabel = (t: string) => opts.tagLabels?.[t] ?? t.toUpperCase()

    if (isPost(fileData)) {
      const date = getDate(cfg, fileData)
      const minutes = fileData.text ? Math.max(1, Math.ceil(readingTime(fileData.text).minutes)) : 0
      return (
        <div class={classNames(displayClass, "page-head", "post-head")} lang="ja">
          <a class="post-back mono" href={resolveRelative(slug, opts.blogSlug as FullSlug)}>
            ← BLOG_
          </a>
          <p class="post-meta mono">
            {date && <time datetime={date.toISOString()}>{formatDot(date)}</time>}
            {minutes > 0 && <span>{minutes} MIN READ</span>}
            {(fileData.frontmatter?.tags ?? []).map((t) => (
              <a href={resolveRelative(slug, `tags/${t}` as FullSlug)}>#{tagLabel(t)}</a>
            ))}
          </p>
          <h1 class="post-title">{pageTitle}</h1>
        </div>
      )
    }

    const def = opts.pages.find((p) => p.match.some((m) => slug === m || slug.startsWith(m + "/")))
    const homeName = (allFiles.find((f) => f.slug === "index")?.frontmatter?.name ??
      cfg.pageTitle) as string
    const title = def?.title === "@name" ? homeName : (def?.title ?? pageTitle.toUpperCase())
    const label = def?.label ?? pageTitle.toUpperCase().replace(/\s+/g, "_") + "_"
    // tag pages: the tag after the label
    const tag = slug.startsWith("tags/") ? slug.slice("tags/".length) : undefined

    return (
      <div class={classNames(displayClass, "page-head")} lang="ja">
        <p class="page-head-label mono">
          {label}
          {tag && <span>TAG_{tagLabel(tag)}</span>}
        </p>
        <h1 class="display page-head-title">{title}</h1>
        {def?.sub && <p class="italic page-head-sub">{def.sub}</p>}
      </div>
    )
  }

  PageHead.css = style
  return PageHead
}) satisfies QuartzComponentConstructor<Options>
