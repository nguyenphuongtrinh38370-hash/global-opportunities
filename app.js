import { AgenticRuntime } from "./runtime/agentic-runtime.js";
import { createSiteActions } from "./site-actions.js";

const PROVIDER_DEFAULTS = {
  otari: { baseUrl: "https://api.otari.ai/api/v1", model: "alibaba/qwen3.8-flash" },
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini" },
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" }
};

class GlobalOpportunitiesHub {
  constructor(items) {
    this.items = items;
    this.shortlistIds = new Set();
    this.filters = { query: "", category: "all", mode: "all" };
  }

  search({ query = "", category = "all", mode = "all" } = {}) {
    const q = String(query).trim().toLowerCase();
    const cat = String(category).trim().toLowerCase();
    const m = String(mode).trim().toLowerCase();
    return this.items.filter((item) => {
      if (cat && cat !== "all" && item.category.toLowerCase() !== cat) return false;
      if (m && m !== "all" && item.mode.toLowerCase() !== m) return false;
      if (!q) return true;
      return [
        item.title_zh,
        item.title_en,
        item.organization,
        item.category,
        item.region,
        item.mode,
        item.description_zh,
        item.description_en
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }

  addToShortlist(id) {
    const found = this.items.find((o) => o.id === id);
    if (!found) return { ok: false, error: "Opportunity not found" };
    this.shortlistIds.add(id);
    return { ok: true, id, shortlist_count: this.shortlistIds.size };
  }

  toggleShortlist(id) {
    if (this.shortlistIds.has(id)) {
      this.shortlistIds.delete(id);
    } else {
      this.shortlistIds.add(id);
    }
    return this.shortlistIds.has(id);
  }

  getState() {
    return {
      total: this.items.length,
      filters: { ...this.filters },
      shortlist: this.items.filter((o) => this.shortlistIds.has(o.id))
    };
  }

  exportShortlistICS() {
    const shortlisted = this.getState().shortlist;
    if (shortlisted.length === 0) return { ok: false, error: "Shortlist is empty" };
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Global Opportunities Hub//Open Agentic Web//EN"
    ];
    for (const item of shortlisted) {
      const eventLines = [
        "BEGIN:VEVENT",
        `UID:${item.id}@global-opportunities-hub`
      ];
      if (item.deadline) {
        eventLines.push(`DTSTART;VALUE=DATE:${item.deadline.replace(/-/g, "")}`);
      }
      eventLines.push(
        `SUMMARY:${item.title_en} Deadline`,
        `URL:${item.official_url}`,
        "END:VEVENT"
      );
      lines.push(...eventLines);
    }
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "global-opportunities-deadlines.ics";
    a.click();
    URL.revokeObjectURL(url);
    return { ok: true, exported: shortlisted.length, filename: "global-opportunities-deadlines.ics" };
  }
}

const el = (id) => document.getElementById(id);

function appendMessage(role, text) {
  const div = document.createElement("div");
  div.className = `msg msg-${role}`;
  div.textContent = text;
  el("chat-log").appendChild(div);
  el("chat-log").scrollTop = el("chat-log").scrollHeight;
}

function openConsentDialog({ label, origin, preview }) {
  return new Promise((resolve) => {
    const dialog = el("consent-dialog");
    el("consent-body").textContent = `是否允许 Global Opportunities Hub 向外部智能体站点「${label}」发送本次请求？`;
    el("consent-peer-label").textContent = label;
    el("consent-peer-origin").textContent = origin;
    el("consent-request-preview").textContent = preview;

    const cleanup = (val) => {
      el("consent-allow-btn").removeEventListener("click", onAllow);
      el("consent-deny-btn").removeEventListener("click", onDeny);
      dialog.close();
      resolve(val);
    };
    const onAllow = () => cleanup(true);
    const onDeny = () => cleanup(false);

    el("consent-allow-btn").addEventListener("click", onAllow);
    el("consent-deny-btn").addEventListener("click", onDeny);
    dialog.showModal();
  });
}

function openConfirmDialog(message) {
  return new Promise((resolve) => {
    const dialog = el("confirm-dialog");
    el("confirm-body").textContent = message;

    const cleanup = (val) => {
      el("confirm-ok-btn").removeEventListener("click", onOk);
      el("confirm-cancel-btn").removeEventListener("click", onCancel);
      dialog.close();
      resolve(val);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);

    el("confirm-ok-btn").addEventListener("click", onOk);
    el("confirm-cancel-btn").addEventListener("click", onCancel);
    dialog.showModal();
  });
}

async function init() {
  const [manifest, network, links, opportunities] = await Promise.all([
    fetch("./agent-manifest.json").then((r) => r.json()),
    fetch("./global_opportunities_hub.network.json").then((r) => r.json()),
    fetch("./links.json").then((r) => r.json()),
    fetch("./data/opportunities.json").then((r) => r.json())
  ]);

  const hub = new GlobalOpportunitiesHub(opportunities);
  const actions = createSiteActions(hub);
  const runtime = new AgenticRuntime({
    manifest,
    network,
    links,
    actions,
    onConsent: openConsentDialog,
    onConfirm: openConfirmDialog
  });

  const validation = runtime.validate();
  const badge = el("status-badge");
  badge.textContent = validation.ok ? "MVP 0.3 Ready" : `Spec Error (${validation.errors.length})`;

  function renderCatalog() {
    const items = hub.search(hub.filters);
    el("result-count").textContent = `${items.length} / ${hub.items.length} entries`;
    el("shortlist-count").textContent = String(hub.shortlistIds.size);
    el("export-ics-btn").disabled = hub.shortlistIds.size === 0;

    const list = el("catalog-list");
    list.innerHTML = "";
    for (const item of items) {
      const card = document.createElement("article");
      card.className = "card";
      const inShortlist = hub.shortlistIds.has(item.id);
      const statusClass = item.data_status === "verified_live" ? "pill-verified" : "pill-template";
      card.innerHTML = `
        <div class="card-top">
          <div>
            <h3>${item.title_zh}</h3>
            <div class="en">${item.title_en} · ${item.organization}</div>
          </div>
          <span class="pill ${statusClass}">${item.status}</span>
        </div>
        <div class="meta">
          <span class="pill">${item.category}</span>
          <span class="pill">${item.mode}</span>
          <span class="pill">${item.region}</span>
          <span class="pill">Deadline: ${item.deadline || "Rolling"}</span>
          <span class="pill">${item.funding_pay}</span>
        </div>
        <p>${item.description_zh}</p>
        <div class="card-actions">
          <a href="${item.official_url}" target="_blank" rel="noopener noreferrer">Official Link ↗</a>
          <button class="btn btn-secondary btn-sm" type="button" data-id="${item.id}">
            ${inShortlist ? "Remove from Shortlist" : "Add to Shortlist"}
          </button>
        </div>
      `;
      card.querySelector("button").addEventListener("click", () => {
        hub.toggleShortlist(item.id);
        renderCatalog();
      });
      list.appendChild(card);
    }
  }

  el("search-input").addEventListener("input", (e) => {
    hub.filters.query = e.target.value;
    renderCatalog();
  });
  el("category-select").addEventListener("change", (e) => {
    hub.filters.category = e.target.value;
    renderCatalog();
  });
  el("mode-select").addEventListener("change", (e) => {
    hub.filters.mode = e.target.value;
    renderCatalog();
  });
  el("export-ics-btn").addEventListener("click", async () => {
    const res = await runtime.runAction("export_shortlist_ics", {});
    appendMessage("system", res.cancelled ? "Export cancelled by visitor." : `Exported ${res.exported} deadlines to ${res.filename}.`);
  });

  el("chat-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = el("chat-input");
    const msg = input.value.trim();
    if (!msg) return;
    input.value = "";
    appendMessage("user", msg);
    try {
      const reply = await runtime.chat(msg);
      appendMessage("assistant", reply);
    } catch (err) {
      appendMessage("system", `Error: ${err.message}`);
    }
  });

  document.querySelectorAll(".peer-call-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const peerKey = btn.dataset.peer;
      const req = `Check compatibility/deadlines for Global Opportunities Hub shortlist (${hub.shortlistIds.size} items).`;
      appendMessage("system", `Requesting consent to contact ${peerKey}…`);
      const res = await runtime.callPeer(peerKey, req);
      appendMessage("assistant", JSON.stringify(res, null, 2));
    });
  });

  el("open-settings-btn").addEventListener("click", () => el("settings-dialog").showModal());
  el("cancel-settings-btn").addEventListener("click", () => el("settings-dialog").close());
  el("provider-select").addEventListener("change", (e) => {
    const d = PROVIDER_DEFAULTS[e.target.value];
    if (d) {
      el("base-url-input").value = d.baseUrl;
      el("model-input").value = d.model;
    }
  });
  el("settings-form").addEventListener("submit", (e) => {
    e.preventDefault();
    runtime.setLLMConfig({
      provider: el("provider-select").value,
      baseUrl: el("base-url-input").value.trim(),
      model: el("model-input").value.trim(),
      apiKey: el("api-key-input").value.trim()
    });
    el("settings-dialog").close();
    appendMessage("system", "BYOK settings saved in browser tab memory only.");
  });

  renderCatalog();
}

init().catch((err) => {
  console.error(err);
  el("status-badge").textContent = "Init Error";
  appendMessage("system", `Initialization failed: ${err.message}`);
});
