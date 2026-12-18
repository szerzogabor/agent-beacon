import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CURATED_DIRECTORY,
  auditManifest,
  auditSiteUrl,
  generatePeerLinks,
} from "../oaw-trust-sdk.js";
import { AgentBeaconPage } from "../app.js";
import { registerActions } from "../site-actions.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, "..");

test("oaw-trust-sdk: audits AgentBeacon's own real manifest & compiled network at 100/100 Grade A", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "agent-manifest.json"), "utf8"));
  const network = JSON.parse(fs.readFileSync(path.join(siteDir, "agent_beacon.network.json"), "utf8"));
  const report = auditManifest(manifest, network, {
    url: "https://agentbeacon.example/agent-manifest.json",
    corsVerified: true,
  });
  assert.equal(report.score, 100);
  assert.equal(report.grade, "A");
  assert.equal(report.status, "verified");
  assert.equal(report.recommendations.length, 0);
});

test("oaw-trust-sdk: flags incomplete manifest with low score and actionable recommendations", () => {
  const incomplete = CURATED_DIRECTORY.find(s => s.id === "legacy-bot-demo");
  const report = auditManifest(incomplete.manifest, incomplete.networkMeta, { corsVerified: false });
  assert.ok(report.score < 50, `Expected <50, got ${report.score}`);
  assert.equal(report.status, "fail");
  assert.ok(report.recommendations.length >= 3);
});

test("oaw-trust-sdk: handles invalid/null manifest safely", () => {
  const report = auditManifest(null);
  assert.equal(report.score, 0);
  assert.equal(report.grade, "F");
  assert.equal(report.status, "fail");
});

test("oaw-trust-sdk: auditSiteUrl parses live manifest & network via custom fetch", async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "agent-manifest.json"), "utf8"));
  const network = JSON.parse(fs.readFileSync(path.join(siteDir, "agent_beacon.network.json"), "utf8"));
  const mockFetch = async (url) => {
    if (url.endsWith("agent-manifest.json")) {
      return { ok: true, status: 200, json: async () => manifest };
    }
    if (url.endsWith("agent_beacon.network.json")) {
      return { ok: true, status: 200, json: async () => network };
    }
    return { ok: false, status: 404 };
  };
  const res = await auditSiteUrl("https://agentbeacon.example/", mockFetch);
  assert.equal(res.ok, true);
  assert.equal(res.report.score, 100);
  assert.equal(res.report.grade, "A");
});

test("oaw-trust-sdk: auditSiteUrl rejects non-http URLs cleanly", async () => {
  const res = await auditSiteUrl("javascript:alert(1)");
  assert.equal(res.ok, false);
  assert.match(res.reason, /Only http/);
});

test("oaw-trust-sdk: generatePeerLinks outputs valid closed peer_policy, links.json, and HOCON labels", () => {
  const peers = CURATED_DIRECTORY.slice(1, 3);
  const cfg = generatePeerLinks(peers, "travel_hub");
  assert.equal(cfg.peer_policy.mode, "closed");
  assert.equal(cfg.allowed_peers.length, 2);
  assert.equal(cfg.links_json.version, 1);
  assert.ok(cfg.links_json.networks.travel_hub.little_oven_pizza);
  assert.equal(cfg.hocon_tools.length, 2);
});

test("AgentBeaconPage: searchSites filters accurately and refuses invalid minScore", () => {
  const page = new AgentBeaconPage();
  const closedHigh = page.searchSites({ peerPolicy: "closed", minScore: 90 });
  assert.equal(closedHigh.ok, true);
  assert.ok(closedHigh.count >= 5);
  assert.ok(closedHigh.sites.every(s => s.peerPolicyMode === "closed" && s.trustScore >= 90));

  const bad = page.searchSites({ minScore: 150 });
  assert.equal(bad.ok, false);
  assert.equal(bad.field, "minScore");
});

test("AgentBeaconPage: managePeerBundle updates bundleVersion and regenerates config", () => {
  const page = new AgentBeaconPage();
  const v0 = page.bundleVersion;
  const addRes = page.managePeerBundle({ operation: "add", siteId: "civic-transit-hub" });
  assert.equal(addRes.ok, true);
  assert.equal(page.bundleVersion, v0 + 1);
  assert.ok(addRes.siteIds.includes("civic-transit-hub"));

  const bad = page.managePeerBundle({ operation: "add", siteId: "non-existent" });
  assert.equal(bad.ok, false);
  assert.equal(page.bundleVersion, v0 + 1);
});

test("AgentBeaconPage: publishListing enforces version check & validation without mutating on failure", () => {
  const page = new AgentBeaconPage();
  const countBefore = page.sites.length;

  const stale = page.publishListing({
    name: "Test Site",
    origin: "https://test.example.org",
    networkName: "test_net",
    frontAgent: "test_agent",
    category: "Developer Tools",
    summary: "A valid summary for a test Open Agentic Website.",
    peerPolicyMode: "closed",
    directoryVersion: 999,
  });
  assert.equal(stale.ok, false);
  assert.equal(stale.field, "directoryVersion");
  assert.equal(page.sites.length, countBefore);

  const okRes = page.publishListing({
    name: "Alpine Trail Planner",
    origin: "https://trails.example.org",
    networkName: "alpine_trails",
    frontAgent: "trail_guide",
    category: "Travel & Hospitality",
    summary: "Helps hikers plan alpine routes and check hut availability.",
    peerPolicyMode: "closed",
    directoryVersion: page.directoryVersion,
  });
  assert.equal(okRes.ok, true);
  assert.equal(page.sites.length, countBefore + 1);
  assert.equal(okRes.listing.trustScore, 100);
});

test("AgentBeaconPage: exportIntegrationPack enforces bundleVersion and non-empty bundle", () => {
  const page = new AgentBeaconPage();
  const okRes = page.exportIntegrationPack({ bundleVersion: page.bundleVersion, format: "json" });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.pack.peers.length, 2);

  page.managePeerBundle({ operation: "clear" });
  const emptyRes = page.exportIntegrationPack({ bundleVersion: page.bundleVersion, format: "json" });
  assert.equal(emptyRes.ok, false);
  assert.equal(emptyRes.field, "peerBundle");
});

test("site-actions.js: registers all 6 tools declared in agent-manifest.json", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "agent-manifest.json"), "utf8"));
  const registered = [];
  registerActions({ register: (def) => registered.push(def) });
  const names = registered.map(r => r.name);
  assert.deepEqual(names, manifest.actions.agentTools);
  assert.equal(registered.filter(r => r.effect === "irreversible").length, 2);
});
