import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import netlify from "@astrojs/netlify";
import react from "@astrojs/react";
import vue from "@astrojs/vue";

export default defineConfig({
  site: "https://heymynameisrob.com",
  adapter: netlify(),
  integrations: [mdx(), react(), vue()],
});
