# Devpost Submission Draft — Cognizant Open Agentic Web Challenge

- **Hackathon**: Open Agentic Web Challenge (Cognizant + MIT NANDA + Mozilla Otari + AWS)
- **URL**: https://cognizant-agenticweb.devpost.com/
- **Deadline**: January 11, 2027 @ 16:00 UTC (17:00 CET / Europe/Budapest)
- **Prize Pool**: $10,000 cash ($5,000 1st / $3,000 2nd / $2,000 3rd) + $2,750 Mozilla Otari credits

---

## Project Title
**AgentBeacon: Open Agentic Web Directory, Live Trust Auditor & Peer-Linking Workbench**

## Tagline
Discover Open Agentic Websites, audit live `agent-manifest.json` files against MVP Spec 0.3 in-browser, and generate safe peer-linking configs with a 4-agent concierge + reusable JS SDK.

## Built With
`JavaScript`, `HTML5`, `CSS3`, `Neuro SAN HOCON`, `Open Agentic Web Runtime`, `JSON Schema`, `CORS`, `Web Standards`, `Node.js`

## Project Description (Ready to Paste)

### Inspiration
As developers publish the first wave of Open Agentic Websites, a core infrastructure gap appears immediately: **how do users and agents discover conforming sites, verify whether a peer site enforces safe trust boundaries (`peer_policy`, BYOK, action guardrails, CORS), and wire up `allowed_peers`, `links.json`, and HOCON `link_labels` without hand-editing boilerplate?**

### What It Does
**AgentBeacon** is a 100% static, browser-native Open Agentic Website (MVP Spec 0.3) that combines three tools with a 4-agent browser runtime:
1. **Open Agentic Web Directory**: Search and filter conforming agentic websites by category, capabilities, exposed actions, peer policy mode (`closed` vs `open`), and deterministic Trust Score (0–100).
2. **Live Browser-Side Spec 0.3 Trust & Conformance Auditor**: Enter any public `https://` Open Agentic Website URL (or click **Self-Audit This Site**) to fetch its `agent-manifest.json` and resolved `.network.json` directly from your browser, verify CORS, and generate a 6-dimension Trust Scorecard (Manifest Validity, Portable Network, Peer Policy Safety, Action Guardrails, BYOK Transparency, Interoperability) with concrete remediation steps.
3. **Peer Integration Workbench**: Shortlist trusted peers and automatically generate copy-ready `allowed_peers`, `links.json`, and HOCON `link_labels` / `tools` snippets — or export a verified `peer-integration-pack.json`.
4. **4-Agent Browser Runtime**: Built on the official Open Agentic Web runtime (`beacon_concierge`, `discovery_scout`, `trust_auditor`, `integration_architect`) with 6 schema-validated site actions (`website_*`) and visitor-confirmed, version-checked irreversible actions.

### Community Tool Shared (Potential Impact)
We extracted the entire audit & peer-link generator into **`oaw-trust-sdk.js`**, a zero-dependency MIT-licensed ES module that works in both browsers and Node.js 20+. Any Open Agentic Web developer can import `auditSiteUrl`, `auditManifest`, and `generatePeerLinks` to verify partner sites before linking.

### How We Built It & Verification
- Pure standard open web technologies (ES modules, HTML5, CSS3) + official `runtime/` and `build_network.mjs`.
- 11/11 automated unit & integration tests passing (`node --test`).
- Passed Cognizant's official `conformance/check_site.mjs` Stage 1 check (all published file checks + headless Chrome browser execution & confirmation-dialog verification).

---

## 2-Minute Demo Video Script (For Gábor — Rules Require Entrant Explaining Live, Not AI Voice)
- **0:00–0:20**: Introduce AgentBeacon running live on HTTPS (GitHub Pages / Vercel). Show the KPI bar and Directory of Open Agentic Websites with Trust Scores.
- **0:20–0:50**: Click **Self-Audit This Site** in the Live Auditor — show it fetching `agent-manifest.json` and `agent_beacon.network.json` live and scoring **100/100 Grade A**. Then audit **QuickShop Beta** to show how missing `peer_policy` / BYOK flags are caught with actionable fixes.
- **0:50–1:20**: Add a site to the **Peer Integration Workbench** — show `allowed_peers`, `links.json`, and HOCON `link_labels` updating live, and click **Download peer-integration-pack.json**.
- **1:20–1:50**: Scroll to the **4-Agent Browser Runtime** section (`beacon_concierge`, `discovery_scout`, `trust_auditor`, `integration_architect`). Show a query (with your BYOK / free Mozilla Otari key) calling `website_get_directory_state` / `website_inspect_site` and triggering the visitor confirmation dialog before an irreversible action.
- **1:50–2:00**: Mention the reusable `oaw-trust-sdk.js` MIT library and wrap up!

---

## Manual Steps for Gábor to Deploy & Submit
1. **Host publicly on HTTPS (free, ~2 min)**: Approve pushing `/workspace/ai-hackathon/` to a new public GitHub repo (e.g. `szerzogabor/agent-beacon`) and enable **GitHub Pages** (or deploy `agent-beacon/` to Vercel) so the site is live on `https://`.
2. **Record & submit (~10 min)**: Record a <2-minute screen capture with your voice following the script above, upload to YouTube (Public), take 2–3 screenshots, and submit the form on https://cognizant-agenticweb.devpost.com/ before **Jan 11, 2027 17:00 CET**.

---

## Live Links
- **GitHub repo (MIT)**: https://github.com/szerzogabor/agent-beacon
- **Live Open Agentic Website (HTTPS, GitHub Pages)**: https://szerzogabor.github.io/agent-beacon/
- **Manifest**: https://szerzogabor.github.io/agent-beacon/agent-manifest.json
- **Network**: https://szerzogabor.github.io/agent-beacon/agent_beacon.network.json
