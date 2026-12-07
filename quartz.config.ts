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
    locale: "en-US",
    baseUrl: "ryoca-knot.github.io",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      // 日本語は見出し・本文とも Noto Sans JP（ポータルのデザイン）。英字の大見出し
      // （Archivo の横長）とイタリック（Instrument Serif）は Head.tsx で別に読み込む
      typography: {
        header: { name: "Noto Sans JP", weights: [400, 500, 700, 900] },
        body: { name: "Noto Sans JP", weights: [400, 500, 700, 900], includeItalic: false },
        code: "IBM Plex Mono",
      },
      // secondary はキーカラーの既定値（トップ）。各ページでは、ナビで選択中の項目の色に
      // 置き換わる（SiteNav.tsx）
      colors: {
        lightMode: {
          light: "#ffffff", // 背景
          lightgray: "#d3d8d5", // 区切り線
          gray: "#5b635f", // 補助の文字（日付・注記）
          darkgray: "#161a18", // 本文
          dark: "#161a18", // 見出し（インク）
          secondary: "#405b60", // キーカラー
          tertiary: "#2b4044", // ホバー時
          highlight: "#e8ebe9", // 画像の仮置き・ホバーの面
          textHighlight: "#ecca7466", // マーカー
        },
        darkMode: {
          light: "#121413",
          lightgray: "#2e3531",
          gray: "#98a29d",
          darkgray: "#e6e9e7",
          dark: "#e6e9e7",
          secondary: "#9cc4c8",
          tertiary: "#c3dde0",
          highlight: "#1f2421",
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
