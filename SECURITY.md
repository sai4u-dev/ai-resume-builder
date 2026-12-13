# Security Policy

## Supported versions

The latest version on the `main` branch is supported with security fixes.

## Reporting a vulnerability

Please do not report security vulnerabilities in public issues.

Instead:

1. Use GitHub's private vulnerability reporting feature if it is enabled for this repository.
2. If private reporting is not available, contact the maintainers privately and include "SECURITY" in the subject.
3. Share enough detail to reproduce the issue (steps, impact, affected files, and any proof of concept).

## What to expect

- We will acknowledge the report as soon as possible.
- We will investigate and work on a fix.
- Please allow time for a fix before public disclosure.

## Security notes for contributors

- Never commit secrets, API keys, or production credentials.
- Use `.env` for local configuration and keep `.env.example` up to date.
- Validate and sanitize untrusted input in API handlers.


