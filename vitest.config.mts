import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["tests/**/*.test.ts"],
          setupFiles: ["./tests/setup.ts"],
        },
      },
      {
        test: {
          name: "site",
          environment: "jsdom",
          include: ["apps/site/src/**/*.test.tsx"],
          setupFiles: ["./apps/site/src/test/setup.ts"],
        },
      },
    ],
  },
});
