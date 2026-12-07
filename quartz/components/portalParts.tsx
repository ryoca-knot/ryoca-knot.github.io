// Small building blocks shared by the portal pages (styles in quartz/styles/custom.scss)
import { ComponentChildren } from "preact"
import { QuartzPluginData } from "../plugins/vfile"
import { GlobalConfiguration } from "../cfg"
import { FullSlug, resolveRelative } from "../util/path"
import { getDate } from "./Date"
import { byDateAndAlphabetical } from "./PageList"
import { formatDot, isPost } from "./siteData"

// Section heading: small mono labels left and right over a 1px ink rule
// e.g. <SectionHead left="LINKS_" right="06" />
export function SectionHead(props: { left: string; right?: ComponentChildren; id?: string }) {
  return (
    <div class="section-head" id={props.id}>
      <span>{props.left}</span>
      {props.right !== undefined && <span>{props.right}</span>}
    </div>
  )
}

// Thin-ruled table of label / value rows (DESIGNATION_ DJ, BASE_ ...)
export function DataTable(props: { rows: [string, ComponentChildren][] }) {
  return (
    <dl class="data-table">
      {props.rows.map(([label, value]) => (
        <div>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

// Blog posts, newest first
export function recentPosts(
  cfg: GlobalConfiguration,
  allFiles: QuartzPluginData[],
  limit?: number,
): QuartzPluginData[] {
  const posts = allFiles.filter(isPost).sort(byDateAndAlphabetical(cfg))
  return limit ? posts.slice(0, limit) : posts
}

// One blog card: thumbnail placeholder, title, first lines, date and tags
export function PostCard(props: {
  cfg: GlobalConfiguration
  current: FullSlug
  post: QuartzPluginData
  labels?: Record<string, string>
}) {
  const { cfg, current, post } = props
  const date = getDate(cfg, post)
  const tags = post.frontmatter?.tags ?? []
  const label = (t: string) => props.labels?.[t] ?? t.toUpperCase()
  return (
    <a class="post-card" href={resolveRelative(current, post.slug!)}>
      <span class="post-card-thumb" aria-hidden="true">
        <span>{tags[0] ? label(tags[0]) : "POST"}</span>
      </span>
      <span class="post-card-title">{post.frontmatter?.title}</span>
      {post.description && <span class="post-card-desc">{post.description}</span>}
      <span class="post-card-meta">
        {date && <time datetime={date.toISOString()}>{formatDot(date)}</time>}
        {tags.map((t) => (
          <span>#{label(t)}</span>
        ))}
      </span>
    </a>
  )
}
