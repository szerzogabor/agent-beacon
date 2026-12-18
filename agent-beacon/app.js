/**
 * app.js — AgentBeacon core application state, UI controller, and exported App.page API.
 *
 * Both the human UI controls and the Open Agentic Web assistant (via site-actions.js)
 * call the exact same methods on App.page, guaranteeing a single source of truth and
 * consistent validation, version checks, and state updates.
 */
import {
  CURATED_DIRECTORY,
  SDK_VERSION,
  SPEC_PROFILE,
  auditManifest,
  auditSiteUrl,
  generatePeerLinks,
} from "./oaw-trust-sdk.js";

const STORAGE_KEY = "agentbeacon_state_v1";

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export class AgentBeaconPage {
  constructor() {
    this.sites = CURATED_DIRECTORY.map(site => ({
      ...clone(site),
      audit: auditManifest(site.manifest, site.networkMeta, {
        url: `${site.origin}/agent-manifest.json`,
        corsVerified: site.corsVerified,
      }),
      isCustom: false,
    }));
    this.peerBundleIds = ["little-oven-pizza", "tidewhistle-guesthouse"];
    this.localNetworkName = "my_agent_site";
    this.directoryVersion = 1;
    this.bundleVersion = 1;
    this.filters = { query: "", category: "all", peerPolicy: "all", minScore: 0 };
    this.latestAudit = this.sites[0].audit;
    this.latestAuditLabel = this.sites[0].name;
    this.publishedHistory = [];
    this.exportHistory = [];
    this.listeners = new Set();

    this._restoreFromStorage();
  }

  _restoreFromStorage() {
    if (typeof localStorage === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.customSites)) {
        for (const s of saved.customSites) {
          if (s?.id && !this.sites.some(x => x.id === s.id)) {
            this.sites.push(s);
          }
        }
      }
      if (Array.isArray(saved.peerBundleIds)) {
        this.peerBundleIds = saved.peerBundleIds.filter(id => this.sites.some(s => s.id === id));
      }
      if (typeof saved.localNetworkName === "string" && saved.localNetworkName.trim()) {
        this.localNetworkName = saved.localNetworkName.trim();
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  _persistToStorage() {
    if (typeof localStorage === "undefined") return;
    try {
      const customSites = this.sites.filter(s => s.isCustom);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        customSites,
        peerBundleIds: this.peerBundleIds,
        localNetworkName: this.localNetworkName,
      }));
    } catch {
      // Ignore storage quota issues
    }
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    this._persistToStorage();
    for (const fn of this.listeners) {
      try { fn(); } catch (err) { console.error("Listener error", err); }
    }
  }

  getCategories() {
    return Array.from(new Set(this.sites.map(s => s.category))).sort();
  }

  getBundlePeers() {
    return this.peerBundleIds
      .map(id => this.sites.find(s => s.id === id))
      .filter(Boolean);
  }

  getGeneratedConfig() {
    return generatePeerLinks(this.getBundlePeers(), this.localNetworkName);
  }

  /**
   * Read-only full page state snapshot for both UI and website_get_directory_state.
   */
  getState() {
    const verifiedCount = this.sites.filter(s => s.audit.score >= 80).length;
    const avgScore = Math.round(
      this.sites.reduce((acc, s) => acc + s.audit.score, 0) / Math.max(1, this.sites.length)
    );
    return {
      siteName: "AgentBeacon",
      specProfile: SPEC_PROFILE,
      sdkVersion: SDK_VERSION,
      today: new Date().toISOString(),
      directoryVersion: this.directoryVersion,
      bundleVersion: this.bundleVersion,
      localNetworkName: this.localNetworkName,
      stats: {
        totalSites: this.sites.length,
        verifiedSites: verifiedCount,
        averageTrustScore: avgScore,
        bundleSize: this.peerBundleIds.length,
      },
      categories: this.getCategories(),
      sites: this.sites.map(s => ({
        id: s.id,
        name: s.name,
        origin: s.origin,
        networkName: s.networkName,
        networkUrl: s.networkUrl,
        frontAgent: s.frontAgent,
        category: s.category,
        summary: s.summary,
        tags: s.tags,
        actions: s.actions,
        peerPolicyMode: s.peerPolicyMode,
        byokSupported: s.byokSupported,
        trustScore: s.audit.score,
        trustGrade: s.audit.grade,
        trustStatus: s.audit.status,
        isCustom: Boolean(s.isCustom),
      })),
      peerBundle: {
        version: this.bundleVersion,
        localNetworkName: this.localNetworkName,
        siteIds: [...this.peerBundleIds],
        generatedConfig: this.getGeneratedConfig(),
      },
      latestAudit: this.latestAudit ? {
        label: this.latestAuditLabel,
        ...clone(this.latestAudit),
      } : null,
      recentExports: this.exportHistory.slice(-3),
    };
  }

  /**
   * Read-only search & filter across directory sites.
   */
  searchSites({ query = "", category = "all", peerPolicy = "all", minScore = 0 } = {}) {
    const q = String(query || "").trim().toLowerCase();
    const cat = String(category || "all").trim();
    const pol = String(peerPolicy || "all").trim().toLowerCase();
    const min = Number.isFinite(Number(minScore)) ? Number(minScore) : 0;

    if (min < 0 || min > 100) {
      return { ok: false, reason: "minScore must be between 0 and 100.", field: "minScore" };
    }

    const matches = this.sites.filter(s => {
      if (cat !== "all" && s.category.toLowerCase() !== cat.toLowerCase()) return false;
      if (pol !== "all" && String(s.peerPolicyMode).toLowerCase() !== pol) return false;
      if (s.audit.score < min) return false;
      if (!q) return true;
      const haystack = [
        s.id, s.name, s.category, s.summary, s.frontAgent, s.networkName,
        ...(s.tags || []), ...(s.actions || []),
      ].join(" ").toLowerCase();
      return haystack.includes(q);
    });

    return {
      ok: true,
      count: matches.length,
      sites: matches.map(s => ({
        id: s.id,
        name: s.name,
        category: s.category,
        origin: s.origin,
        networkUrl: s.networkUrl,
        frontAgent: s.frontAgent,
        peerPolicyMode: s.peerPolicyMode,
        trustScore: s.audit.score,
        trustGrade: s.audit.grade,
        actions: s.actions,
        summary: s.summary,
      })),
    };
  }

  /**
   * Inspect either a catalog site by siteId OR a live Open Agentic Website by URL.
   */
  async inspectSite({ siteId = "", url = "" } = {}, fetchImpl = globalThis.fetch) {
    const cleanId = String(siteId || "").trim();
    const cleanUrl = String(url || "").trim();

    if (!cleanId && !cleanUrl) {
      return { ok: false, reason: "Provide either a directory siteId or a live http(s) URL to inspect.", field: "siteId" };
    }

    if (cleanId) {
      const site = this.sites.find(s => s.id === cleanId);
      if (!site) {
        return { ok: false, reason: `No directory site found with id "${cleanId}".`, field: "siteId" };
      }
      const report = auditManifest(site.manifest, site.networkMeta, {
        url: `${site.origin}/agent-manifest.json`,
        corsVerified: site.corsVerified,
      });
      this.latestAudit = report;
      this.latestAuditLabel = site.name;
      this._emit();
      return { ok: true, mode: "catalog", siteId: site.id, siteName: site.name, report };
    }

    const live = await auditSiteUrl(cleanUrl, fetchImpl);
    if (!live.ok) {
      return { ok: false, reason: live.reason, field: "url", detail: live.detail || null };
    }
    this.latestAudit = live.report;
    this.latestAuditLabel = live.manifest?.networks?.[0]?.name || cleanUrl;
    this._emit();
    return {
      ok: true,
      mode: "live",
      url: live.url,
      networkName: live.manifest?.networks?.[0]?.name || null,
      frontAgent: live.manifest?.networks?.[0]?.front_man || null,
      report: live.report,
    };
  }

  /**
   * Write operation: add/remove sites in the Peer Integration Bundle or set localNetworkName.
   */
  managePeerBundle({ operation, siteId = "", localNetworkName = "" } = {}) {
    if (localNetworkName && typeof localNetworkName === "string") {
      const cleanName = localNetworkName.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      if (!cleanName) {
        return { ok: false, reason: "localNetworkName must contain letters or numbers.", field: "localNetworkName" };
      }
      this.localNetworkName = cleanName;
      if (!operation || operation === "rename") {
        this.bundleVersion += 1;
        this._emit();
        return { ok: true, bundleVersion: this.bundleVersion, localNetworkName: this.localNetworkName, generatedConfig: this.getGeneratedConfig() };
      }
    }

    if (operation === "clear") {
      this.peerBundleIds = [];
      this.bundleVersion += 1;
      this._emit();
      return { ok: true, bundleVersion: this.bundleVersion, siteIds: [], generatedConfig: this.getGeneratedConfig() };
    }

    if (operation !== "add" && operation !== "remove") {
      return { ok: false, reason: 'operation must be "add", "remove", "clear", or "rename".', field: "operation" };
    }

    const site = this.sites.find(s => s.id === siteId);
    if (!site) {
      return { ok: false, reason: `Unknown siteId "${siteId}".`, field: "siteId" };
    }

    if (operation === "add") {
      if (!this.peerBundleIds.includes(site.id)) {
        this.peerBundleIds.push(site.id);
        this.bundleVersion += 1;
        this._emit();
      }
      return {
        ok: true,
        action: "added",
        siteId: site.id,
        siteName: site.name,
        trustScore: site.audit.score,
        warning: site.audit.score < 70 ? `Note: ${site.name} scored ${site.audit.score}/100. Review its trust findings before linking.` : null,
        bundleVersion: this.bundleVersion,
        siteIds: [...this.peerBundleIds],
        generatedConfig: this.getGeneratedConfig(),
      };
    }

    this.peerBundleIds = this.peerBundleIds.filter(id => id !== site.id);
    this.bundleVersion += 1;
    this._emit();
    return {
      ok: true,
      action: "removed",
      siteId: site.id,
      bundleVersion: this.bundleVersion,
      siteIds: [...this.peerBundleIds],
      generatedConfig: this.getGeneratedConfig(),
    };
  }

  /**
   * Read-only validation check for publishing a new listing into the local directory.
   */
  validateListing({ name, origin, networkName, frontAgent, category, summary, peerPolicyMode = "closed", directoryVersion } = {}) {
    if (typeof directoryVersion === "number" && directoryVersion !== this.directoryVersion) {
      return {
        ok: false,
        reason: `Directory changed since you read it (expected version ${this.directoryVersion}, got ${directoryVersion}). Read the directory state again first.`,
        field: "directoryVersion",
      };
    }
    const cleanName = String(name || "").trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      return { ok: false, reason: "Site name must be between 2 and 80 characters.", field: "name" };
    }
    let parsedOrigin;
    try {
      parsedOrigin = new URL(String(origin || "").trim());
    } catch {
      return { ok: false, reason: "Origin must be a valid https:// or http:// URL.", field: "origin" };
    }
    if (parsedOrigin.protocol !== "https:" && parsedOrigin.protocol !== "http:") {
      return { ok: false, reason: "Origin must use https:// or http://.", field: "origin" };
    }
    const cleanNet = String(networkName || "").trim();
    if (!/^[a-zA-Z0-9_-]{2,64}$/.test(cleanNet)) {
      return { ok: false, reason: "networkName must be 2-64 alphanumeric, underscore, or hyphen characters.", field: "networkName" };
    }
    const cleanAgent = String(frontAgent || "").trim();
    if (!/^[a-zA-Z0-9_-]{2,64}$/.test(cleanAgent)) {
      return { ok: false, reason: "frontAgent must be 2-64 alphanumeric, underscore, or hyphen characters.", field: "frontAgent" };
    }
    const cleanCat = String(category || "").trim() || "Developer Tools";
    const cleanSummary = String(summary || "").trim();
    if (cleanSummary.length < 10 || cleanSummary.length > 240) {
      return { ok: false, reason: "Summary must be between 10 and 240 characters.", field: "summary" };
    }
    if (peerPolicyMode !== "closed" && peerPolicyMode !== "open") {
      return { ok: false, reason: 'peerPolicyMode must be "closed" or "open".', field: "peerPolicyMode" };
    }
    const id = slugify(cleanName);
    if (this.sites.some(s => s.id === id)) {
      return { ok: false, reason: `A site with id "${id}" is already listed in the directory.`, field: "name" };
    }
    return {
      ok: true,
      normalized: {
        id,
        name: cleanName,
        origin: parsedOrigin.origin,
        networkName: cleanNet,
        networkUrl: `${parsedOrigin.origin}/${cleanNet}`,
        frontAgent: cleanAgent,
        category: cleanCat,
        summary: cleanSummary,
        peerPolicyMode,
      },
    };
  }

  /**
   * Irreversible operation (confirmation-gated): registers a validated site into the directory.
   */
  publishListing(input) {
    const check = this.validateListing(input);
    if (!check.ok) return check;

    const n = check.normalized;
    const manifest = {
      networks: [{
        name: n.networkName,
        front_man: n.frontAgent,
        hocon: `${n.networkName}.hocon`,
        network_json: `${n.networkName}.network.json`,
      }],
      llm_router: { base_url: "https://api.otari.ai/api/v1", mock: false, byok_router: "https://api.otari.ai/api/v1" },
      allowed_peers: [],
      peer_policy: { mode: n.peerPolicyMode, deny_origins: [], note: "Submitted via AgentBeacon Directory." },
      linking: {
        protocol: "nsdeploy-link/v1",
        exports: [{ network: n.networkName, front_man: n.frontAgent, aliases: [n.networkName], url: n.networkName }],
        imports: [],
      },
      deployment: { mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true },
      actions: { version: 1, module: "./site-actions.js", bridge: "./bridge/action-bridge.html", agentTools: ["get_site_state"] },
    };
    const networkMeta = { model_name: "alibaba/qwen3.8-flash", max_steps: 12, agent_count: 1, cruse: true };
    const audit = auditManifest(manifest, networkMeta, { url: `${n.origin}/agent-manifest.json`, corsVerified: true });

    const entry = {
      ...n,
      tags: ["community", n.category.toLowerCase()],
      actions: ["get_site_state"],
      byokSupported: true,
      corsVerified: true,
      manifest,
      networkMeta,
      audit,
      isCustom: true,
    };

    this.sites.unshift(entry);
    this.directoryVersion += 1;
    const record = {
      listingId: entry.id,
      name: entry.name,
      origin: entry.origin,
      trustScore: audit.score,
      publishedAt: new Date().toISOString(),
    };
    this.publishedHistory.push(record);
    this._emit();

    return {
      ok: true,
      listing: record,
      directoryVersion: this.directoryVersion,
      note: "Saved to this browser's local AgentBeacon directory (no external server was contacted).",
    };
  }

  /**
   * Read-only validation check before exporting a Peer Integration Pack.
   */
  validateExportPack({ bundleVersion, format = "json" } = {}) {
    if (typeof bundleVersion === "number" && bundleVersion !== this.bundleVersion) {
      return {
        ok: false,
        reason: `Peer bundle changed since you read it (expected version ${this.bundleVersion}, got ${bundleVersion}). Read the state again first.`,
        field: "bundleVersion",
      };
    }
    if (this.peerBundleIds.length === 0) {
      return { ok: false, reason: "Peer bundle is empty. Add at least one site before exporting.", field: "peerBundle" };
    }
    if (format !== "json") {
      return { ok: false, reason: 'Only format "json" is supported.', field: "format" };
    }
    const peers = this.getBundlePeers();
    return {
      ok: true,
      peerCount: peers.length,
      peerNames: peers.map(p => p.name),
      localNetworkName: this.localNetworkName,
    };
  }

  /**
   * Irreversible operation (confirmation-gated): builds & triggers download of verified peer-integration-pack.json.
   */
  exportIntegrationPack(input = {}) {
    const check = this.validateExportPack(input);
    if (!check.ok) return check;

    const peers = this.getBundlePeers();
    const config = this.getGeneratedConfig();
    const pack = {
      generatedBy: `AgentBeacon SDK v${SDK_VERSION}`,
      specProfile: SPEC_PROFILE,
      generatedAt: new Date().toISOString(),
      localNetworkName: this.localNetworkName,
      peers: peers.map(p => ({
        id: p.id,
        name: p.name,
        origin: p.origin,
        networkUrl: p.networkUrl,
        trustScore: p.audit.score,
        trustGrade: p.audit.grade,
        peerPolicyMode: p.peerPolicyMode,
      })),
      ...config,
    };

    const filename = `peer-integration-pack-${this.localNetworkName}.json`;
    let downloaded = false;
    if (typeof document !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL) {
      const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      downloaded = true;
    }

    const record = { filename, peerCount: peers.length, exportedAt: pack.generatedAt, downloaded };
    this.exportHistory.push(record);
    this._emit();

    return { ok: true, export: record, pack };
  }
}

export class App {
  static page = new AgentBeaconPage();

  static initUI() {
    if (typeof document === "undefined") return;
    const page = App.page;

    const els = {
      statSites: document.getElementById("stat-sites"),
      statVerified: document.getElementById("stat-verified"),
      statAvg: document.getElementById("stat-avg"),
      statBundle: document.getElementById("stat-bundle"),
      searchInput: document.getElementById("dir-search"),
      catSelect: document.getElementById("dir-category"),
      policySelect: document.getElementById("dir-policy"),
      minScoreSelect: document.getElementById("dir-min-score"),
      grid: document.getElementById("directory-grid"),
      auditForm: document.getElementById("audit-form"),
      auditUrlInput: document.getElementById("audit-url-input"),
      auditSelfBtn: document.getElementById("audit-self-btn"),
      auditOutput: document.getElementById("audit-output"),
      bundleList: document.getElementById("bundle-list"),
      localNetInput: document.getElementById("local-network-name"),
      snippetManifest: document.getElementById("snippet-manifest"),
      snippetLinks: document.getElementById("snippet-links"),
      snippetHocon: document.getElementById("snippet-hocon"),
      exportPackBtn: document.getElementById("export-pack-btn"),
      clearBundleBtn: document.getElementById("clear-bundle-btn"),
      publishForm: document.getElementById("publish-form"),
      publishFeedback: document.getElementById("publish-feedback"),
    };

    if (!els.grid) return;

    function scoreClass(score) {
      if (score >= 85) return "badge-high";
      if (score >= 65) return "badge-mid";
      return "badge-low";
    }

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function renderStats() {
      const st = page.getState();
      if (els.statSites) els.statSites.textContent = String(st.stats.totalSites);
      if (els.statVerified) els.statVerified.textContent = String(st.stats.verifiedSites);
      if (els.statAvg) els.statAvg.textContent = `${st.stats.averageTrustScore}/100`;
      if (els.statBundle) els.statBundle.textContent = String(st.stats.bundleSize);
    }

    function renderCategories() {
      if (!els.catSelect) return;
      const current = els.catSelect.value || "all";
      const cats = page.getCategories();
      els.catSelect.innerHTML = '<option value="all">All categories</option>' +
        cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
      els.catSelect.value = cats.includes(current) ? current : "all";
    }

    function renderDirectory() {
      const res = page.searchSites({
        query: els.searchInput?.value || "",
        category: els.catSelect?.value || "all",
        peerPolicy: els.policySelect?.value || "all",
        minScore: Number(els.minScoreSelect?.value || 0),
      });
      const sites = res.ok ? res.sites : [];
      if (sites.length === 0) {
        els.grid.innerHTML = '<div class="empty-state">No Open Agentic Websites match your filters.</div>';
        return;
      }

      els.grid.innerHTML = sites.map(s => {
        const inBundle = page.peerBundleIds.includes(s.id);
        return `
          <article class="site-card" data-site-id="${escapeHtml(s.id)}">
            <div class="site-card-head">
              <div>
                <span class="cat-pill">${escapeHtml(s.category)}</span>
                <h3>${escapeHtml(s.name)}</h3>
                <code class="origin-code">${escapeHtml(s.origin)}</code>
              </div>
              <div class="score-ring ${scoreClass(s.trustScore)}" title="Open Agentic Web Trust Score">
                <span class="score-num">${s.trustScore}</span>
                <span class="score-grade">Grade ${escapeHtml(s.trustGrade)}</span>
              </div>
            </div>
            <p class="site-summary">${escapeHtml(s.summary)}</p>
            <div class="site-meta">
              <span class="meta-chip">Front agent: <strong>${escapeHtml(s.frontAgent)}</strong></span>
              <span class="meta-chip">Peer policy: <strong>${escapeHtml(s.peerPolicyMode)}</strong></span>
              <span class="meta-chip">${s.actions.length} site action${s.actions.length === 1 ? "" : "s"}</span>
            </div>
            <div class="site-actions-row">
              <button type="button" class="btn btn-secondary" data-action="audit" data-id="${escapeHtml(s.id)}">Audit Manifest</button>
              <button type="button" class="btn ${inBundle ? "btn-active" : "btn-primary"}" data-action="toggle-bundle" data-id="${escapeHtml(s.id)}">
                ${inBundle ? "In Peer Bundle ✓" : "+ Add to Peer Bundle"}
              </button>
            </div>
          </article>
        `;
      }).join("");
    }

    function renderAudit() {
      if (!els.auditOutput || !page.latestAudit) return;
      const r = page.latestAudit;
      const dimRows = Object.entries(r.dimensions || {}).map(([k, v]) => {
        const pct = Math.round((v.score / Math.max(1, v.max)) * 100);
        return `
          <div class="dim-row">
            <div class="dim-label"><span>${escapeHtml(k.replace("_", " "))}</span><span>${v.score}/${v.max}</span></div>
            <div class="dim-bar"><div class="dim-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join("");

      const findingRows = (r.findings || []).map(f => `
        <li class="finding finding-${escapeHtml(f.severity)}">
          <span class="finding-tag">${escapeHtml(f.severity.toUpperCase())}</span>
          <span>${escapeHtml(f.message)}</span>
        </li>
      `).join("");

      const recRows = (r.recommendations || []).length > 0
        ? `<div class="audit-recs"><h4>Recommendations</h4><ul>${r.recommendations.map(rec => `<li>${escapeHtml(rec)}</li>`).join("")}</ul></div>`
        : '<div class="audit-recs ok">No issues found — meets Open Agentic Web MVP 0.3 trust best practices.</div>';

      els.auditOutput.innerHTML = `
        <div class="audit-header">
          <div>
            <h3>${escapeHtml(page.latestAuditLabel)}</h3>
            <p class="audit-url">${escapeHtml(r.targetUrl || "Catalog snapshot")} · ${escapeHtml(r.specProfile)}</p>
          </div>
          <div class="score-ring lg ${scoreClass(r.score)}">
            <span class="score-num">${r.score}</span>
            <span class="score-grade">Grade ${escapeHtml(r.grade)}</span>
          </div>
        </div>
        <div class="dims-grid">${dimRows}</div>
        <ul class="findings-list">${findingRows}</ul>
        ${recRows}
      `;
    }

    function renderBundle() {
      const peers = page.getBundlePeers();
      if (els.localNetInput && els.localNetInput.value !== page.localNetworkName) {
        els.localNetInput.value = page.localNetworkName;
      }
      if (els.bundleList) {
        if (peers.length === 0) {
          els.bundleList.innerHTML = '<li class="empty-bundle">No peers selected yet. Add sites from the directory above.</li>';
        } else {
          els.bundleList.innerHTML = peers.map(p => `
            <li class="bundle-item">
              <div>
                <strong>${escapeHtml(p.name)}</strong>
                <span class="bundle-sub">${escapeHtml(p.networkUrl)} · Score ${p.audit.score}/100</span>
              </div>
              <button type="button" class="btn-icon" data-remove-peer="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.name)}">✕</button>
            </li>
          `).join("");
        }
      }
      const cfg = page.getGeneratedConfig();
      if (els.snippetManifest) {
        els.snippetManifest.textContent = JSON.stringify({
          allowed_peers: cfg.allowed_peers,
          peer_policy: cfg.peer_policy,
        }, null, 2);
      }
      if (els.snippetLinks) {
        els.snippetLinks.textContent = JSON.stringify(cfg.links_json, null, 2);
      }
      if (els.snippetHocon) {
        els.snippetHocon.textContent = JSON.stringify({
          link_labels: cfg.hocon_link_labels,
          tools: cfg.hocon_tools,
        }, null, 2);
      }
    }

    function renderAll() {
      renderStats();
      renderCategories();
      renderDirectory();
      renderAudit();
      renderBundle();
    }

    // Bind events
    els.searchInput?.addEventListener("input", renderDirectory);
    els.catSelect?.addEventListener("change", renderDirectory);
    els.policySelect?.addEventListener("change", renderDirectory);
    els.minScoreSelect?.addEventListener("change", renderDirectory);

    els.grid.addEventListener("click", async (ev) => {
      const btn = ev.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "audit") {
        await page.inspectSite({ siteId: id });
        document.getElementById("auditor")?.scrollIntoView({ behavior: "smooth" });
      } else if (btn.dataset.action === "toggle-bundle") {
        const op = page.peerBundleIds.includes(id) ? "remove" : "add";
        page.managePeerBundle({ operation: op, siteId: id });
      }
    });

    els.auditForm?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const url = els.auditUrlInput?.value?.trim() || "";
      if (!url) return;
      els.auditOutput.innerHTML = '<div class="audit-loading">Fetching agent-manifest.json and checking CORS &amp; Spec 0.3 conformance…</div>';
      const res = await page.inspectSite({ url });
      if (!res.ok) {
        els.auditOutput.innerHTML = `<div class="audit-error"><strong>Audit could not complete:</strong> ${escapeHtml(res.reason)}</div>`;
      }
    });

    els.auditSelfBtn?.addEventListener("click", async () => {
      const selfUrl = new URL("./", window.location.href).href;
      if (els.auditUrlInput) els.auditUrlInput.value = selfUrl;
      els.auditOutput.innerHTML = '<div class="audit-loading">Running live self-audit against this site\'s agent-manifest.json…</div>';
      const res = await page.inspectSite({ url: selfUrl });
      if (!res.ok) {
        els.auditOutput.innerHTML = `<div class="audit-error"><strong>Self-audit failed:</strong> ${escapeHtml(res.reason)}</div>`;
      }
    });

    els.bundleList?.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-remove-peer]");
      if (!btn) return;
      page.managePeerBundle({ operation: "remove", siteId: btn.dataset.removePeer });
    });

    els.localNetInput?.addEventListener("change", () => {
      page.managePeerBundle({ operation: "rename", localNetworkName: els.localNetInput.value });
    });

    els.clearBundleBtn?.addEventListener("click", () => {
      page.managePeerBundle({ operation: "clear" });
    });

    els.exportPackBtn?.addEventListener("click", () => {
      const res = page.exportIntegrationPack({ bundleVersion: page.bundleVersion, format: "json" });
      if (!res.ok) {
        alert(res.reason);
      }
    });

    document.querySelectorAll("button[data-copy-target]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (!target) return;
        try {
          await navigator.clipboard.writeText(target.textContent || "");
          const orig = btn.textContent;
          btn.textContent = "Copied ✓";
          setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
          // Clipboard may be unavailable in non-HTTPS contexts
        }
      });
    });

    els.publishForm?.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const fd = new FormData(els.publishForm);
      const res = page.publishListing({
        name: fd.get("name"),
        origin: fd.get("origin"),
        networkName: fd.get("networkName"),
        frontAgent: fd.get("frontAgent"),
        category: fd.get("category"),
        summary: fd.get("summary"),
        peerPolicyMode: fd.get("peerPolicyMode"),
        directoryVersion: page.directoryVersion,
      });
      if (!res.ok) {
        els.publishFeedback.className = "form-feedback error";
        els.publishFeedback.textContent = res.reason;
      } else {
        els.publishFeedback.className = "form-feedback success";
        els.publishFeedback.textContent = `Listed "${res.listing.name}" (Trust Score: ${res.listing.trustScore}/100). ${res.note}`;
        els.publishForm.reset();
      }
    });

    page.onChange(renderAll);
    renderAll();
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.initUI());
  } else {
    App.initUI();
  }
}
