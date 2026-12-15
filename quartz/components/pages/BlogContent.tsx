import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import style from "../styles/ePosts.scss"
import { Element, Root } from "hast"
import { htmlToJsx } from "../../util/jsx"
import { recentPosts } from "../portalParts"
import { blogLegend, Filters } from "../EHome"
import { PostRows } from "../EPosts"
// @ts-ignore
import filterScript from "../scripts/eFilters.inline"

// Blog top (/blog, E plan 6.2): the text of blog.md (its list becomes the line
// "日記: Diary. ／ 音楽: NowListening"), the category buttons, then every post as a row,
// newest first. A post is a page with at least one tag.
export default ((opts?: { labels?: Record<string, string> }) => {
  const BlogContent: QuartzComponent = (props: QuartzComponentProps) => {
    const { tree, fileData, cfg, allFiles } = props
    const posts = recentPosts(cfg, allFiles)
    const text = (tree as Root).children.filter(
      (n): n is Element => n.type === "element" && n.tagName !== "ul",
    )
    const legend = blogLegend(fileData)
    return (
      <div class="popover-hint e-blog-page" data-filter-scope>
        <div class="e-blog-page-bar">
          {text.length > 0 && fileData.filePath && (
            <div class="e-blog-page-text">
              {htmlToJsx(fileData.filePath, { type: "root", children: text } as Root)}
            </div>
          )}
          {legend && <span class="e-blog-page-legend">{legend}</span>}
          <Filters posts={posts} labels={opts?.labels} />
        </div>
        <PostRows cfg={cfg} current={fileData.slug!} posts={posts} />
      </div>
    )
  }

  BlogContent.css = style
  BlogContent.afterDOMLoaded = filterScript
  return BlogContent
}) satisfies QuartzComponentConstructor
