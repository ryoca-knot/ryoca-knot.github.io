import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// Site header (rendered outside the 3-column grid in renderPage.tsx). In the D design it has
// no bar of its own: it only holds the right rail, which is position: fixed.
const Header: QuartzComponent = ({ children }: QuartzComponentProps) => {
  return children.length > 0 ? <header class="site-header">{children}</header> : null
}

Header.css = `
header.site-header {
  display: contents;
}
`

export default (() => Header) satisfies QuartzComponentConstructor
