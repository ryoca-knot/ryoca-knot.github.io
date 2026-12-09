import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import ChangeLog from "./quartz/components/ChangeLog"

const isSlug = (slug: string) => (page: { fileData: { slug?: string } }) =>
  page.fileData.slug === slug

// folders that hold blog posts; with tag pages and tagged posts they make up "Blog"
const blogFolders = ["Diary", "NowListening"]

// ---- portal content -------------------------------------------------------------
const organizer = { label: "Trifourlium", slug: "trifourlium" }
// contact: the Links section of the top page (the Links page is going away, D plan 2.3)
const contact = { label: "お問い合わせ・ブッキング", slug: "links" }
const base = "Niigata, JP"
const tagLabels = { music: "NOWLISTENING" }

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  // no header bar (D plan): search, light/dark and the table of contents live in a rail
  // fixed to the right edge. SiteNav.tsx is kept but no longer used.
  header: [
    Component.RightRail({
      items: [
        { id: "about", label: "プロフィール", key: "about", match: ["about"] },
        { id: "trifourlium", label: "主催イベント", key: "trif", match: ["trifourlium"] },
        { id: "activity", label: "出演履歴", key: "activity", match: ["events"] },
        { id: "blog", label: "ブログ", key: "blog", match: ["blog", "tags", ...blogFolders] },
        { id: "links", label: "リンク・コンタクト", key: "links", match: ["links"] },
      ],
    }),
  ],
  // PageLayout has no afterBody, so page-specific widgets live here behind ConditionalRender
  afterBody: [
    Component.ConditionalRender({
      component: Component.EventTimeline(),
      condition: isSlug("events"),
    }),
    Component.ConditionalRender({
      component: Component.ContactBlock({
        text: "出演のご依頼・お問い合わせは、X の DM か Discord、メールでお気軽にどうぞ。",
        contact,
        gigs: { label: "出演履歴を見る", slug: "events" },
      }),
      condition: isSlug("about"),
    }),
    ChangeLog(),
  ],
  footer: Component.Footer({ name: "RyoCa", note: "Built with Quartz" }),
}

// page headings: mono label / big title / italic line
const pageHead = Component.PageHead({
  blogSlug: "blog",
  tagLabels,
  pages: [
    { match: ["about"], label: "ABOUT_", title: "@name", sub: "about" },
    {
      match: ["trifourlium"],
      label: "TRIFOURLIUM_ORGANIZED BY RYOCA",
      title: "Trifourlium",
      sub: "a botanical garden of sound",
    },
    { match: ["events"], label: "EVENTS_", title: "EVENTS", sub: "出演履歴" },
    {
      match: ["blog", "tags", ...blogFolders],
      label: "BLOG_",
      title: "BLOG",
      sub: "notes & diary",
    },
    { match: ["links"], label: "LINKS_", title: "LINKS", sub: "accounts & contact" },
  ],
})

// top page (D plan 5): one page with About / Trifourlium / Activity / Blog / Links.
// The texts below are shown only on the top page; everything else is read from content/
// (index.md frontmatter, about.md, trifourlium.md, events.md, blog.md, links:)
const onePageHome = Component.OnePageHome({
  hero: {
    tagline: `DJ, from ${base.split(",")[0]}`,
    // provisional wording (decided with RyoCa); decoration only
    side: "SINCE 2024 — CHIBA / NIIGATA",
  },
  about: {
    heading: { en: "About", ja: "プロフィール" },
    slug: "about",
    more: "プロフィールの詳細とVRChatを見る",
  },
  trifourlium: {
    slug: "trifourlium",
    label: "主催イベント",
    place: "VRCHAT / TEIEN",
    intro: 2,
    linksSection: "各種リンク",
    more: "イベント概要と主要メンバーを見る",
  },
  activity: {
    heading: { en: "Activity", ja: "出演履歴" },
    lines: [
      "Garage, House, Electronica, Techno, pops, Anime, etc.",
      "過去の出演履歴をまとめています。",
    ],
    more: "出演履歴をすべて見る",
  },
  blog: {
    heading: { en: "Blog", ja: "ブログ" },
    slug: "blog",
    intro: "新しい記事から順に並んでいます。",
    more: "記事一覧を見る",
    labels: { music: "NowListening" },
  },
  links: {
    heading: { en: "Links", ja: "リンク集" },
    // index.md once `links:` has moved there (D plan 2.3); links.md until then
    sources: ["index", "links"],
    note: [
      "連絡はメール・各種SNSのDMからお願いします。",
      "すでにDiscordで連絡できる方は、そちらの方が反応が早い可能性があります。",
    ],
    idStyle: ["mail", "x", "discord"],
    first: "mail",
  },
})

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    // home: the one-page top replaces the page (onePageHome.scss hides the Markdown body)
    Component.ConditionalRender({ component: onePageHome, condition: isSlug("index") }),
    Component.ConditionalRender({
      component: pageHead,
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.AboutProfile({
        lead: "VRChatを中心に、関東圏のクラブでもDJをしています。",
        designation: "DJ / Organizer",
        base: `${base}（千葉出身）`,
        genre: "House, UK Garage, Techno, Hardgroove, J-Pop",
        organizer,
      }),
      condition: isSlug("about"),
    }),
    Component.ConditionalRender({
      component: Component.EventOverview({
        match: "Trifourlium",
        venue: "VRChat — TEIEN",
        concept: {
          lead: "植物園のワールドで、明るさと透明感のある音楽を。",
          text: "植物園をモチーフにしたワールド「TEIEN」で開いている音楽イベントです。Electronica、Ambient、Progressive House、Trance など、明るさ・透明感のある音楽が流れることが多く、来場者特典のアイテム配布や Twitch での同時配信もしています。",
        },
        booking: {
          label: "予約・詳細",
          url: "https://vrchat.com/home/group/grp_d410866e-fcf1-42a1-821e-970f78837139",
        },
      }),
      condition: isSlug("trifourlium"),
    }),
    Component.ConditionalRender({ component: Component.LinkList(), condition: isSlug("links") }),
  ],
  left: [],
  right: [],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    pageHead,
    Component.BlogNav({ title: "Category", labels: { music: "NowListening" } }),
  ],
  left: [],
  right: [],
}
