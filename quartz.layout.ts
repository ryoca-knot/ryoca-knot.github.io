import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import ChangeLog from "./quartz/components/ChangeLog"

const isSlug = (slug: string) => (page: { fileData: { slug?: string } }) =>
  page.fileData.slug === slug

// folders that hold blog posts; with tag pages and tagged posts they make up "Blog"
const blogFolders = ["Diary", "NowListening"]

// ---- portal content -------------------------------------------------------------
const organizer = { label: "Trifourlium", slug: "trifourlium" }
// contact: the Links section of the top page (the Links page was removed, D plan 2.3)
const contact = { label: "お問い合わせ・ブッキング", slug: "index", hash: "links" }
const base = "Niigata, JP"
const tagLabels = { music: "NOWLISTENING" }

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  // no header bar (D plan): search, light/dark and the table of contents live in a rail
  // fixed to the right edge. SiteNav.tsx is kept but no longer used.
  header: [
    Component.RightRail({
      pages: [
        { key: "about", match: ["about"] },
        { key: "trif", match: ["trifourlium"] },
        { key: "activity", match: ["events"] },
        { key: "blog", match: ["blog", "tags", ...blogFolders] },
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
  ],
})

// top page (E plan 5): the logo and five headline rows that open in place.
// The texts below are shown only on the top page; everything else is read from content/
// (index.md frontmatter, trifourlium.md, events.md, blog.md, the posts, links: in index.md)
const eHome = Component.EHome({
  meta: {
    left: "DJ — VRChat — 千葉出身・新潟在住",
    // the genres line of the gigs page
    right: "Garage, House, Electronica, Techno, pops, Anime, etc.",
  },
  about: {
    title: "About",
    label: "プロフィール",
    slug: "about",
    more: "プロフィールの詳細とVRChatを見る",
  },
  trifourlium: {
    title: "Trifourlium",
    label: "主催イベント",
    slug: "trifourlium",
    intro: 2,
    linksSection: "各種リンク",
    more: "イベント概要と主要メンバーを見る",
  },
  activity: { title: "Activity", label: "出演履歴" },
  blog: {
    title: "Blog",
    latest: "最新：",
    slug: "blog",
    intro: "新しい記事から順に並んでいます。",
    more: "記事一覧を見る",
    labels: { music: "NowListening" },
  },
  links: {
    title: "Links & Contact",
    label: "リンク・コンタクト",
    // index.md frontmatter (moved from links.md, plan 2.3)
    sources: ["index"],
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
    Component.ConditionalRender({ component: eHome, condition: isSlug("index") }),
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
