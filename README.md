# Parvinder Kaur — Dynamic Engineering Portfolio

Modern architectural developer portfolio designed with bold **Space Grotesk** typography, electric-orange interactive reveals, corner-handled code frames, and a **two-tier automated GitHub sync engine** that automatically surfaces new repositories, derived skills, and live deployments.

**Live Site:** [https://parvinder10.github.io/portfolio/](https://parvinder10.github.io/portfolio/)

---

## Automated GitHub Sync Architecture

1. **Scheduled & Triggered Build Sync (`scripts/sync_github.py` + `.github/workflows/deploy.yml`)**
   - Runs on every push, manual `workflow_dispatch`, and every 6 hours via GitHub Actions cron (`0 */6 * * *`).
   - Fetches `api.github.com/users/Parvinder10/repos`, auto-classifies repositories (`AI / ML & GenAI`, `Software Dev`, `Data & BI`, `QA / SDET`), aggregates unique repo languages and topics into the live skill cloud, reads optional `PORTFOLIO.json` manifests, commits `data/portfolio-data.json`, and deploys to GitHub Pages.
2. **Real-Time Client Sync (`js/github-sync.js`)**
   - Renders instantly from the pre-synced snapshot, then fetches GitHub REST API (`15m` cache or `↻ Sync GitHub` button) so brand-new repositories render live immediately after creation.

## Tech Stack

- Semantic HTML5, Architectural Grid CSS (`Space Grotesk`, `JetBrains Mono`)
- Modular ES6 JavaScript (`github-sync.js`, `main.js`)
- GSAP 3 + ScrollTrigger motion choreography
- Python 3.11 automated GitHub ingestion + GitHub Actions CI/CD -> GitHub Pages
