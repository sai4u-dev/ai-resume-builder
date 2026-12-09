# Contributing to ResumeAI

Thanks for your interest in contributing. This guide keeps changes easy to review and safe to ship.

## Getting started

1. Fork the repository and clone your fork.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a branch:
   ```bash
   git checkout -b fix/short-description
   ```

## Development workflow

- Run the app locally with `npm run dev`.
- Keep changes focused. Small pull requests are easier to review.
- Preserve existing behavior unless the change is a bug fix.
- Add or update tests when you change logic.

## Code style

- Use clear component and function names.
- Prefer small, reusable utilities over duplicated logic.
- Use PascalCase for React components and camelCase for functions/variables.
- Run formatting and linting before opening a PR:

```bash
npm run format
npm run lint
npm run test
npm run build
```

## Pull requests

Please include:

- A short description of the problem and solution.
- Screenshots for UI changes.
- Notes about testing performed.
- Any follow-up work that is intentionally out of scope.

## Reporting bugs

Open an issue with:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser/OS details
- Screenshots or logs when helpful

## Commit messages

Use clear, descriptive messages, for example:

- `fix: handle empty resume summary in ATS score`
- `test: add editor smoke tests`
- `docs: update setup instructions`
