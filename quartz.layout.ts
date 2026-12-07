import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import ChangeLog from "./quartz/components/ChangeLog"

const isSlug = (slug: string) => (page: { fileData: { slug?: string } }) =>
  page.fileData.slug === slug

// folders that hold blog posts; with tag pages and tagged posts they make up "Blog"
const blogFolders = ["Diary", "NowListening"]

// ---- portal content (ryoca-portal-design.md) -----------------------------------
// TODO(未決定): 最新mixのURL。いまは Mixcloud のプロフィールを仮で入れている
const latestMix = { label: "最新mixを聴く", url: "https://www.mixcloud.com/hanazono/" }
const organizer = { label: "Trifourlium", slug: "trifourlium" }
const contact = { label: "お問い合わせ・ブッキング", slug: "links" }
const base = "Niigata, JP"
const tagLabels = { music: "NOWLISTENING" }

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [
    Component.SiteNav({
      logo: "RyoCa",
      // nav names from the design; the URLs stay the same as before
      // (LINKS = top, PROFILE = /about, EVENT = /trifourlium, GIGS = /events, BLOG = /blog)
      links: [
        {
          label: "LINKS",
          slug: "/",
          match: ["links"],
          key: "home",
          color: { light: "#405b60", dark: "#9cc4c8" },
          // ＵＫ / Ｊ are full width so they stay upright in vertical text
          tab: "ハウス・ＵＫガラージ・テクノ・ハードグルーヴ・Ｊポップ",
        },
        {
          label: "PROFILE",
          slug: "about",
          key: "about",
          color: { light: "#2f6f8f", dark: "#9ccbe2" },
          tab: "プロフィール",
        },
        {
          label: "EVENT",
          slug: "trifourlium",
          key: "trif",
          color: { light: "#2f5e3f", dark: "#a8dcb5" },
          tab: "主催イベント",
        },
        {
          label: "GIGS",
          slug: "events",
          key: "activity",
          color: { light: "#5b4a8a", dark: "#c7bbec" },
          tab: "出演履歴",
        },
        {
          label: "BLOG",
          slug: "blog",
          match: ["tags", ...blogFolders],
          key: "blog",
          color: { light: "#8a3549", dark: "#f7c6d1" },
          tab: "ブログ",
        },
      ],
      listen: { label: "LISTEN", url: latestMix.url },
      components: [Component.Search(), Component.Darkmode()],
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
  footer: Component.Footer({ name: "RyoCa" }),
}

// page headings: mono label / big title / italic line
const pageHead = Component.PageHead({
  blogSlug: "blog",
  tagLabels,
  pages: [
    { match: ["about"], label: "PROFILE_", title: "@name", sub: "about" },
    {
      match: ["trifourlium"],
      label: "EVENT_ORGANIZED BY RYOCA",
      title: "Trifourlium",
      sub: "a botanical garden of sound",
    },
    { match: ["events"], label: "GIGS_", title: "GIGS", sub: "出演履歴" },
    {
      match: ["blog", "tags", ...blogFolders],
      label: "BLOG_",
      title: "BLOG",
      sub: "notes & diary",
    },
    { match: ["links"], label: "LINKS_", title: "LINKS", sub: "accounts & contact" },
  ],
})

const portalHome = Component.PortalHome({
  tagline: `DJ, from ${base.split(",")[0]}`,
  designation: "DJ",
  base,
  organizer,
  genres: [
    { name: "HOUSE", pattern: "1000100010001000" },
    { name: "UK GARAGE", pattern: "1000000100100000", swing: true },
    { name: "TECHNO", pattern: "0010001000100010" },
    { name: "HARDGROOVE", pattern: "1011010110110101" },
    { name: "J-POP", pattern: "1001001010010010", accent: true },
  ],
  listen: latestMix,
  contact,
  event: {
    slug: "trifourlium",
    name: "Trifourlium",
    concept: "a botanical garden of sound",
    match: "Trifourlium",
  },
  profile: {
    lead: "VRChatを中心に、関東圏のクラブでもDJをしています。",
    slug: "about",
  },
  tagLabels,
})

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    // home: the portal replaces the page (portalHome.scss hides the Markdown body)
    Component.ConditionalRender({ component: portalHome, condition: isSlug("index") }),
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
