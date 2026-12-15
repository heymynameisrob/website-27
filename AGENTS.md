Follow terminology outlined in `.agents/GLOSSARY.md`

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

## Keep the change small

- Ship the smallest diff that solves the problem.
- Keep refactors out of feature and fix commits.
- Abstract when the shared concept is clear.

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

## Errors

- Never swallow an error.
- Fail fast and loudly on states that must not happen.
- Do not hide a failure behind a fallback.
- Catch an error only where you can do something about it.
- Write error messages that say what happened, with which value, and what to do next.

## Comments

- Comment why, not what.
- Keep the change history out of comments.

## Tests

- Test behavior through the public interface.
- Show that a regression check catches the bug.
- Name a test after the behavior it protects.
- Fake the boundary, not the code.
- Never weaken a test to make it pass.
- Keep tests deterministic.

## Dependencies and structure

- Keep things that change together close together.
- Make imports point one way.
- Read config and secrets from the environment, never from source.
