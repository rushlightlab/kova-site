// Single source for release facts shown on the landing page.
// Bump KOVA_VERSION when a new Kova release ships; the image tag and labels follow.
export const KOVA_VERSION = "0.2.0";

/** Moving minor tag (`0.2`): pulls get patch releases, never a new minor. */
export const KOVA_MINOR_TAG = KOVA_VERSION.split(".").slice(0, 2).join(".");

export const KOVA_IMAGE = `ghcr.io/rushlightlab/kova:${KOVA_MINOR_TAG}`;

export const GITHUB_URL = "https://github.com/rushlightlab/kova";

export const CHANGELOG_PATH = "/docs/reference/changelog/";
