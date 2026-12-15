# Security Policy

## Supported versions

The latest stable release on `main` (the API `1.x` line) and the latest published version of `@goat-it/schemas` receive security fixes. Older releases are unsupported.

## Reporting a vulnerability

Do not open a public issue. Report privately through GitHub private vulnerability reporting:

https://github.com/antoinezanardi/goat-it-api/security/advisories/new

Include the affected version, the environment, a reproduction or proof of concept, and the impact. Do not include real credentials, personal data or production data.

## Response

We aim to acknowledge a report within 72 hours. After triage we share an assessment and a remediation plan; the timeline depends on severity and exploitability. Please keep the report private until a fix is released and coordinated disclosure is agreed.

## Scope

This policy covers the Goat It API and the `@goat-it/schemas` package in this repository. It does not cover the web applications, the [`goat-it-infra`](https://github.com/antoinezanardi/goat-it-infra) repository or third-party services; report those through the same private channel and we will route them.

## Out of scope

- Findings that require a compromised maintainer account, host or CI secret.
- Denial of service from a single client beyond the documented rate limits, unless it bypasses them.
- Missing security headers on non-API assets served by another repository.

## Disclosure

We publish a GitHub security advisory when a fix ships, with credit unless the reporter asks to stay anonymous. No bug bounty is offered.

Last reviewed: 2026-12-02.
