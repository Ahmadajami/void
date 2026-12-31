# VOID authentication · Backend agent prompt

> You are implementing the authentication backend in `/home/xxskullxx/Documents/void`. Read this file and the linked step briefs before editing. Implement the backend in dependency order. If assigned a single step, complete only that brief and its handoff. Work from the current checkout, preserve existing edits and report what you actually verified. No prior chat is required.

## Outcome

Provide reusable server operations for Club signup, Club and administrative login, persistent sessions, logout, role enforcement and Admin-assisted member recovery. Protect the existing dashboard. Leave page design and new form routes to the next agent. Backend completion does not mean users can sign in through a browser yet.

| Step | Assignment                                             | Requires                    | Deliverable                                               |
| ---- | ------------------------------------------------------ | --------------------------- | --------------------------------------------------------- |
| 01   | [Schema and migration](01-schema.md)                   | Current Drizzle history     | Five tables, role enum, reviewed SQL                      |
| 02   | [Shared contracts and credentials](02-contracts.md)    | Existing credential helpers | Zod factories, bilingual messages, password API           |
| 03   | [Sessions and rate limits](03-sessions.md)             | 01                          | Session persistence and shared throttling                 |
| 04   | [Signup, login and recovery](04-use-cases.md)          | 01–03                       | Transactional use cases and safe results                  |
| 05   | [SvelteKit integration and handoff](05-integration.md) | 01–04                       | Request identity, guards, cookies and protected dashboard |
| 06   | [Server hooks](06-server-hooks.md)                     | 05                          | Localized request handling and area authorization         |
| 07   | [Sliding sessions](07-sliding-sessions.md)             | 06                          | Idle deadlines, absolute limits and session replacement   |

For a fresh agent assigned one step, read the shared rules below, verify its prerequisites in source and follow the linked brief. If a prerequisite is missing, report the missing export or migration precisely. Do not invent a parallel implementation or temporary data. Coordinate shared files such as the project map and package manifest before simultaneous edits.

## Start here

1. Run `git status --short`. Read [AGENTS.md](../../../AGENTS.md), the [project map](../../../PROJECT_STRUCTURE.md), [architecture](../../../.agents/rules/architecture.md), [imports](../../../.agents/rules/imports.md) and all task-specific rules. Use the installed SvelteKit 3 API, Svelte MCP for Svelte work, and VOID's `#lib` imports.
2. Run `graphify query "authentication sessions operator access"` in VOID. For the reference project, run `(cd /home/xxskullxx/Documents/new-abq && graphify query "loginUser createSession validateSession authorize")`. Use RTK to read the relevant source below. Treat that checkout as read-only.
3. Under the reference project's `src/`, inspect `lib/server/models/{auth,session}/` for BL/CRUD separation, `lib/server/security.ts` for token handling, `lib/server/services/rate-limit.ts` for independent budgets, and `hooks.server.ts` plus `routes/(app)/(auth)/login/+page.server.ts` for request flow. Exclude facility memberships, invitations, Redis, analytics, phone numbers in URLs and credential logging. Follow [VOID's session policy](03-sessions.md#sessions) for inactivity and absolute deadlines.

## Decisions that apply to every step

- The approved role model supersedes Owner/Staff, operators and individual grants in older documents, static previews and helpers. Each user has exactly one database role. Public signup creates only `user`. The first Admin is a separate owner-approved operational decision. Never promote the first signup.
- `user` signs in by phone and accesses their own Club profile. `manager` and `admin` sign in by username and access the dashboard. Only `admin` can issue member recovery links. No user-management UI, role editor, operational permissions, loyalty features or external messaging in this assignment.
- Follow `route → feature.bl.ts → feature.crud.ts → PostgreSQL`. Keep authority in the trusted request context. Pass narrow validated data separately. Business logic owns transactions. CRUD uses the existing `DbClient` and `Tx` types and explicit columns. Use typed domain errors and localized transport responses. Keep raw rows, credentials, tokens and database errors out of page data, action failures and logs.
- Do not create or rewrite tests, test dependencies, seed data, mock accounts, bootstrap commands or initialization scripts. Preserve pre-existing work, including untracked files. Do not run the legacy Owner command. Flag incompatible scripts and checks in the handoff. Do not connect to live data, apply migrations, provision accounts or deploy.
- No new Svelte components, auth pages or public API endpoints. The existing dashboard server guard is in scope. Keep public browsing and guest ordering independent of identity.

## Completion rules

For each completed step, review the diff and new files, run relevant existing checks and update the project map for shared module changes. Run `graphify update .` after structural code changes. Report any pre-existing failures separately with focused checks. Do not mark a database or browser scenario verified without running it.

Return the completed step numbers, changed paths, exported contracts, commands and results, outstanding approvals and the next brief. For the full backend, include the route handoff described in Step 05.
