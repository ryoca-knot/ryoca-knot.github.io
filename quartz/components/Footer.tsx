import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/footer.scss"

interface Options {
  // e.g. "RyoCa"; falls back to the page title
  name?: string
  // right-hand note, e.g. "Built with Quartz"
  note?: string
}

// One mono line under a full-width rule: "© RyoCa" on the left, a note on the right
export default ((opts?: Options) => {
  const Footer: QuartzComponent = ({ displayClass, cfg }: QuartzComponentProps) => {
    const name = opts?.name ?? cfg.pageTitle
    return (
      <footer class={`${displayClass ?? ""}`}>
        <span>© {name}</span>
        {opts?.note && <span>{opts.note}</span>}
      </footer>
    )
  }

  Footer.css = style
  return Footer
}) satisfies QuartzComponentConstructor
