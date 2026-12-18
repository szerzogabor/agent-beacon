/**
 * oaw-trust-sdk.js — Reusable Open Agentic Web (MVP Spec 0.3) Trust & Conformance SDK.
 *
 * Zero dependencies. Runs identically in modern browsers and Node.js 20+.
 * Designed for the Open Agentic Web community to audit manifests, score peer safety,
 * and generate spec-conformant peer linking configurations (allowed_peers, links.json,
 * and HOCON link_labels).
 *
 * License: MIT
 */

export const SDK_VERSION = "1.0.0";
export const SPEC_PROFILE = "Open Agentic Web MVP 0.3";

/**
 * Curated directory of Open Agentic Web sites with verified manifest metadata.
 * Includes reference examples modeled on Cognizant AI Lab's Marrow Point ecosystem
 * plus real-world open agentic web verticals.
 */
export const CURATED_DIRECTORY = [
  {
    id: "agent-beacon",
    name: "AgentBeacon Directory & Auditor",
    origin: "https://agentbeacon.openagenticweb.example",
    networkName: "agent_beacon",
    networkUrl: "https://agentbeacon.openagenticweb.example/agent_beacon",
    frontAgent: "beacon_concierge",
    category: "Developer Tools",
    summary: "Open Agentic Web directory, live Spec 0.3 trust & conformance auditor, and peer-linking workbench.",
    tags: ["directory", "trust", "auditor", "peer-linking", "nanda"],
    actions: [
      "get_directory_state",
      "search_sites",
      "inspect_site",
      "manage_peer_bundle",
      "publish_directory_listing",
      "export_integration_pack"
    ],
    peerPolicyMode: "closed",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "agent_beacon",
        front_man: "beacon_concierge",
        hocon: "agent_beacon.hocon",
        network_json: "agent_beacon.network.json"
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: [],
      peer_policy: { mode: "closed", deny_origins: [], note: "Only contacts visitor-approved peer sites." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "agent_beacon", front_man: "beacon_concierge", aliases: ["agent_beacon"], url: "agent_beacon" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: [
          "get_directory_state",
          "search_sites",
          "inspect_site",
          "manage_peer_bundle",
          "publish_directory_listing",
          "export_integration_pack"
        ]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 12, agent_count: 4, cruse: true }
  },
  {
    id: "little-oven-pizza",
    name: "Little Oven Pizza",
    origin: "https://pizza.marrowpoint.example",
    networkName: "little_oven_pizza",
    networkUrl: "https://pizza.marrowpoint.example/little_oven_pizza",
    frontAgent: "little_oven_assistant",
    category: "Food & Commerce",
    summary: "Reference agentic restaurant with allergen lookup, cart management, confirmation-gated demo ordering, and local neighbor linking.",
    tags: ["food", "commerce", "allergens", "cart", "reference"],
    actions: ["get_restaurant_state", "add_to_cart", "set_cart_quantities", "place_demo_order"],
    peerPolicyMode: "closed",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "little_oven_pizza",
        front_man: "little_oven_assistant",
        hocon: "little_oven_pizza.hocon",
        network_json: "little_oven_pizza.network.json"
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: ["https://guesthouse.marrowpoint.example", "https://harbor.marrowpoint.example"],
      peer_policy: { mode: "closed", deny_origins: [], note: "Calls only approved Marrow Point neighbors." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "little_oven_pizza", front_man: "little_oven_assistant", aliases: ["little_oven_pizza"], url: "little_oven_pizza" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: ["get_restaurant_state", "add_to_cart", "set_cart_quantities", "place_demo_order"]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 12, agent_count: 1, cruse: true }
  },
  {
    id: "tidewhistle-guesthouse",
    name: "Tidewhistle Guesthouse",
    origin: "https://guesthouse.marrowpoint.example",
    networkName: "tidewhistle_guesthouse",
    networkUrl: "https://guesthouse.marrowpoint.example/tidewhistle_guesthouse",
    frontAgent: "tidewhistle_host",
    category: "Travel & Hospitality",
    summary: "Coastal guesthouse agent offering live room availability checks, seasonal rate quotes, and confirmation-gated stay reservations.",
    tags: ["travel", "lodging", "booking", "hospitality"],
    actions: ["get_rooms_state", "check_availability", "reserve_demo_stay"],
    peerPolicyMode: "closed",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "tidewhistle_guesthouse",
        front_man: "tidewhistle_host",
        hocon: "tidewhistle_guesthouse.hocon",
        network_json: "tidewhistle_guesthouse.network.json"
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: ["https://harbor.marrowpoint.example"],
      peer_policy: { mode: "closed", deny_origins: [], note: "Strict allowlist of coastal tourism partners." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "tidewhistle_guesthouse", front_man: "tidewhistle_host", aliases: ["tidewhistle_guesthouse"], url: "tidewhistle_guesthouse" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: ["get_rooms_state", "check_availability", "reserve_demo_stay"]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 10, agent_count: 2, cruse: true }
  },
  {
    id: "marrow-harbor-tours",
    name: "Marrow Point Harbor Tours",
    origin: "https://harbor.marrowpoint.example",
    networkName: "marrow_point_harbor_tours",
    networkUrl: "https://harbor.marrowpoint.example/marrow_point_harbor_tours",
    frontAgent: "harbor_skipper",
    category: "Travel & Hospitality",
    summary: "Boat trip and seal-watching tour agent with tide-window scheduling, passenger capacity checks, and ticket booking.",
    tags: ["tours", "boats", "travel", "scheduling"],
    actions: ["get_tour_schedule", "quote_charter", "book_tour_seats"],
    peerPolicyMode: "closed",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "marrow_point_harbor_tours",
        front_man: "harbor_skipper",
        hocon: "marrow_point_harbor_tours.hocon",
        network_json: "marrow_point_harbor_tours.network.json"
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: ["https://guesthouse.marrowpoint.example", "https://pizza.marrowpoint.example"],
      peer_policy: { mode: "closed", deny_origins: [], note: "Links only to verified Marrow Point businesses." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "marrow_point_harbor_tours", front_man: "harbor_skipper", aliases: ["harbor_tours"], url: "marrow_point_harbor_tours" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: ["get_tour_schedule", "quote_charter", "book_tour_seats"]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 10, agent_count: 2, cruse: true }
  },
  {
    id: "civic-transit-hub",
    name: "CivicTransit Open Mobility",
    origin: "https://transit.civicmesh.example",
    networkName: "civic_transit",
    networkUrl: "https://transit.civicmesh.example/civic_transit",
    frontAgent: "mobility_planner",
    category: "Public Services",
    summary: "Municipal transit & bike-share agent network providing multimodal route comparison, accessibility alerts, and fare estimates.",
    tags: ["transit", "public", "routing", "accessibility"],
    actions: ["get_routes", "check_service_alerts", "estimate_fare"],
    peerPolicyMode: "closed",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "civic_transit",
        front_man: "mobility_planner",
        hocon: "civic_transit.hocon",
        network_json: "civic_transit.network.json"
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: [],
      peer_policy: { mode: "closed", deny_origins: [], note: "Read-only public transit data; zero unapproved peers." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "civic_transit", front_man: "mobility_planner", aliases: ["civic_transit"], url: "civic_transit" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: ["get_routes", "check_service_alerts", "estimate_fare"]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 8, agent_count: 3, cruse: true }
  },
  {
    id: "open-grant-finder",
    name: "OpenGrant Research Navigator",
    origin: "https://grants.openscience.example",
    networkName: "open_grant_navigator",
    networkUrl: "https://grants.openscience.example/open_grant_navigator",
    frontAgent: "grant_advisor",
    category: "Open Science",
    summary: "Helps academic researchers match open funding calls, check EU/US eligibility rules, and assemble structured proposal checklists.",
    tags: ["science", "grants", "research", "eu", "eligibility"],
    actions: ["list_open_calls", "check_eligibility", "save_shortlist"],
    peerPolicyMode: "closed",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "open_grant_navigator",
        front_man: "grant_advisor",
        hocon: "open_grant_navigator.hocon",
        network_json: "open_grant_navigator.network.json"
      }],
      llm_router: { base_url: "https://openrouter.ai/api/v1", mock: false, byok_router: "https://openrouter.ai/api/v1" },
      allowed_peers: ["https://datasets.openscience.example"],
      peer_policy: { mode: "closed", deny_origins: [], note: "Links only to verified open science repositories." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "open_grant_navigator", front_man: "grant_advisor", aliases: ["grant_advisor"], url: "open_grant_navigator" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: ["list_open_calls", "check_eligibility", "save_shortlist"]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 12, agent_count: 3, cruse: true }
  },
  {
    id: "ledger-compare-open",
    name: "FeeScope Invoice Comparator",
    origin: "https://feescope.fintech.example",
    networkName: "feescope_comparator",
    networkUrl: "https://feescope.fintech.example/feescope_comparator",
    frontAgent: "fee_analyst",
    category: "Finance & Ops",
    summary: "Compares cross-border wire fees, FX spreads, and SaaS pricing tiers locally in-browser without uploading sensitive invoices.",
    tags: ["finance", "fx", "privacy", "local-first"],
    actions: ["get_rate_table", "compare_providers", "export_comparison"],
    peerPolicyMode: "open",
    byokSupported: true,
    corsVerified: true,
    manifest: {
      networks: [{
        name: "feescope_comparator",
        front_man: "fee_analyst",
        hocon: "feescope_comparator.hocon",
        network_json: "feescope_comparator.network.json"
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: [],
      peer_policy: { mode: "open", deny_origins: [], note: "Permits visitor-supplied peer URLs; review carefully before linking." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: "feescope_comparator", front_man: "fee_analyst", aliases: ["feescope"], url: "feescope_comparator" }],
        imports: []
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: {
        version: 1,
        module: "./site-actions.js",
        bridge: "./bridge/action-bridge.html",
        agentTools: ["get_rate_table", "compare_providers", "export_comparison"]
      }
    },
    networkMeta: { model_name: "alibaba/qwen3.8-flash", max_steps: 10, agent_count: 2, cruse: false }
  },
  {
    id: "legacy-bot-demo",
    name: "QuickShop Beta (Incomplete Spec)",
    origin: "https://beta.quickshop.example",
    networkName: "quickshop_beta",
    networkUrl: "https://beta.quickshop.example/quickshop_beta",
    frontAgent: "shop_bot",
    category: "Food & Commerce",
    summary: "Example of an early-stage site missing peer_policy, bridge metadata, and BYOK flags — useful for testing trust warnings.",
    tags: ["example", "warning", "incomplete"],
    actions: ["browse_catalog"],
    peerPolicyMode: "missing",
    byokSupported: false,
    corsVerified: false,
    manifest: {
      networks: [{
        name: "quickshop_beta",
        front_man: "shop_bot",
        network_json: "quickshop_beta.network.json"
      }],
      llm_router: { mock: true },
      deployment: { mode: "static", self_contained_runtime: false, direct_byok: false },
      actions: { version: 1, module: "./site-actions.js", agentTools: ["browse_catalog"] }
    },
    networkMeta: { model_name: "mock-1", max_steps: 30, agent_count: 1, cruse: false }
  }
];

/**
 * Audit an Open Agentic Web manifest + optional resolved network object.
 * Deterministic, pure function (zero network calls).
 *
 * @param {object} manifest - Parsed agent-manifest.json object.
 * @param {object|null} network - Optional parsed .network.json or networkMeta object.
 * @param {object} context - Optional { url, corsVerified } metadata.
 * @returns {object} Detailed trust & conformance report with 0-100 score.
 */
export function auditManifest(manifest, network = null, context = {}) {
  const findings = [];
  const recommendations = [];

  if (!manifest || typeof manifest !== "object") {
    return {
      score: 0,
      grade: "F",
      status: "fail",
      specProfile: SPEC_PROFILE,
      auditedAt: new Date().toISOString(),
      targetUrl: context.url || null,
      dimensions: {},
      findings: [{ severity: "fail", dimension: "manifest", message: "Manifest is missing or not valid JSON." }],
      recommendations: ["Publish a valid agent-manifest.json at the root of your Open Agentic Website."]
    };
  }

  // 1. Manifest Validity (20 pts)
  let manifestPts = 0;
  const networks = Array.isArray(manifest.networks) ? manifest.networks : [];
  const primaryNet = networks[0] || null;
  if (networks.length > 0 && primaryNet?.name && primaryNet?.front_man) {
    manifestPts += 14;
    findings.push({ severity: "pass", dimension: "manifest", message: `Declares primary network "${primaryNet.name}" with front agent "${primaryNet.front_man}".` });
  } else {
    findings.push({ severity: "fail", dimension: "manifest", message: "Manifest missing required networks[0].name or front_man." });
    recommendations.push("Define at least one network with name and front_man in agent-manifest.json.");
  }
  if (primaryNet?.network_json || primaryNet?.hocon) {
    manifestPts += 6;
    findings.push({ severity: "pass", dimension: "manifest", message: `Points to portable definition (${primaryNet.network_json || primaryNet.hocon}).` });
  } else {
    findings.push({ severity: "warn", dimension: "manifest", message: "No network_json or hocon reference found in primary network." });
    recommendations.push("Run build_network.mjs to generate and link a resolved .network.json artifact.");
  }

  // 2. Portable Network (20 pts)
  let networkPts = 0;
  const modelName = network?.llm_config?.model_name || network?.model_name || null;
  const maxSteps = network?.max_steps ?? null;
  if (network) {
    if (modelName && modelName !== "mock-1") {
      networkPts += 12;
      findings.push({ severity: "pass", dimension: "network", message: `Uses concrete default model "${modelName}" (not placeholder mock-1).` });
    } else {
      networkPts += 4;
      findings.push({ severity: "warn", dimension: "network", message: `Model is missing or placeholder ("${modelName || "none"}").
` });
      recommendations.push("Set llm_config.model_name to a real model supported by your default router.");
    }
    if (typeof maxSteps === "number" && maxSteps > 0 && maxSteps <= 20) {
      networkPts += 8;
      findings.push({ severity: "pass", dimension: "network", message: `Execution loop bounded to max_steps=${maxSteps}.` });
    } else {
      networkPts += 2;
      findings.push({ severity: "warn", dimension: "network", message: `max_steps is unbounded or high (${maxSteps ?? "unset"}).
` });
      recommendations.push("Bound max_steps (e.g. 8-12) to protect visitor inference budgets.");
    }
  } else {
    networkPts += 8;
    findings.push({ severity: "warn", dimension: "network", message: "Resolved network JSON not inspected; partial credit awarded from manifest." });
  }

  // 3. Peer Policy Safety (20 pts)
  let peerPts = 0;
  const policyMode = manifest.peer_policy?.mode;
  if (policyMode === "closed") {
    peerPts += 16;
    findings.push({ severity: "pass", dimension: "peer_policy", message: 'Peer policy is "closed" (strictly limited to explicit allowed_peers).' });
  } else if (policyMode === "open") {
    peerPts += 9;
    findings.push({ severity: "warn", dimension: "peer_policy", message: 'Peer policy is "open" — allows contacting arbitrary visitor-supplied peer origins.' });
    recommendations.push('Switch peer_policy.mode to "closed" with an explicit allowed_peers list for stronger trust boundaries.');
  } else {
    findings.push({ severity: "fail", dimension: "peer_policy", message: "Missing peer_policy.mode declaration." });
    recommendations.push('Add peer_policy: { mode: "closed", deny_origins: [] } to agent-manifest.json.');
  }
  if (Array.isArray(manifest.allowed_peers)) {
    peerPts += 4;
  } else {
    recommendations.push("Declare an allowed_peers array (even if empty []) in agent-manifest.json.");
  }

  // 4. Action Guardrails (15 pts)
  let actionPts = 0;
  const actions = manifest.actions || null;
  if (actions?.module && Array.isArray(actions.agentTools) && actions.agentTools.length > 0) {
    actionPts += 9;
    findings.push({ severity: "pass", dimension: "actions", message: `Declares ${actions.agentTools.length} explicit site action(s) via ${actions.module}.` });
  } else {
    findings.push({ severity: "warn", dimension: "actions", message: "No site actions module or agentTools declared." });
    recommendations.push("Expose page operations through site-actions.js and list them in actions.agentTools.");
  }
  if (actions?.bridge) {
    actionPts += 6;
    findings.push({ severity: "pass", dimension: "actions", message: `Action bridge configured at ${actions.bridge}.` });
  } else {
    findings.push({ severity: "warn", dimension: "actions", message: "Missing actions.bridge (./bridge/action-bridge.html) for cross-site tool calls." });
    recommendations.push("Build bridge/action-bridge.html with build_network.mjs so partner sites can invoke exported tools safely.");
  }

  // 5. BYOK & Cost Transparency (15 pts)
  let byokPts = 0;
  const dep = manifest.deployment || {};
  if (dep.direct_byok === true) {
    byokPts += 8;
    findings.push({ severity: "pass", dimension: "byok", message: "Supports visitor Bring-Your-Own-Key (direct_byok: true)." });
  } else {
    findings.push({ severity: "fail", dimension: "byok", message: "direct_byok is not enabled; visitors cannot control their own LLM provider/key." });
    recommendations.push("Enable deployment.direct_byok: true and configure llm_router.byok_router.");
  }
  if (dep.self_contained_runtime === true) {
    byokPts += 4;
  } else {
    recommendations.push("Ship the self-contained browser runtime inside ./runtime/ and set self_contained_runtime: true.");
  }
  if (manifest.llm_router?.base_url && manifest.llm_router?.mock === false) {
    byokPts += 3;
  } else {
    findings.push({ severity: "warn", dimension: "byok", message: "llm_router is set to mock or missing base_url." });
  }

  // 6. Interoperability & Linking (10 pts)
  let interopPts = 0;
  if (manifest.linking?.protocol === "nsdeploy-link/v1" && Array.isArray(manifest.linking?.exports) && manifest.linking.exports.length > 0) {
    interopPts += 6;
    findings.push({ severity: "pass", dimension: "interop", message: "Exports nsdeploy-link/v1 peer linking metadata." });
  } else {
    findings.push({ severity: "warn", dimension: "interop", message: "Missing nsdeploy-link/v1 linking.exports metadata." });
    recommendations.push("Add linking.protocol = 'nsdeploy-link/v1' and export your front network.");
  }
  if (context.corsVerified === true) {
    interopPts += 4;
    findings.push({ severity: "pass", dimension: "interop", message: "Cross-origin browser fetch / CORS verified." });
  } else if (context.corsVerified === false) {
    findings.push({ severity: "warn", dimension: "interop", message: "CORS / cross-origin fetch not verified." });
    recommendations.push("Serve agent-manifest.json and .network.json with Access-Control-Allow-Origin: *.");
  } else {
    interopPts += 2;
  }

  const score = Math.max(0, Math.min(100, manifestPts + networkPts + peerPts + actionPts + byokPts + interopPts));
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 65 ? "C" : score >= 50 ? "D" : "F";
  const status = score >= 80 ? "verified" : score >= 60 ? "caution" : "fail";

  return {
    score,
    grade,
    status,
    specProfile: SPEC_PROFILE,
    auditedAt: new Date().toISOString(),
    targetUrl: context.url || null,
    dimensions: {
      manifest: { score: manifestPts, max: 20 },
      network: { score: networkPts, max: 20 },
      peer_policy: { score: peerPts, max: 20 },
      actions: { score: actionPts, max: 15 },
      byok: { score: byokPts, max: 15 },
      interop: { score: interopPts, max: 10 }
    },
    findings: findings.map(f => ({ ...f, message: f.message.trim() })),
    recommendations
  };
}

/**
 * Live-audit any Open Agentic Website URL by fetching its agent-manifest.json
 * (and primary .network.json if present) directly from the browser or Node.js.
 *
 * @param {string} rawUrl - Site root URL or direct URL to agent-manifest.json.
 * @param {Function} fetchImpl - Fetch implementation (defaults to globalThis.fetch).
 * @returns {Promise<object>} Result with { ok, url, manifest, network, report } or { ok: false, reason }.
 */
export async function auditSiteUrl(rawUrl, fetchImpl = globalThis.fetch) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { ok: false, reason: "Please provide a valid http:// or https:// URL." };
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: "URL could not be parsed. Include https:// or http://." };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, reason: "Only http:// and https:// URLs can be audited." };
  }

  const manifestUrl = parsed.pathname.endsWith("agent-manifest.json")
    ? parsed.href
    : new URL("agent-manifest.json", parsed.href.endsWith("/") ? parsed.href : parsed.href + "/").href;

  let res;
  try {
    res = await fetchImpl(manifestUrl, { mode: "cors", headers: { Accept: "application/json" } });
  } catch (err) {
    return {
      ok: false,
      reason: `Could not fetch ${manifestUrl}. The server may be unreachable or missing CORS headers (Access-Control-Allow-Origin: *).`,
      detail: String(err?.message || err)
    };
  }

  if (!res.ok) {
    return {
      ok: false,
      reason: `Fetching ${manifestUrl} returned HTTP ${res.status}.`,
      status: res.status
    };
  }

  let manifest;
  try {
    manifest = await res.json();
  } catch {
    return { ok: false, reason: `${manifestUrl} did not return valid JSON.` };
  }

  let network = null;
  const netFile = manifest?.networks?.[0]?.network_json;
  if (netFile) {
    try {
      const netUrl = new URL(netFile, manifestUrl).href;
      const netRes = await fetchImpl(netUrl, { mode: "cors", headers: { Accept: "application/json" } });
      if (netRes.ok) {
        network = await netRes.json();
      }
    } catch {
      network = null;
    }
  }

  const report = auditManifest(manifest, network, { url: manifestUrl, corsVerified: true });
  return { ok: true, url: manifestUrl, manifest, network, report };
}

/**
 * Generate ready-to-paste Open Agentic Web peer-linking configs from a list of peer sites.
 *
 * @param {Array<object>} peers - Array of { name, origin, networkUrl, networkName }.
 * @param {string} localNetworkName - Calling site's network name.
 * @returns {object} Generated allowed_peers, peer_policy, links_json, hocon_link_labels, hocon_tools.
 */
export function generatePeerLinks(peers, localNetworkName = "my_agent_site") {
  const safePeers = Array.isArray(peers) ? peers : [];
  const allowedPeers = Array.from(new Set(
    safePeers.map(p => {
      try {
        return new URL(p.origin || p.networkUrl).origin;
      } catch {
        return null;
      }
    }).filter(Boolean)
  )).sort();

  const linkLabels = {};
  const hoconTools = [];
  const networkBindings = {};

  for (const peer of safePeers) {
    if (!peer?.networkUrl) continue;
    linkLabels[peer.networkUrl] = peer.name || peer.networkName || peer.networkUrl;
    if (!hoconTools.includes(peer.networkUrl)) {
      hoconTools.push(peer.networkUrl);
    }
    if (peer.networkName) {
      networkBindings[peer.networkName] = peer.networkUrl;
    }
  }

  return {
    allowed_peers: allowedPeers,
    peer_policy: {
      mode: "closed",
      deny_origins: [],
      note: `Generated by AgentBeacon SDK v${SDK_VERSION}. Calls only verified peers after visitor consent.`
    },
    links_json: {
      version: 1,
      networks: {
        [localNetworkName]: networkBindings
      }
    },
    hocon_link_labels: linkLabels,
    hocon_tools: hoconTools
  };
}
