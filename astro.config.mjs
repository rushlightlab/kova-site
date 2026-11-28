import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const SITE = process.env.SITE_URL ?? "https://kova.rushlightlab.com";
const DOCS_OG_IMAGE = new URL("/og/kova-docs.png", SITE).href;

const kovaCodeTheme = {
  name: "kova-obsidian",
  type: "dark",
  colors: {
    "editor.background": "#0f1210",
    "editor.foreground": "#ecefec",
  },
  tokenColors: [
    { scope: "comment", settings: { foreground: "#7a827d" } },
    { scope: "string", settings: { foreground: "#7ee787" } },
    { scope: "keyword", settings: { foreground: "#ff8a5c" } },
    { scope: "storage.type", settings: { foreground: "#ff8a5c" } },
    { scope: "entity.name.tag", settings: { foreground: "#ff8a5c" } },
    { scope: "support.type.property-name", settings: { foreground: "#ff8a5c" } },
    { scope: "entity.name.function", settings: { foreground: "#ffd66b" } },
    { scope: "support.function", settings: { foreground: "#ffd66b" } },
    { scope: "constant.numeric", settings: { foreground: "#f0c674" } },
    { scope: "constant.language", settings: { foreground: "#ff8a5c" } },
    { scope: "variable.parameter", settings: { foreground: "#ecefec" } },
    { scope: "punctuation.definition.string", settings: { foreground: "#7ee787" } },
    { scope: "punctuation", settings: { foreground: "#969c97" } },
  ],
};

export default defineConfig({
  site: SITE,
  redirects: {
    "/docs": "/docs/getting-started/quickstart/",
  },
  integrations: [
    starlight({
      title: "Kova",
      description:
        "Your buckets. One clean view. Self-hosted S3 & R2 object storage client in one container.",
      logo: {
        light: "./src/assets/kova-mark.svg",
        dark: "./src/assets/kova-mark-dark.svg",
      },
      favicon: "/favicon.svg",
      editLink: {
        baseUrl: "https://github.com/rushlightlab/kova-site/edit/main/",
      },
      lastUpdated: true,
      head: [
        { tag: "meta", attrs: { property: "og:image", content: DOCS_OG_IMAGE } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        {
          tag: "meta",
          attrs: {
            property: "og:image:alt",
            content: "Kova documentation: deploy, connect, and share safely.",
          },
        },
        { tag: "meta", attrs: { name: "twitter:image", content: DOCS_OG_IMAGE } },
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/rushlightlab/kova",
        },
      ],
      expressiveCode: {
        themes: [kovaCodeTheme],
        styleOverrides: {
          borderRadius: "0.75rem",
          borderColor: "rgba(236, 239, 236, 0.12)",
          codeFontFamily: '"DM Mono", ui-monospace, monospace',
          uiFontFamily: '"DM Mono", ui-monospace, monospace',
          frames: {
            terminalBackground: "#0f1210",
            terminalTitlebarBackground: "#161a18",
            terminalTitlebarBorderBottomColor: "rgba(236, 239, 236, 0.1)",
            editorBackground: "#0f1210",
            editorTabBarBackground: "#161a18",
            editorTabBarBorderColor: "rgba(236, 239, 236, 0.1)",
            editorTabBarBorderBottomColor: "rgba(236, 239, 236, 0.1)",
            editorActiveTabBackground: "#0f1210",
            editorActiveTabIndicatorTopColor: "#ff6730",
            shadowColor: "transparent",
          },
        },
      },
      customCss: [
        "@fontsource/syne/latin-700.css",
        "@fontsource/syne/latin-ext-700.css",
        "@fontsource/syne/latin-800.css",
        "@fontsource/syne/latin-ext-800.css",
        "@fontsource/inter/latin-400.css",
        "@fontsource/inter/latin-ext-400.css",
        "@fontsource/inter/latin-500.css",
        "@fontsource/inter/latin-ext-500.css",
        "@fontsource/inter/latin-600.css",
        "@fontsource/inter/latin-ext-600.css",
        "@fontsource/dm-mono/latin-400.css",
        "@fontsource/dm-mono/latin-ext-400.css",
        "@fontsource/dm-mono/latin-500.css",
        "@fontsource/dm-mono/latin-ext-500.css",
        "./src/styles/custom.css",
      ],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Quickstart", slug: "docs/getting-started/quickstart" },
            { label: "Environment Variables", slug: "docs/getting-started/environment-variables" },
          ],
        },
        {
          label: "Deploy",
          items: [
            { label: "Choose a deployment", slug: "docs/deploy" },
            { label: "Docker", slug: "docs/deploy/docker" },
            { label: "Docker Compose", slug: "docs/deploy/docker-compose" },
            { label: "Dokploy", slug: "docs/deploy/dokploy" },
            { label: "Coolify", slug: "docs/deploy/coolify" },
            { label: "Build from source", slug: "docs/deploy/build-from-source" },
          ],
        },
        {
          label: "Storage Providers",
          items: [
            { label: "Provider Overview & Presets", slug: "docs/providers/overview" },
            { label: "Cloudflare R2", slug: "docs/providers/cloudflare-r2" },
            { label: "AWS S3", slug: "docs/providers/aws-s3" },
            { label: "Backblaze B2", slug: "docs/providers/backblaze-b2" },
            { label: "MinIO, Garage & RustFS", slug: "docs/providers/minio-garage-rustfs" },
            { label: "CORS & Transfers Through Kova", slug: "docs/providers/cors-and-proxy" },
          ],
        },
        {
          label: "Using Kova",
          items: [
            { label: "Shortcuts & Navigation", slug: "docs/guides/navigation-shortcuts" },
            { label: "Uploads & Transfers", slug: "docs/guides/uploads-transfers" },
            { label: "Downloads & Links", slug: "docs/guides/downloads" },
            {
              label: "Folder Operations & Background Jobs",
              slug: "docs/guides/folders-background-jobs",
            },
            { label: "Bulk Rename", slug: "docs/guides/bulk-rename" },
            { label: "Copy to Another Bucket", slug: "docs/guides/copy-between-buckets" },
            { label: "Version History", slug: "docs/guides/version-history" },
            { label: "File Previews & Formats", slug: "docs/guides/supported-formats" },
            { label: "Global Search", slug: "docs/guides/global-search" },
            { label: "Scoped Share Links", slug: "docs/guides/scoped-shares" },
          ],
        },
        {
          label: "Access & Security",
          items: [
            { label: "RBAC & Per-Scope Rules", slug: "docs/security/rbac-scopes" },
            { label: "Passkeys & OIDC / SSO", slug: "docs/security/passkeys-oidc" },
            {
              label: "Encryption Key Rotation",
              slug: "docs/security/encryption-key-rotation",
            },
            { label: "Activity Log & Webhooks", slug: "docs/security/activity-log-webhooks" },
            { label: "SSRF & Private Endpoints", slug: "docs/security/ssrf-private-endpoints" },
          ],
        },
        {
          label: "Self-Hosting & Ops",
          items: [
            {
              label: "Reverse Proxies & Trusted IPs",
              slug: "docs/self-hosting/reverse-proxy-trusted-ips",
            },
            { label: "Backups & Restore", slug: "docs/self-hosting/backups-restore" },
            { label: "Upgrading & Health Checks", slug: "docs/self-hosting/upgrading" },
            { label: "Turso / libSQL", slug: "docs/self-hosting/turso-libsql" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Architecture", slug: "docs/reference/architecture" },
            { label: "API Overview", slug: "docs/reference/api-overview" },
            { label: "Troubleshooting", slug: "docs/reference/troubleshooting" },
            { label: "Changelog", slug: "docs/reference/changelog" },
            { label: "FAQ", slug: "docs/reference/faq" },
          ],
        },
      ],
    }),
  ],
});
