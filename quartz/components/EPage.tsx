// Subpages in the E design (plan 6): the About and Trifourlium pages are laid out from their
// Markdown body. Nothing is rewritten: paragraphs, lists and links are shown as written,
// grouped by their shape (see homeContent.tsx), under a heading per section.
import { ComponentChildren } from "preact"
import { Element } from "hast"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { joinSegments, pathToRoot } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { Block, cardInfo, render, splitPage, toBlocks } from "./homeContent"
import { iconFor, TrifCards } from "./EHome"
import { Icon } from "./icons"
import style from "./styles/ePage.scss"

// section heading: the top page's rows, smaller. English (a design word) / Japanese (the
// heading of the page as written)
export function ESec(props: { en: string; ja: string; id?: string }) {
  return (
    <h2 class="e-sec" id={props.id}>
      <span class="e-sec-en">{props.en}</span>
      <span class="e-sec-ja">{props.ja}</span>
    </h2>
  )
}

interface Options {
  // English words for the headings of the page, by the heading as written
  en: Record<string, string>
  // the section whose body is link cards ("各種リンク"), shown three to a row
  linksSection?: string
  // About: the photo / name / roles row from index.md above the introduction
  profile?: { roles: string }
}

function SmallCard({ node }: { node: Element }) {
  const c = cardInfo(node)
  if (!c) return null
  return (
    <a class="e-card" href={c.url} target="_blank" rel="noopener noreferrer">
      <span class="e-icon">
        <Icon name={iconFor(c.host)} size={20} />
      </span>
      <span class="e-card-text">
        <span class="e-card-name">{c.title}</span>
        {c.description && <span class="e-card-desc">{c.description}</span>}
        {c.host && <span class="e-card-host">{c.host}</span>}
      </span>
    </a>
  )
}

function EBlocks({ fp, blocks }: { fp: QuartzPluginData["filePath"]; blocks: Block[] }) {
  const f = fp!
  return (
    <>
      {blocks.map((b) => {
        switch (b.kind) {
          case "prose":
            return (
              <div class="e-g3 e-bb">
                <div class={`e-c e-span2 e-prose ${b.cards.length > 0 ? "e-br" : ""}`}>
                  {render(f, b.nodes)}
                </div>
                {b.cards.length > 0 && (
                  <div class="e-c e-cards-col">
                    {b.cards.map((c) => (
                      <SmallCard node={c} />
                    ))}
                  </div>
                )}
              </div>
            )
          case "rows":
            return (
              <>
                {b.label && <p class="e-lbl">{b.label}</p>}
                <dl class={`e-kv ${b.label ? "e-bt" : ""}`}>
                  {b.rows.map((r) => (
                    <div>
                      <dt>{r.key}</dt>
                      <dd>{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )
          case "cells":
            return (
              <>
                <p class="e-lbl">{b.label}</p>
                <ul class="e-g3 e-bt e-cells">
                  {b.cells.map((c, i) => (
                    <li class={`e-c e-bb ${i % 3 < 2 ? "e-br" : ""}`}>{c}</li>
                  ))}
                </ul>
              </>
            )
          case "members":
            return (
              <ul class="e-members">
                {b.members.map((m) => (
                  <li class="e-g3 e-bb e-member">
                    <span class="e-c e-br e-member-name">{m.name}</span>
                    <span class="e-c e-br e-member-role">{m.role}</span>
                    <span class="e-c e-member-links">
                      {m.links.map((l, i) => (
                        <>
                          {i > 0 && ", "}
                          {render(f, [l])}
                        </>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            )
        }
      })}
    </>
  )
}

export default ((opts: Options) => {
  const EPage: QuartzComponent = ({
    fileData,
    allFiles,
    cfg,
    displayClass,
  }: QuartzComponentProps) => {
    const fp = fileData.filePath!
    const page = splitPage(fileData)
    const en = (ja: string) => opts.en[ja] ?? ja
    const out: ComponentChildren[] = []

    // About: photo, name and reading and bio, roles (index.md frontmatter)
    if (opts.profile) {
      const home = allFiles.find((f) => f.slug === "index")
      const fm = (home?.frontmatter ?? {}) as Record<string, unknown>
      const name = (fm.name as string | undefined) ?? cfg.pageTitle
      const bio = String(fm.bio ?? "")
        .trim()
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
      const badges = Array.isArray(fm.badges) ? (fm.badges as string[]) : []
      const avatar = fm.avatar
        ? joinSegments(pathToRoot(fileData.slug!), fm.avatar as string)
        : undefined
      out.push(
        <div class="e-g3 e-bb e-profile">
          <div class="e-c e-br e-profile-photo">
            {avatar ? (
              <img src={avatar} alt={`${name}のプロフィール画像`} />
            ) : (
              <div class="e-ph" aria-hidden="true" />
            )}
          </div>
          <div class="e-c e-br e-profile-text">
            <span class="e-name">{name}</span>
            {typeof fm.reading === "string" && <span class="e-sub">{fm.reading}</span>}
            {bio.length > 0 && (
              <p>
                {bio.map((line, i) => (
                  <>
                    {i > 0 && <br />}
                    {line}
                  </>
                ))}
              </p>
            )}
          </div>
          {badges.length > 0 && (
            <div class="e-c e-profile-roles">
              <p class="e-mono e-sub">{opts.profile.roles}</p>
              <ul>
                {badges.map((b) => (
                  <li>{b}</li>
                ))}
              </ul>
            </div>
          )}
        </div>,
      )
    }

    // introduction: up to 760px
    if (page.intro.length > 0) out.push(<div class="e-lead">{render(fp, page.intro)}</div>)

    // one heading per section. A section with no body (e.g. "イベント概要" right before
    // "Trifourliumってどんなイベント？") gives the heading; the next heading leads its text
    let lead: string | undefined
    for (const s of page.sections) {
      if (s.body.length === 0) {
        out.push(<ESec en={en(s.title)} ja={s.title} />)
        lead = s.title
        continue
      }
      if (lead === undefined) out.push(<ESec en={en(s.title)} ja={s.title} />)
      if (s.title === opts.linksSection) {
        out.push(<TrifCards page={fileData} section={s.title} />)
      } else {
        out.push(<EBlocks fp={fp} blocks={toBlocks(fp, s.body, lead ? s.title : undefined)} />)
      }
      lead = undefined
    }

    return <div class={classNames(displayClass, "e-page")}>{out}</div>
  }

  EPage.css = style
  return EPage
}) satisfies QuartzComponentConstructor<Options>
