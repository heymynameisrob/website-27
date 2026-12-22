import { readFileSync } from "node:fs";

const STYLE_BLOCK_PATTERN = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
const GLOBAL_SELECTOR_PATTERN = /:global\b/g;
const STYLE_FILE_PATTERN = /\.(astro|vue)$/;
const reportedFiles = new Set<string>();

type ProgramNode = {
  range: [number, number];
};

type RuleContext = {
  filename: string;
  report(diagnostic: { node: ProgramNode; message: string }): void;
};

export default {
  meta: { name: "website" },
  rules: {
    "no-global-selector": {
      meta: {
        type: "problem",
        docs: { description: "Disallow :global selectors in style blocks." },
      },
      create(context: RuleContext) {
        return {
          Program(node: ProgramNode) {
            const filename = context.filename;
            if (!STYLE_FILE_PATTERN.test(filename)) return;
            if (reportedFiles.has(filename)) return;

            const source = readFileSync(filename, "utf8");
            const lines = findGlobalSelectorLines(source);
            reportedFiles.add(filename);

            for (const line of lines) {
              context.report({
                node,
                message: `Do not use :global in styles (line ${line}).`,
              });
            }
          },
        };
      },
    },
  },
};

function findGlobalSelectorLines(source: string): number[] {
  const lines: number[] = [];

  for (const match of source.matchAll(STYLE_BLOCK_PATTERN)) {
    const content = match[1];
    if (content === undefined) continue;

    const contentStart = match.index + match[0].indexOf(">") + 1;
    for (const selector of content.matchAll(GLOBAL_SELECTOR_PATTERN)) {
      lines.push(countLines(source, contentStart + selector.index));
    }
  }

  return lines;
}

function countLines(source: string, offset: number): number {
  let line = 1;

  for (let index = 0; index < offset; index += 1) {
    if (source[index] === "\n") line += 1;
  }

  return line;
}
