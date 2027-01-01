// Browser-native Open Agentic Web MVP 0.3 minimal runtime.
// Strictly keeps visitor BYOK keys inside tab memory and routes them ONLY to the chosen LLM base URL.
// Enforces peer origin allowlist, deny-by-default sly_data, visitor consent cards, and irreversible confirmations.

export class AgenticRuntime {
  constructor({ manifest, network, links, actions, onConsent, onConfirm }) {
    this.manifest = manifest;
    this.network = network;
    this.links = links;
    this.actions = actions;
    this.onConsent = onConsent;
    this.onConfirm = onConfirm;
    this.config = {
      provider: "otari",
      baseUrl: manifest.llm_router?.base_url || "https://api.otari.ai/api/v1",
      model: manifest.llm_router?.default_model || "alibaba/qwen3.8-flash",
      apiKey: ""
    };
  }

  validate() {
    const errors = [];
    if (!this.manifest?.name || !this.manifest?.front_man || !this.manifest?.hocon) {
      errors.push("Manifest missing required fields (name, front_man, hocon).");
    }
    const tools = this.network?.tools;
    if (!Array.isArray(tools) || tools.length === 0) {
      errors.push("Network JSON must contain a non-empty top-level tools array.");
    } else if (!tools.some((t) => t.name === this.manifest.front_man)) {
      errors.push(`front_man "${this.manifest.front_man}" not found in network tools.`);
    }
    if (this.manifest?.peer_policy === "allowlist" && !Array.isArray(this.manifest?.allowed_peers)) {
      errors.push("allowlist peer_policy requires allowed_peers array.");
    }
    return { ok: errors.length === 0, errors };
  }

  setLLMConfig(next) {
    this.config = { ...this.config, ...next };
  }

  async runAction(name, params = {}) {
    const action = this.actions[name];
    if (!action) throw new Error(`Unknown website action: ${name}`);
    if (action.effect === "irreversible") {
      const approved = await this.onConfirm(action.confirmMessage(params));
      if (!approved) {
        return { cancelled: true, reason: "Visitor declined irreversible action confirmation." };
      }
    }
    return action.run(params);
  }

  async callPeer(peerKey, requestText) {
    const peer = this.links?.peers?.[peerKey];
    if (!peer) throw new Error(`Unknown peer key: ${peerKey}`);

    const allowed = this.manifest.allowed_peers || [];
    if (this.manifest.peer_policy !== "open" && !allowed.includes(peer.origin)) {
      throw new Error(`Peer origin ${peer.origin} is blocked by peer_policy.`);
    }

    const preview = String(requestText || "").slice(0, 140);
    const approved = await this.onConsent({
      label: peer.label,
      origin: peer.origin,
      purpose: peer.purpose,
      preview
    });
    if (!approved) {
      return {
        status: "denied_by_visitor",
        peer: peer.label,
        origin: peer.origin,
        message: "Visitor declined the external agent consent card. No request was sent."
      };
    }

    // Fetch public manifest of peer only after visitor consent (no API key or sly_data sent).
    const manifestUrl = new URL("agent-manifest.json", peer.origin + "/").toString();
    try {
      const res = await fetch(manifestUrl, { mode: "cors", credentials: "omit" });
      if (!res.ok) {
        return {
          status: "peer_unreachable",
          peer: peer.label,
          origin: peer.origin,
          http_status: res.status,
          message: `Fetched ${manifestUrl} after consent, received HTTP ${res.status}.`
        };
      }
      const peerManifest = await res.json();
      return {
        status: "connected",
        peer: peer.label,
        origin: peer.origin,
        peer_network: peerManifest.name || peerKey,
        front_man: peerManifest.front_man || "unknown",
        sly_data_sent: [],
        note: "Public peer manifest verified via CORS after visitor consent. API key was NOT transmitted."
      };
    } catch (err) {
      return {
        status: "network_or_cors_error",
        peer: peer.label,
        origin: peer.origin,
        message: err.message
      };
    }
  }

  async chat(userMessage) {
    // Always gather grounded local state first (deterministic).
    const matches = await this.runAction("search_opportunities", { query: userMessage });
    const state = await this.runAction("get_hub_state", {});

    if (!this.config.apiKey) {
      if (matches.opportunities.length > 0) {
        const lines = matches.opportunities.slice(0, 4).map(
          (o) => `- ${o.title_zh} (${o.category}, ${o.mode}, deadline: ${o.deadline})`
        );
        return `【本地确定性检索结果（未配置 API Key）】找到 ${matches.opportunities.length} 条匹配机会：\n${lines.join("\n")}\n\n当前清单共 ${state.shortlist.length} 条。如需自然语言推理，请在右上角填写 BYOK API Key。`;
      }
      return `【本地确定性检索（未配置 API Key）】暂未匹配到关键词「${userMessage}」。当前库中共有 ${state.total} 条记录（其中清单 ${state.shortlist.length} 条）。你可以尝试搜索 "Competition"、"Internship"、"Remote" 或 "Open Agentic Web"。`;
    }

    const endpoint = `${this.config.baseUrl.replace(/\/$/, "")}/chat/completions`;
    const systemPrompt = `${this.network.tools[0].instructions}\n\nGrounded local state:\n${JSON.stringify({ total: state.total, shortlist: state.shortlist, top_matches: matches.opportunities.slice(0, 6) })}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ]
      })
    });

    if (!res.ok) {
      throw new Error(`LLM router HTTP ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "No response from model.";
  }
}
