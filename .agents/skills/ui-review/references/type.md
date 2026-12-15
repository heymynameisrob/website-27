# Type

Guidance on properly sized, set, and scaled type.

## Rules

- Prefer a shared text component or utility classes to render UI text over one-off styled tags. Keep the correct semantic tag.
- Always use font sizes from design tokens. Never use hard-coded values.
- Only use the UI font family token on UI. Use the monospace font token for code.
- Prefer regular or medium font weights from tokens.
- Stick to 1-2 font-sizes per UI section. Prefer using color, opacity, and weight to create contrast.
- Default to the small font size token for most UI text. Consider the medium and extra-small sizes for headings and captions respectively. This does not apply to Markdown or user-generated text (e.g. inputs).
- Links should always be underlined.
- Always use sentence case for headings and labels.
- Create contrast by using a lighter or subtler text color token.
- Apply `font-variant-numeric: tabular-nums` to timers, counters, prices and numeric table columns, so every digit keeps one width and nothing shifts. Leave figures in prose proportional.
- Use a shared truncation utility (or `text-overflow: ellipsis` with `overflow: hidden` and `white-space: nowrap`) to truncate text.
- On mobile, use at least `16px` for inputs to avoid zoom on Safari.

## Common fixes

| Pattern | Fix |
| --- | --- |
| `line-height` in `px` or `rem` | A line-height token or unitless value |
| `letter-spacing` in `px` | Use a letter-spacing token or `em` value |
| `text-wrap: balance` on a paragraph | `text-wrap: pretty` |
| `text-align: justify` in application UI | `text-align: start` |
| A timer, counter, price or numeric column without `tabular-nums` | `font-variant-numeric: tabular-nums` |
| `...`, `--` or a hyphenated range in rendered strings | `…`, an em dash or an en dash |
| `text-decoration-skip-ink: none` | Remove it. Use `text-underline-position: from-font` or set `text-underline-offset` as needed. |
| `<input>` with a font size below `16px` and no mobile override | Set its font size to at least `16px` on mobile |
| Mixed-direction value such as a name, number or URL without `<bdi>` or `dir` | Wrap it in `<bdi>` |
