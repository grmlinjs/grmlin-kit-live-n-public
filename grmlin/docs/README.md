# Grmlin docs

Grmlin's documentation lives online at **https://docs.grmlin.org**: every guide, tutorial and
reference page, kept up to date with the code. This file is the directory: find the page you
need, then open it.

> [!TIP]
> **For AI assistants:** every page is also plain markdown at the same address plus `.md`
> (for example `https://docs.grmlin.org/modules.md`). `https://docs.grmlin.org/llms.txt` lists
> every page in one line each, and `https://docs.grmlin.org/llms-full.txt` holds all of it in one file.
> Read the page for the task before changing code, and follow `AGENTS.md` in the project root.

## Start here

| Page | Read it to learn |
| --- | --- |
| [Overview](https://docs.grmlin.org/overview) | What Grmlin is, the words we use, how a request travels, what's built |
| [Local setup](https://docs.grmlin.org/local-setup) | Running it on your machine, every script, test accounts, demo data |
| [Project layout](https://docs.grmlin.org/project-layout) | Every folder, the import rules, where new code goes |
| [Configuration](https://docs.grmlin.org/configuration) | Every key of `grmlin.config.ts` and every environment variable |
| [Project rules](https://docs.grmlin.org/rules) | The rules every change follows, and why (the short list is `AGENTS.md`) |

## Build features

| Page | Read it to learn |
| --- | --- |
| [Modules](https://docs.grmlin.org/modules) | One feature in one folder: how modules work and how to build one (`bun run grm:make`) |
| [Built-in modules](https://docs.grmlin.org/built-in-modules) | Team, billing, sites, support, waitlist, uploads, blog, changelog and docs, one by one |
| [Auth and security](https://docs.grmlin.org/auth-and-security) | Sign-in, sessions, two-factor, platform admins, "log in as", rate limits, the audit log, "download my data" and "delete my account" |
| [Spaces and roles](https://docs.grmlin.org/spaces-and-roles) | Spaces (your customers), members, guests, roles, permissions, keeping data apart |
| [API](https://docs.grmlin.org/api) | The `/api` layer, endpoint helpers, API keys, OpenAPI |
| [Database](https://docs.grmlin.org/database) | Neon, Drizzle, every table, migrations, seeding |
| [Billing](https://docs.grmlin.org/billing) | Plans, checkout, the billing portal, webhooks |
| [Studio](https://docs.grmlin.org/studio) | Studio, your back office |
| [Email, cron, storage, monitoring](https://docs.grmlin.org/email-cron-storage-monitoring) | Sending email, scheduled jobs, file storage, error reporting |
| [Website and content](https://docs.grmlin.org/website-and-content) | The marketing website, SEO, growth tools, the blog, docs and legal pages |

## Ship it

| Page | Read it to learn |
| --- | --- |
| [Deployment](https://docs.grmlin.org/deployment) | Modes, targets, building and deploying, the production checklist |
| [Testing and quality](https://docs.grmlin.org/testing-and-quality) | Tests, checks, the coding patterns, the before-you-commit checklist |

## I want to…

| …do this | Go to |
| --- | --- |
| Run the project for the first time | [Local setup](https://docs.grmlin.org/local-setup) |
| Add a feature (pages, API, tables) | [Modules](https://docs.grmlin.org/modules) → "How to build a new module" |
| Remove a feature I don't need | `bun run grm:scrap <id>` (see `AGENTS.md` → "Removing a feature") |
| Add a permission or a role | [Spaces and roles](https://docs.grmlin.org/spaces-and-roles) |
| Add an API endpoint | [Modules](https://docs.grmlin.org/modules) (module endpoint) or [API](https://docs.grmlin.org/api) (core endpoint) |
| Add a database table or column | [Database](https://docs.grmlin.org/database) |
| Send an email, or run something every night | [Email, cron, storage, monitoring](https://docs.grmlin.org/email-cron-storage-monitoring) |
| Write docs for my own product | `app/modules/docs/README.md` (the in-app docs) |
| Change the website, write a blog post | [Website and content](https://docs.grmlin.org/website-and-content) |
| Let another program call the API | [API](https://docs.grmlin.org/api) → API keys |
| Put it online | [Deployment](https://docs.grmlin.org/deployment) |
| Know what to check before committing | [Testing and quality](https://docs.grmlin.org/testing-and-quality) |

Code comments point at these pages, for example `docs.grmlin.org/modules §6` is section 6 of the
Modules page.
