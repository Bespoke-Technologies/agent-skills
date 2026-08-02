module.exports = {
  ci: {
    collect: {
      numberOfRuns: 1,
      startServerCommand: "corepack pnpm --filter @bas/site start --port 4174",
      startServerReadyPattern: "Ready",
      url: [
        "http://127.0.0.1:4174/",
        "http://127.0.0.1:4174/skills",
        "http://127.0.0.1:4174/skills/bespoke-quality-workflow",
      ],
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
  },
};
