import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://kova.rushlightlab.com",
  integrations: [
    starlight({
      title: "Kova",
      description:
        "Your buckets. One clean view. Self-hosted S3 & R2 object storage client in one container.",
      logo: {
        src: "./src/assets/kova-mark.svg",
      },
      favicon: "/favicon.svg",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/rushlightlab/kova",
        },
      ],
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
          label: "Storage Providers",
          items: [
            { label: "Provider Overview & Presets", slug: "docs/providers/overview" },
            { label: "CORS & Proxy Fallback", slug: "docs/providers/cors-and-proxy" },
          ],
        },
        {
          label: "Using Kova",
          items: [
            { label: "File Previews & Formats", slug: "docs/guides/supported-formats" },
            { label: "Scoped Share Links", slug: "docs/guides/scoped-shares" },
          ],
        },
        {
          label: "Access & Security",
          items: [
            { label: "RBAC & Per-Scope Rules", slug: "docs/security/rbac-scopes" },
            { label: "Passkeys & OIDC / SSO", slug: "docs/security/passkeys-oidc" },
          ],
        },
        {
          label: "Self-Hosting & Ops",
          items: [
            {
              label: "Reverse Proxies & Trusted IPs",
              slug: "docs/self-hosting/reverse-proxy-trusted-ips",
            },
            { label: "Backups & Key Rotation", slug: "docs/self-hosting/backups-restore" },
          ],
        },
        {
          label: "Reference",
          items: [{ label: "Architecture", slug: "docs/reference/architecture" }],
        },
      ],
    }),
  ],
});
