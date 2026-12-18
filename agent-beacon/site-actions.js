/**
 * site-actions.js — Registers AgentBeacon's operations with the Open Agentic Web browser runtime.
 *
 * Referenced by agent-manifest.json ("actions.module": "./site-actions.js").
 * Every tool wraps a method on App.page so the AI assistant and the human UI
 * share identical validation, state versioning, and confirmation guardrails.
 */
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_directory_state",
      description: "Read the full AgentBeacon directory catalog, trust scores, current Peer Integration Bundle (with bundleVersion and directoryVersion), generated linking configs, and latest audit report. Call this before answering questions about sites, scores, or versions.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    });

    actions.register({
      name: "search_sites",
      description: "Filter the AgentBeacon directory by keyword query, category, peerPolicy ('closed', 'open', or 'all'), and minimum trust score (0-100).",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Keyword to match against site name, tags, actions, or summary." },
          category: { type: "string", description: "Category name or 'all'." },
          peerPolicy: { type: "string", enum: ["all", "closed", "open", "missing"], description: "Filter by peer_policy.mode." },
          minScore: { type: "number", minimum: 0, maximum: 100, description: "Minimum trust score (0-100)." },
        },
        additionalProperties: false,
      },
      execute: (args) => App.page.searchSites(args || {}),
    });

    actions.register({
      name: "inspect_site",
      description: "Run the Open Agentic Web MVP 0.3 Trust & Conformance Auditor on either a catalog site (by siteId) or any live public Open Agentic Website (by url). Returns a 0-100 score across 6 dimensions with findings and recommendations.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          siteId: { type: "string", description: "Catalog site id (e.g. 'little-oven-pizza')." },
          url: { type: "string", description: "Live http:// or https:// site root or agent-manifest.json URL." },
        },
        additionalProperties: false,
      },
      execute: (args) => App.page.inspectSite(args || {}),
    });

    actions.register({
      name: "manage_peer_bundle",
      description: "Add or remove a directory site in the visitor's Peer Integration Bundle, clear the bundle, or rename the localNetworkName. Immediately regenerates allowed_peers, links.json, and HOCON link_labels.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {
          operation: { type: "string", enum: ["add", "remove", "clear", "rename"] },
          siteId: { type: "string", description: "Required for add or remove." },
          localNetworkName: { type: "string", description: "Optional local network name for links.json." },
        },
        required: ["operation"],
        additionalProperties: false,
      },
      execute: (args) => App.page.managePeerBundle(args || {}),
    });

    actions.register({
      name: "publish_directory_listing",
      description: "Publish a new Open Agentic Website entry into the visitor's local AgentBeacon directory. Irreversible: requires visitor confirmation and current directoryVersion from get_directory_state.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string" },
          origin: { type: "string" },
          networkName: { type: "string" },
          frontAgent: { type: "string" },
          category: { type: "string" },
          summary: { type: "string" },
          peerPolicyMode: { type: "string", enum: ["closed", "open"] },
          directoryVersion: { type: "integer" },
        },
        required: ["name", "origin", "networkName", "frontAgent", "category", "summary", "directoryVersion"],
        additionalProperties: false,
      },
      execute: (args) => App.page.publishListing(args || {}),
    });

    actions.register({
      name: "export_integration_pack",
      description: "Generate and download a verified peer-integration-pack.json containing allowed_peers, links.json, HOCON link_labels, and trust audit proofs for the current Peer Bundle. Irreversible: requires visitor confirmation and current bundleVersion.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          bundleVersion: { type: "integer" },
          format: { type: "string", enum: ["json"] },
        },
        required: ["bundleVersion"],
        additionalProperties: false,
      },
      execute: (args) => App.page.exportIntegrationPack(args || {}),
    });
  }
}

export function registerActions(actions) {
  SiteActions.registerActions(actions);
}
