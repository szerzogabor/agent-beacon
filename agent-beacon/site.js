/**
 * site.js — Boots the Open Agentic Web browser runtime inside #agent-app
 * and provides visitor-friendly confirmation dialogs for irreversible actions.
 */
import { App } from "./app.js";
import { ChatFollow } from "./chat-follow.js";

export class AssistantMount {
  static GREETING = "Hi! I'm AgentBeacon's multi-agent concierge. I can search the Open Agentic Web directory, run a live Spec 0.3 Trust & Conformance Audit on any site URL, build your Peer Integration Bundle (allowed_peers + links.json + HOCON), or help you register a new agentic website.";

  static DIALOGS = {
    publish_directory_listing: {
      title: "Publish site to local AgentBeacon directory?",
      sentence: "This will add the validated Open Agentic Website below to your browser's local AgentBeacon directory.",
      confirm: "Publish to directory",
      decline: "Don't publish",
    },
    export_integration_pack: {
      title: "Download Peer Integration Pack?",
      sentence: "This will generate and download a verified peer-integration-pack.json file for your current Peer Bundle.",
      confirm: "Download integration pack",
      decline: "Don't export",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;

      ChatFollow.start(document.querySelector("#agent-app"));
      const needsKey = AssistantMount.needsKey(booted.engine);
      if (status) {
        status.textContent = needsKey
          ? "Assistant ready — add your AI provider key in AI model settings below (Otari, OpenRouter, OpenAI, Anthropic, or Gemini). Meanwhile, all Directory, Live Auditor, and Peer Workbench tools above work with zero key!"
          : "Assistant connected to AgentBeacon.";
      }
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      if (status) {
        status.textContent = "The assistant could not load. You can still use the Directory, Live Auditor, and Peer Workbench directly.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation.`);
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const item = items[0];
      const spec = AssistantMount.DIALOGS[item.action];
      if (item.action === "publish_directory_listing") {
        const check = App.page.validateListing(item.arguments || {});
        if (!check.ok) throw new Error(check.reason);
      } else if (item.action === "export_integration_pack") {
        const check = App.page.validateExportPack(item.arguments || {});
        if (!check.ok) throw new Error(check.reason);
      }
      return AssistantMount.showDialog(spec, item.arguments || {});
    }
    if (AssistantMount.defaultReview) {
      return AssistantMount.defaultReview(items);
    }
    return false;
  }

  static async consent(details) {
    if (AssistantMount.defaultConsent) {
      return AssistantMount.defaultConsent(details);
    }
    return false;
  }

  static showDialog(spec, args) {
    return new Promise((resolve) => {
      const dialog = document.createElement("dialog");
      dialog.className = "beacon-confirm-dialog";
      const rows = Object.entries(args)
        .filter(([, v]) => v !== undefined && v !== "")
        .map(([k, v]) => `<dt>${k}</dt><dd>${String(v)}</dd>`)
        .join("");
      dialog.innerHTML = `
        <h3>${spec.title}</h3>
        <p>${spec.sentence}</p>
        ${rows ? `<dl class="confirm-dl">${rows}</dl>` : ""}
        <div class="confirm-actions">
          <button type="button" class="btn btn-secondary" value="decline">${spec.decline}</button>
          <button type="button" class="btn btn-primary" value="confirm">${spec.confirm}</button>
        </div>
      `;
      document.body.appendChild(dialog);
      const finish = (val) => {
        dialog.close();
        dialog.remove();
        resolve(val);
      };
      dialog.querySelector('button[value="confirm"]').addEventListener("click", () => finish(true));
      dialog.querySelector('button[value="decline"]').addEventListener("click", () => finish(false));
      dialog.addEventListener("cancel", (e) => { e.preventDefault(); finish(false); });
      dialog.showModal();
    });
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => AssistantMount.start());
  } else {
    AssistantMount.start();
  }
}
