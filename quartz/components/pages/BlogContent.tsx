import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import style from "../styles/listPage.scss"
import { htmlToJsx } from "../../util/jsx"
import { Root } from "hast"
import { PostCard, recentPosts } from "../portalParts"

// Blog top (/blog): the body of blog.md (if any), then every post in every category as
// three columns of cards, newest first. A post is a page with at least one tag.
export default (() => {
  const BlogContent: QuartzComponent = (props: QuartzComponentProps) => {
    const { tree, fileData, cfg, allFiles } = props
    const posts = recentPosts(cfg, allFiles)
    const hasIntro = (tree as Root).children.length > 0 && fileData.filePath
    return (
      <div class="popover-hint">
        {hasIntro && <article class="blog-intro">{htmlToJsx(fileData.filePath!, tree)}</article>}
        <div class="post-cards">
          {posts.map((p) => (
            <PostCard cfg={cfg} current={fileData.slug!} post={p} />
          ))}
        </div>
        <p class="pager mono">
          <span>PAGE_01 / 01</span>
          <span>{posts.length} POSTS</span>
        </p>
      </div>
    )
  }

  BlogContent.css = style
  return BlogContent
}) satisfies QuartzComponentConstructor
