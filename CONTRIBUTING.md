# Contributing

Thank you for helping. Clinical accuracy comes first in this project.

## Reporting a problem

Open an issue describing the score, the inputs you used, the result you got and the result you expected, with a link to the publication that supports it.

## Adding or changing a score

1. Fork the repository and create a branch.
2. Implement the score as a pure function in `src/`, with the original reference in the comment and in the result.
3. Validate every input and throw `ScoreInputError` for out-of-range values.
4. Add tests in `test/`, including minimum, maximum, boundaries and at least one worked example with the arithmetic written out.
5. Run `npm test` and `npm run typecheck`.
6. Open a pull request. A dermatologist reviews the clinical content before merging.

## Rules

- No runtime dependencies.
- Do not reproduce copyrighted questionnaire text without the licence that allows it.
- Every clinical claim needs a citation.
