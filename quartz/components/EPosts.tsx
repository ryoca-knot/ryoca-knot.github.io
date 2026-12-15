// Lists of blog posts in the E design (plan 6.2): the Blog page, tag pages, and "RECENT"
// under each post. A row is the date, the title with its tags, and a ▶.
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { FullSlug, resolveRelative } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { GlobalConfiguration } from "../cfg"
import { formatDate, getDate } from "./Date"
import { recentPosts } from "./portalParts"
import { ESec } from "./EPage"
import style from "./styles/ePosts.scss"

export function PostRows(props: {
  cfg: GlobalConfiguration
  current: FullSlug
  posts: QuartzPluginData[]
  compact?: boolean
  // a small label beside the date of the first row (e.g. "Latest" on the top page)
  firstLabel?: string
}) {
  const { cfg, current, posts } = props
  return (
    <ul class={classNames(undefined, "e-prows", props.compact ? "e-prows-compact" : "")}>
      {posts.map((p, i) => {
        const date = getDate(cfg, p)
        const tags = p.frontmatter?.tags ?? []
        const here = p.slug === current
        return (
          <li data-tags={tags.join(" ")}>
            <a
              class="e-prow"
              href={resolveRelative(current, p.slug!)}
              aria-current={here ? "page" : undefined}
            >
              <span class="e-c e-prow-date">
                {i === 0 && props.firstLabel && (
                  <span class="e-prow-label">{props.firstLabel}</span>
                )}
                {date && <time datetime={date.toISOString()}>{formatDate(date, "en-US")}</time>}
              </span>
              <span class="e-c e-prow-title">
                {p.frontmatter?.title}
                {!props.compact && tags.length > 0 && (
                  <span class="e-prow-tags">{tags.map((t) => `#${t}`).join(" ")}</span>
                )}
              </span>
              <span class="e-tri e-tri-go" aria-hidden="true" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}

// tag pages: the posts with this tag (Quartz's own list is hidden, ePosts.scss)
export const TagPosts = (() => {
  const TagPosts: QuartzComponent = ({ fileData, allFiles, cfg }: QuartzComponentProps) => {
    const slug = fileData.slug!
    const tag = slug.slice("tags/".length)
    const posts = recentPosts(cfg, allFiles).filter((p) =>
      (p.frontmatter?.tags ?? []).includes(tag),
    )
    return (
      <div class="e-tag-posts">
        <PostRows cfg={cfg} current={slug} posts={posts} />
      </div>
    )
  }
  TagPosts.css = style
  return TagPosts
}) satisfies QuartzComponentConstructor

// under a post: the newest posts
export default ((opts: { en: string; ja: string; limit: number }) => {
  const RecentPosts: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => (
    <section class={classNames(displayClass, "e-recent")}>
      <ESec en={opts.en} ja={opts.ja} />
      <PostRows
        cfg={cfg}
        current={fileData.slug!}
        posts={recentPosts(cfg, allFiles, opts.limit)}
        compact
      />
    </section>
  )
  RecentPosts.css = style
  return RecentPosts
}) satisfies QuartzComponentConstructor<{ en: string; ja: string; limit: number }>
