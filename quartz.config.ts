// import { QuartzConfig } from "./quartz/cfg"
// import * as Plugin from "./quartz/plugins"

// /**
//  * Quartz 4 Configuration
//  *
//  * See https://quartz.jzhao.xyz/configuration for more information.
//  */
// const config: QuartzConfig = {
//   configuration: {
//     pageTitle: "RyoCa Pages",
//     pageTitleSuffix: "",
//     enableSPA: true,
//     enablePopovers: true,
//     analytics: {
//       provider: "plausible",
//     },
//     locale: "en-US",
//     baseUrl: "quartz.jzhao.xyz",
//     ignorePatterns: ["private", "templates", ".obsidian"],
//     defaultDateType: "modified",
//     theme: {
//       fontOrigin: "googleFonts",
//       cdnCaching: true,
//       typography: {
//         header: "Schibsted Grotesk",
//         body: "Source Sans Pro",
//         code: "IBM Plex Mono",
//       },
//       colors: {
//         lightMode: {
//           light: "#faf8f8",
//           lightgray: "#e5e5e5",
//           gray: "#b8b8b8",
//           darkgray: "#4e4e4e",
//           dark: "#2b2b2b",
//           secondary: "#284b63",
//           tertiary: "#84a59d",
//           highlight: "rgba(143, 159, 169, 0.15)",
//           textHighlight: "#fff23688",
//         },
//         darkMode: {
//           light: "#161618",
//           lightgray: "#393639",
//           gray: "#646464",
//           darkgray: "#d4d4d4",
//           dark: "#ebebec",
//           secondary: "#7b97aa",
//           tertiary: "#84a59d",
//           highlight: "rgba(143, 159, 169, 0.15)",
//           textHighlight: "#b3aa0288",
//         },
//       },
//     },
//   },
//   plugins: {
//     transformers: [
//       Plugin.FrontMatter(),
//       Plugin.HardLineBreaks(),
//       Plugin.CreatedModifiedDate({
//         priority: ["frontmatter", "git", "filesystem"],
//       }),
//       Plugin.SyntaxHighlighting({
//         theme: {
//           light: "github-light",
//           dark: "github-dark",
//         },
//         keepBackground: false,
//       }),
//       Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
//       Plugin.GitHubFlavoredMarkdown(),
//       Plugin.TableOfContents(),
//       Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
//       Plugin.Description(),
//       Plugin.Latex({ renderEngine: "katex" }),
//     ],
//     filters: [Plugin.RemoveDrafts()],
//     emitters: [
//       Plugin.AliasRedirects(),
//       Plugin.ComponentResources(),
//       Plugin.ContentPage(),
//       Plugin.FolderPage(),
//       Plugin.TagPage(),
//       Plugin.ContentIndex({
//         enableSiteMap: true,
//         enableRSS: true,
//       }),
//       Plugin.Assets(),
//       Plugin.Static(),
//       Plugin.Favicon(),
//       Plugin.NotFoundPage(),
//       // Comment out CustomOgImages to speed up build time
//       Plugin.CustomOgImages(),
//     ],
//   },
// }

// export default config

import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "RyoCa Pages",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: false, // hover preview off for now (quartz/components/scripts/popover.inline.ts is kept)
    analytics: {
      provider: "plausible",
    },
    // ja-JP: <html lang="ja"> so browsers offer their own translation (no JA/EN toggle)
    locale: "ja-JP",
    baseUrl: "ryoca-knot.github.io",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      // 日本語は見出し・本文とも Zen Kaku Gothic New（D案）。英字の大見出し（Archivo の幅広）と
      // イタリック（Instrument Serif）は quartz/static/fonts/ のファイルを custom.scss の
      // @font-face で読み込む（Google Fonts の読み込みでは Archivo の幅の軸を指定できないため）
      typography: {
        header: { name: "Zen Kaku Gothic New", weights: [400, 500, 700] },
        body: { name: "Zen Kaku Gothic New", weights: [400, 500, 700], includeItalic: false },
        code: "IBM Plex Mono",
      },
      // D案の色（custom.scss の --d-* と同じ値。ダークはネイビー）。Quartz 標準の部品（検索の
      // 結果など）もこの色になる。secondary はキーカラーの既定値で、各ページでは右端レールが
      // 項目の色に置き換える（RightRail.tsx）
      colors: {
        lightMode: {
          light: "#ffffff", // --d-bg
          lightgray: "#d3d8d5", // --d-line
          gray: "#5b635f", // --d-sub
          darkgray: "#161a18", // --d-ink
          dark: "#161a18", // --d-ink
          secondary: "#405b60", // --key-top
          tertiary: "#2b4044",
          highlight: "#e8ebe9", // --d-fill
          textHighlight: "#ecca7466",
        },
        darkMode: {
          light: "#16202e",
          lightgray: "#2e3c50",
          gray: "#a0acbd",
          darkgray: "#e8edf3",
          dark: "#e8edf3",
          secondary: "#9cc4c8",
          tertiary: "#c3dde0",
          highlight: "#212d3e",
          textHighlight: "#ecca7444",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.HardLineBreaks(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
      Plugin.AutoCardLinkRenderer(),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.BlogPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // ページごとのOG画像（タイトル＋本文入り）は作らず、quartz/static/og-image_ryoca.png を全ページ共通で使う
      // Plugin.CustomOgImages(),
    ],
  },
}

export default config
