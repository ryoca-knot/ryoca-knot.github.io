import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import ChangeLog from "./quartz/components/ChangeLog"
import { isPost } from "./quartz/components/siteData"

const isSlug = (slug: string) => (page: { fileData: { slug?: string } }) =>
  page.fileData.slug === slug

// folders that hold blog posts; with tag pages and tagged posts they make up "Blog"
const blogFolders = ["Diary", "NowListening"]
const tagLabels = { music: "NowListening" }

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  // no header bar (E plan 4): search, light/dark and ↑ are buttons fixed to the right edge
  // (with a home button on subpages). SiteNav.tsx is kept but no longer used.
  header: [
    Component.RightRail({
      // the item (color) of each subpage, as in SiteNav's slug / match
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
      component: Component.EventTimeline({
        counts: { past: ["出演", "回"], upcoming: ["今後の予定", "件"] },
        upcoming: { en: "Upcoming", ja: "今後の予定", empty: "いまのところ予定はありません。" },
        past: { en: "Past", ja: "過去の出演" },
        highlightRole: "Organizer",
        defaultVenue: "VRChat",
      }),
      condition: isSlug("events"),
    }),
    ChangeLog(),
    Component.ConditionalRender({
      component: Component.RecentPosts({ en: "Recent", ja: "最近の更新", limit: 5 }),
      condition: ({ fileData }) => isPost(fileData),
    }),
  ],
  footer: Component.Footer({ name: "RyoCa", note: "Built with Quartz" }),
}

// subpage heads (E plan 6.1): the big name (a design word) and the page's Japanese name
const pageHead = Component.PageHead({
  blogSlug: "blog",
  blogBack: "← Blog",
  tagLabels,
  pages: [
    { match: ["about"], title: "About", label: "About me" },
    { match: ["trifourlium"], title: "Trifourlium", label: "主催イベント" },
    { match: ["events"], title: "Activity", label: "出演履歴" },
    { match: ["blog", "tags", ...blogFolders], title: "Blog", label: "ブログ" },
  ],
})

// top page (E plan 5): the logo and five headline rows that open in place.
// The texts below are shown only on the top page; everything else is read from content/
// (index.md frontmatter, trifourlium.md, events.md, blog.md, the posts, links: in index.md)
const eHome = Component.EHome({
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
    // picture behind the row (the default flyer, for now in place of a TEIEN photo)
    image: "static/trifourlium-live.png",
  },
  activity: { title: "Activity", label: "過去の出演", image: "static/activity-mogra.jpg" },
  blog: {
    title: "Blog",
    latest: "最新：",
    slug: "blog",
    intro: "新しい記事から順に並んでいます。",
    more: "記事一覧を見る",
    labels: tagLabels,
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
    // home: the top replaces the page (eHome.scss hides the Markdown body)
    Component.ConditionalRender({ component: eHome, condition: isSlug("index") }),
    Component.ConditionalRender({
      component: pageHead,
      condition: (page) => page.fileData.slug !== "index",
    }),
    // About / Trifourlium: the Markdown body laid out in the E grid (ePage.scss hides the
    // plain copy). The English words of the headings are decoration (6.1)
    Component.ConditionalRender({
      component: Component.EPage({
        en: { プロフィール: "Profile", VRChat: "VRChat" },
        profile: { roles: "ROLES" },
      }),
      condition: isSlug("about"),
    }),
    Component.ConditionalRender({
      component: Component.EPage({
        en: { イベント概要: "Overview", 各種リンク: "Links", 主要メンバー: "Members" },
        linksSection: "各種リンク",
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
    Component.ConditionalRender({
      component: Component.TagPosts(),
      condition: ({ fileData }) =>
        (fileData.slug ?? "").startsWith("tags/") && fileData.slug !== "tags/index",
    }),
  ],
  left: [],
  right: [],
}
