// Reads the Markdown body of a page (its htmlAst) and lays it out in the D design's
// three-column grid, for the folded parts of the top page. Nothing is rewritten: paragraphs,
// lists and links are shown as written, only grouped by their shape:
//   "名前：RyoCa"                         -> a label / value row
//   "趣味：" + a list                      -> a label / list row
//   "アバター: A / B / C / ..."            -> a label and a grid of cells
//   "ステータス" + "🔵：イベント" lines    -> a label and rows with colored dots
//   a list of "name：(role) [X](...)"     -> member rows (name / role / links)
//   anything else                         -> text two columns wide (cards in the third)
import { Element, ElementContent, Root, RootContent } from "hast"
import { toString } from "hast-util-to-string"
import { ComponentChildren } from "preact"
import { htmlToJsx } from "../util/jsx"
import { FilePath } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"

const isEl = (n: RootContent | ElementContent | undefined, tag?: string): n is Element =>
  !!n && n.type === "element" && (tag === undefined || n.tagName === tag)

const isHeading = (n: RootContent) => isEl(n) && /^h[1-6]$/.test(n.tagName)
const isCard = (n: RootContent) =>
  isEl(n, "div") && String(n.properties?.className ?? "").includes("auto-card-link-container")

export interface PageSection {
  title: string
  level: number
  body: Element[]
}

// top-level elements of a page: the part before the first heading, then one section per heading
export function splitPage(data: QuartzPluginData | undefined): {
  intro: Element[]
  sections: PageSection[]
} {
  const root = data?.htmlAst as Root | undefined
  const intro: Element[] = []
  const sections: PageSection[] = []
  for (const node of root?.children ?? []) {
    if (!isEl(node) || node.tagName === "hr") continue
    if (isHeading(node)) {
      sections.push({ title: toString(node).trim(), level: Number(node.tagName[1]), body: [] })
    } else {
      ;(sections.at(-1)?.body ?? intro).push(node)
    }
  }
  return { intro, sections }
}

export function render(fp: FilePath, nodes: ElementContent[]): ComponentChildren {
  return htmlToJsx(fp, { type: "root", children: nodes } as Root) as ComponentChildren
}

// ---- lines and "label：value" ---------------------------------------------------

type Line = ElementContent[]

// a paragraph split at its <br>s, without the blank text around them
function lines(p: Element): Line[] {
  const out: Line[] = [[]]
  for (const child of p.children) {
    if (isEl(child, "br")) out.push([])
    else out.at(-1)!.push(child)
  }
  return out
    .map((line) => trimLine(line))
    .filter((line) => line.length > 0 && toString({ type: "root", children: line }).trim())
}

function trimLine(line: Line): Line {
  const copy = [...line]
  while (copy[0]?.type === "text" && !copy[0].value.trim()) copy.shift()
  while (copy.at(-1)?.type === "text" && !(copy.at(-1) as { value: string }).value.trim())
    copy.pop()
  return copy
}

interface KV {
  key: string
  value: Line
  text: string // the value as plain text
}

const KV_RE = /^\s*([^：:\s][^：:]{0,15}?)\s*[：:]\s*/

// "label：value" when the line starts with plain text holding the colon
function kv(line: Line): KV | undefined {
  const first = line[0]
  if (first?.type !== "text") return undefined
  const m = first.value.match(KV_RE)
  if (!m) return undefined
  const rest = first.value.slice(m[0].length)
  const value: Line = [...(rest ? [{ ...first, value: rest }] : []), ...line.slice(1)]
  return { key: m[1], value, text: toString({ type: "root", children: value }).trim() }
}

// ---- blocks -----------------------------------------------------------------------

export type Block =
  | { kind: "prose"; nodes: Element[]; cards: Element[] }
  | { kind: "rows"; label?: string; rows: { key: ComponentChildren; value: ComponentChildren }[] }
  | { kind: "cells"; label: string; cells: string[] }
  | { kind: "members"; members: { name: string; role: string; links: Element[] }[] }

const STATUS: Record<string, string> = {
  "🔵": "blue",
  "🟢": "green",
  "🟠": "orange",
  "🔴": "red",
}

// "name：(role) [X](…), [Link](…)" for every item of a list
function members(list: Element) {
  const items = list.children.filter((c): c is Element => isEl(c, "li"))
  if (items.length === 0) return undefined
  const out = []
  for (const li of items) {
    const parsed = kv(trimLine(li.children))
    if (!parsed) return undefined
    const links = parsed.value.filter((c): c is Element => isEl(c, "a"))
    const role = toString({
      type: "root",
      children: parsed.value.filter((c) => !isEl(c, "a")),
    })
      .replace(/[,、\s]+$/, "")
      .trim()
      .replace(/^\((.*)\)$/, "$1")
    out.push({ name: parsed.key, role, links })
  }
  return out
}

export function toBlocks(fp: FilePath, body: Element[], lead?: string): Block[] {
  const blocks: Block[] = []
  const prose = () => {
    const last = blocks.at(-1)
    if (last?.kind === "prose") return last
    const block: Block = { kind: "prose", nodes: [], cards: [] }
    blocks.push(block)
    return block
  }
  const rows = (label?: string) => {
    const last = blocks.at(-1)
    if (last?.kind === "rows" && !label) return last
    const block: Block = { kind: "rows", label, rows: [] }
    blocks.push(block)
    return block
  }

  if (lead) {
    prose().nodes.push({
      type: "element",
      tagName: "p",
      properties: { className: ["d-prose-lead", "e-prose-lead"] },
      children: [{ type: "text", value: lead }],
    })
  }

  for (let i = 0; i < body.length; i++) {
    const node = body[i]
    if (isCard(node)) {
      prose().cards.push(node)
      continue
    }
    if (isEl(node, "ul") || isEl(node, "ol")) {
      const m = members(node)
      if (m) blocks.push({ kind: "members", members: m })
      else prose().nodes.push(node)
      continue
    }
    if (!isEl(node, "p")) {
      prose().nodes.push(node)
      continue
    }

    const ls = lines(node)
    const pairs = ls.map(kv)
    const next = body[i + 1]

    // "趣味：" followed by a list
    if (ls.length === 1 && pairs[0] && !pairs[0].text && (isEl(next, "ul") || isEl(next, "ol"))) {
      rows().rows.push({ key: pairs[0].key, value: render(fp, [next]) })
      i++
      continue
    }

    // "アバター: A / B / C / ..."
    if (ls.length === 1 && pairs[0] && pairs[0].text.split(/\s*\/\s*/).length >= 4) {
      blocks.push({
        kind: "cells",
        label: pairs[0].key,
        cells: pairs[0].text.split(/\s*\/\s*/).filter(Boolean),
      })
      continue
    }

    // "ステータス" + "🔵：イベント" ... (a label line, then label：value lines)
    const labelled = ls.length > 1 && !pairs[0] && pairs.slice(1).every(Boolean)
    if (labelled || (pairs.length > 0 && pairs.every((p) => p && p.text))) {
      const block = rows(labelled ? toString({ type: "root", children: ls[0] }).trim() : undefined)
      for (const p of labelled ? pairs.slice(1) : pairs) {
        const { key, value } = p!
        const dot = STATUS[key]
        block.rows.push({
          key: dot ? (
            <span
              class={`d-status d-status-${dot} e-status e-status-${dot}`}
              role="img"
              aria-label={key}
            />
          ) : (
            key
          ),
          value: render(fp, value),
        })
      }
      continue
    }

    prose().nodes.push(node)
  }
  return blocks
}

// ---- rendering ----------------------------------------------------------------------

export function SubHead({ children, first }: { children: ComponentChildren; first?: boolean }) {
  return <h3 class={first ? "d-subhead first" : "d-subhead"}>{children}</h3>
}

export function Blocks({ fp, blocks }: { fp: FilePath; blocks: Block[] }) {
  return (
    <>
      {blocks.map((b) => {
        switch (b.kind) {
          case "prose":
            return (
              <div class="d-row">
                <div class="d-c d-span2 d-prose">{render(fp, b.nodes)}</div>
                {b.cards.length > 0 && <div class="d-c d-cards-col">{render(fp, b.cards)}</div>}
              </div>
            )
          case "rows":
            return (
              <>
                {b.label && <p class="d-label">{b.label}</p>}
                <dl class="d-kv">
                  {b.rows.map((r) => (
                    <div class="d-row">
                      <dt class="d-c d-kv-k">{r.key}</dt>
                      <dd class="d-c d-kv-v">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )
          case "cells":
            return (
              <>
                <p class="d-label">{b.label}</p>
                <ul class="d-tiles d-tiles-cells">
                  {b.cells.map((c) => (
                    <li class="d-c">{c}</li>
                  ))}
                </ul>
              </>
            )
          case "members":
            return (
              <ul class="d-members">
                {b.members.map((m) => (
                  <li class="d-row">
                    <span class="d-c d-member-name">{m.name}</span>
                    <span class="d-c d-member-role">{m.role}</span>
                    <span class="d-c d-member-links">{render(fp, m.links)}</span>
                  </li>
                ))}
              </ul>
            )
        }
      })}
    </>
  )
}

// A page body in the folded part: the intro, then a subhead per section ("プロフィール_").
// A section with no body of its own (e.g. "イベント概要" right before "Trifourliumって…")
// becomes the subhead, and the next heading turns into the bold first line of its text.
export function PageBody({
  data,
  intro = true,
  omit = [],
}: {
  data: QuartzPluginData
  intro?: boolean
  omit?: string[]
}) {
  const fp = data.filePath!
  const page = splitPage(data)
  const out: ComponentChildren[] = []
  if (intro && page.intro.length > 0) {
    out.push(<Blocks fp={fp} blocks={[{ kind: "prose", nodes: page.intro, cards: [] }]} />)
  }
  let lead: string | undefined
  for (const s of page.sections) {
    if (omit.includes(s.title)) continue
    if (s.body.length === 0) {
      out.push(<SubHead>{s.title}_</SubHead>)
      lead = s.title
      continue
    }
    if (lead !== undefined) {
      // the empty section's subhead is already out: this heading leads the text
      out.push(<Blocks fp={fp} blocks={toBlocks(fp, s.body, s.title)} />)
      lead = undefined
      continue
    }
    out.push(<SubHead>{s.title}_</SubHead>)
    out.push(<Blocks fp={fp} blocks={toBlocks(fp, s.body)} />)
  }
  return <>{out}</>
}

// link cards of one section ("各種リンク"): a label paragraph, then the card it names
export interface LinkCard {
  label?: string
  url: string
  title: string
  description?: string
  host?: string
}

export function readLinkCards(data: QuartzPluginData | undefined, section: string): LinkCard[] {
  const s = splitPage(data).sections.find((x) => x.title === section)
  const out: LinkCard[] = []
  let label: string | undefined
  for (const node of s?.body ?? []) {
    if (isEl(node, "p")) {
      label = toString(node).trim()
      continue
    }
    const card = cardInfo(node)
    if (!card) continue
    out.push({ label, ...card })
    label = undefined
  }
  return out
}

// url / title / description / host of one link card (a ```cardlink block), if it is one
export function cardInfo(node: Element): Omit<LinkCard, "label"> | undefined {
  if (!isCard(node)) return undefined
  const a = find(node, (e) => e.tagName === "a")
  const part = (cls: string) => {
    const el = find(node, (e) => String(e.properties?.className ?? "").includes(cls))
    return el ? toString(el).trim() : undefined
  }
  if (!a?.properties?.href) return undefined
  return {
    url: String(a.properties.href),
    title: part("auto-card-link-title") ?? String(a.properties.href),
    description: part("auto-card-link-description"),
    host: part("auto-card-link-host"),
  }
}

function find(node: Element, test: (e: Element) => boolean): Element | undefined {
  for (const child of node.children) {
    if (!isEl(child)) continue
    if (test(child)) return child
    const hit = find(child, test)
    if (hit) return hit
  }
  return undefined
}

// the first paragraphs before the first heading
export function introParagraphs(data: QuartzPluginData | undefined, count: number): Element[] {
  return splitPage(data)
    .intro.filter((n) => isEl(n, "p"))
    .slice(0, count)
}
