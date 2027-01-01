// Read-only shared bridge actions for allowlisted peer agentic websites.
// Never expose write or irreversible actions to "*".
export const ALLOWED_CALLERS = [
  "https://deadline-desk-agent.pages.dev",
  "https://agent-atlas-phi.vercel.app",
  "https://montbaga.github.io"
];

let cachedData = null;

async function loadCatalog() {
  if (cachedData) return cachedData;
  const res = await fetch("../data/opportunities.json");
  if (!res.ok) throw new Error(`Failed to load opportunities catalog: ${res.status}`);
  cachedData = await res.json();
  return cachedData;
}

function searchCatalog(items, params = {}) {
  const q = String(params.query || "").trim().toLowerCase();
  const category = String(params.category || "").trim().toLowerCase();
  const mode = String(params.mode || "").trim().toLowerCase();
  return items.filter((item) => {
    if (category && category !== "all" && item.category.toLowerCase() !== category) return false;
    if (mode && mode !== "all" && item.mode.toLowerCase() !== mode) return false;
    if (!q) return true;
    return [item.title_zh, item.title_en, item.organization, item.region, item.description_zh, item.description_en]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

window.addEventListener("message", async (event) => {
  if (!ALLOWED_CALLERS.includes(event.origin)) return;
  const msg = event.data;
  if (!msg || msg.jsonrpc !== "2.0" || !msg.id) return;

  if (msg.method === "search_opportunities") {
    try {
      const items = await loadCatalog();
      const matches = searchCatalog(items, msg.params || {});
      event.source?.postMessage(
        { jsonrpc: "2.0", id: msg.id, result: { count: matches.length, opportunities: matches } },
        event.origin
      );
    } catch (err) {
      event.source?.postMessage(
        { jsonrpc: "2.0", id: msg.id, error: { code: -32000, message: err.message } },
        event.origin
      );
    }
    return;
  }

  event.source?.postMessage(
    { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: "Method not shared on bridge" } },
    event.origin
  );
});
