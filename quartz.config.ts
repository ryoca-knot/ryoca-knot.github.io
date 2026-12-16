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
    // "draft": content/draft/ は端末間で共有する下書き置き場（blog-content には入る）。
    // これを消すと下書きが本番に公開されるので、消さないこと。
    ignorePatterns: ["private", "templates", ".obsidian", "draft"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      // 日本語は見出し・本文とも Zen Kaku Gothic New（E案 3.2）。英字の大きな文字（Archivo、幅の
      // 軸あり）は quartz/static/fonts/ のファイルを custom.scss の @font-face で読み込む
      // （Google Fonts の読み込みでは Archivo の幅の軸を指定できないため）
      typography: {
        header: { name: "Zen Kaku Gothic New", weights: [400, 500, 700] },
        body: { name: "Zen Kaku Gothic New", weights: [400, 500, 700], includeItalic: false },
        code: "IBM Plex Mono",
      },
      // E案の色（custom.scss の --e-* と同じ値。ダークはネイビー）。Quartz 標準の部品（検索の
      // 結果など）もこの色になる。secondary / tertiary は既定では文字の色で、各ページでは
      // custom.scss がその項目の色（--key-*）に置き換える
      colors: {
        lightMode: {
          light: "#ffffff", // --e-bg
          lightgray: "#d3d8d5", // --e-line
          gray: "#5b635f", // --e-sub
          darkgray: "#161a18", // --e-ink
          dark: "#161a18", // --e-ink
          secondary: "#161a18", // --e-ink
          tertiary: "#161a18",
          highlight: "#e8ebe9", // --e-fill
          textHighlight: "#ecca7466",
        },
        darkMode: {
          light: "#16202e",
          lightgray: "#2e3c50",
          gray: "#a0acbd",
          darkgray: "#e8edf3",
          dark: "#e8edf3",
          secondary: "#e8edf3",
          tertiary: "#e8edf3",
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
