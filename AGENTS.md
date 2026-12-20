## ui-sdk
- Before using ui-sdk, read `node_modules/@ui-sdk/vue/docs/llms.txt`.
- To build a new component, search `node_modules/@ui-sdk/vue/docs/core.md` by heading and read `rendering.md` next to it.

## General
- **Must** follow terminology outlined in `.agents/GLOSSARY.md`
- **Consider** writing components in Astro before Vue/React. Only write Vue/React components when instructed by the user.
- **Must** co-locate styles in Astro/Vue components. Use `*.module.css` for React.

## Structure
- Each component gets its own directory
- Use qualifiers for files related to component (e.g `Component.test.ts` or `Component.utils.ts`)
- Group components/modules by domain, not by type
- Use PascalCase for Astro/React/Vue components

## Codebase Design
- Modules should be deep (small interface + lots of implementation)
- A Module can have internal seams (private to its implementation, used by its own tests).
- The interface is the test surface. Consumers and tests use the same interface. 
- Don't introduce a seam unless something actually varies across it.
- Tests verify behavior through public interfaces, not implementation details.

## Naming

- Name things for what they are, in the words of the domain.
- Let the length of a name track its scope.
- Name booleans as positive assertions.
- Put the unit in the name.
- Use one word per concept.

## Functions

- Give each function one coherent job.
- Return early; keep the happy path unindented.
- Make boolean flags clear at the call site.
- Keep the logic pure and push I/O to the edges.
- Do not mutate your arguments.

## Types and data

- Parse at the boundary; trust your types inside.
- Make illegal states unrepresentable.
- Do not use `any`; use `unknown` and narrow.
- Default to immutable.
- Name your constants.

## Comments

- Comment why, not what.
- Keep the change history out of comments.
