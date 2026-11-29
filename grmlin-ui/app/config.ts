// Grmlin UI lives at ui.grmlin.org. It started as basecn (MIT, github.com/akash3444/basecn).
export const config = {
  appUrl:
    process.env.NODE_ENV === "production"
      ? "https://ui.grmlin.org"
      : "http://localhost:3100",
  /** Set when the repo is public: shows the GitHub link in the header. */
  githubUrl: "https://github.com/grmlinjs/grmlin-kit-live-n-public",
};

export const siteConfig = {
  name: "Grmlin UI",
  title: "Grmlin UI: shadcn/ui components on Base UI",
  description:
    "The UI kit behind Grmlin.js: shadcn/ui components rebuilt on Base UI, ready to copy into your app with the shadcn CLI.",
  url: config.appUrl,
};
