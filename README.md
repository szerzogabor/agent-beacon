# AgentBeacon — Open Agentic Web Directory, Live Trust Auditor & Peer Workbench

**Entry for the Cognizant Open Agentic Web Challenge (2026–2027)**

AgentBeacon is a 100% browser-native, zero-backend **Open Agentic Website** (conforming to **Open Agentic Web MVP Spec 0.3**) that solves the ecosystem's discovery, trust verification, and safe peer-linking problem.

## What It Does

1. **Open Agentic Web Directory**: Search, filter, and compare published Open Agentic Websites by category, exposed site actions, peer policy mode (`closed` vs `open`), and deterministic Trust Score (0–100).
2. **Live Spec 0.3 Trust & Conformance Auditor**: Inspect any catalog site OR any live public `https://` Open Agentic Website directly in the browser (zero server proxy). Fetches `agent-manifest.json` and its resolved `.network.json`, verifies CORS, and scores 6 dimensions:
   - Manifest Validity (20 pts)
   - Portable Network (20 pts)
   - Peer Policy Safety (20 pts)
   - Action Guardrails (15 pts)
   - BYOK & Cost Transparency (15 pts)
   - Interoperability & Linking (10 pts)
3. **Peer Integration Workbench**: Select trusted peers and instantly generate copy-ready, spec-conformant `allowed_peers`, `links.json`, and HOCON `link_labels` / `tools` snippets — or export a verified `peer-integration-pack.json`.
4. **4-Agent Browser Runtime Concierge**: Powered by the official Open Agentic Web browser runtime (`agent_beacon.network.json`), featuring 4 specialized agents:
   - `beacon_concierge` (front agent)
   - `discovery_scout`
   - `trust_auditor`
   - `integration_architect`
   With 6 schema-validated site actions (`website_*`), including 2 version-checked, confirmation-gated irreversible actions.
5. **Reusable Open-Source Community Library (`agent-beacon/oaw-trust-sdk.js`)**: Zero-dependency ES module that runs in both browsers and Node.js 20+ so any Open Agentic Web builder can audit partner manifests and generate peer-link configs programmatically.

## Quick Start (Local)

```bash
# Serve with CORS headers (Node 20+ or any static HTTPS host like GitHub Pages / Vercel)
cd agent-beacon
python3 -m http.server 8080
# Open http://127.0.0.1:8080/
```

## Automated Tests & Official Conformance

```bash
# Run unit & integration tests (11/11 passing)
node --test agent-beacon/tests/agent-beacon.test.mjs
```

Verified **PASS** against Cognizant's official `conformance/check_site.mjs` (all published file checks + headless Chrome Stage 1 page checks including irreversible action confirmation dialogs).

## Using the Community Library (`oaw-trust-sdk.js`)

```js
import { auditSiteUrl, generatePeerLinks } from "./agent-beacon/oaw-trust-sdk.js";

const result = await auditSiteUrl("https://your-agentic-site.example/");
console.log(result.report.score, result.report.grade, result.report.recommendations);
```

## License

MIT (see `LICENSE`). Browser runtime in `agent-beacon/runtime/` carries its original license (`runtime/LICENSE.txt`).
