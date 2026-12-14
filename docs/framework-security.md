# Framework security maintenance

The project pins Next.js **16.5.1** in `package.json` and `package-lock.json`. The security planner selected this stable release to replace affected version 16.4.3. React and React DOM remain 19.3.1; Firebase remains 13.2.0. The existing webpack development/build commands, static production export, trailing slashes and unoptimized images continue to apply.

`experimental.agentUpgrade: "security"` explicitly selects the security policy for upgrade planning and reminders. It does not install dependencies automatically. Future advisories require a new reviewed update. The installed Next.js CLI manages its documentation and upgrade-reminder blocks in `AGENTS.md`; retain those generated blocks with the change so the checkout remains clean after development starts.

The same dependency audit identified `websocket-driver` 0.7.5 through Firebase's `faye-websocket` dependency. Updating it to 0.8.3 is within the parent's `>=0.5.1` range and changes the lockfile without an override or Firebase version change. Audit results must be checked again for each release; they describe known findings at the time of the check.

## Apply a future security update

1. Read `AGENTS.md` and the installed guides under `node_modules/next/dist/docs/`. Run `node node_modules/next/dist/bin/next upgrade --agent=security` to resolve a patched stable target and obtain the matching migration instructions.
2. Check the working tree, local/remote branches and open pull requests for equivalent work. Use a separate Git worktree under ignored `tmp/` when isolating the update. Keep local environment files ignored; never commit credentials or private content.
3. Install the exact resolved version with npm and review the manifest/lockfile diff. For a same-major upgrade, follow its prepared guide without running major-version codemods. Review any remaining audit findings individually and use compatible dependency updates where supported.
4. Confirm `node node_modules/next/dist/bin/next --version`, run the Node regression suites, TypeScript, the handbook checks and `npm run build`. Check the initial HTML, article navigation, admin gate/noindex metadata, public tools and Classic homepage. The Spark deployment serves the generated static files, with no Next.js runtime server on Hosting.
5. Publish the verified commit through the established `main` workflow once the release is authorized. Wait for its build and Hosting steps to succeed, then verify the live pages/assets and `/content-deployment.json`. See [automatic publishing](automatic-publishing.md). Restart local development after installing the updated lockfile.

References: [Next.js security release](https://nextjs.org/blog/november-2026-security-release), [Next.js 16.5.1 release](https://github.com/vercel/next.js/releases/tag/v16.5.1), [WebSocket driver advisory](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c).

## Verification on 14 December 2026

Next.js 16.5.1 installed and completed the production static build and TypeScript check. All 242 Node regression tests and all 32 loopback Firestore emulator tests passed. The dependency audit reported zero known vulnerabilities. Local development returned HTTP 200 for the Classic homepage, blog and gated/noindex admin routes; exported article HTML retained reading time and the table of contents.

The broad regression run exposed existing stale test fixtures on the pre-upgrade main branch. The test-only corrections support the page model's JSON import and current Messages navigation entry, and expect the existing salary range wording. They do not alter those features. The temporary emulator used the demo project and did not write production data.
