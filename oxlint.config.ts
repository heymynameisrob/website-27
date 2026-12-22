import { defineConfig } from "oxlint";

export default defineConfig({
  env: {
    browser: true,
  },
  plugins: ["oxc", "unicorn", "react", "typescript"],
  jsPlugins: ["./oxlint.plugin.ts"],
  categories: {
    correctness: "error",
    perf: "error",
    suspicious: "off",
    style: "off",
    pedantic: "off",
    nursery: "off",
  },
  settings: {
    react: {
      version: "19.0.0",
    },
  },
  rules: {
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "error",
    "eslint/no-unused-vars": "warn",
    "eslint/no-restricted-imports": "off",
    "website/no-global-selector": "error",
  },
  ignorePatterns: ["node_modules", "dist", ".astro"],
});
