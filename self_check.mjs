import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const errors = [];
const passes = [];

function check(ok, label, detail = "") {
  if (ok) passes.push(`PASS: ${label}${detail ? ` (${detail})` : ""}`);
  else errors.push(`FAIL: ${label}${detail ? ` (${detail})` : ""}`);
}

function readJson(rel) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    check(false, `file.exists ${rel}`, "missing");
    return null;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
    check(true, `json.valid ${rel}`);
    return parsed;
  } catch (e) {
    check(false, `json.valid ${rel}`, e.message);
    return null;
  }
}

const manifest = readJson("agent-manifest.json");
const network = readJson("global_opportunities_hub.network.json");
const links = readJson("links.json");
readJson(".well-known/agent-network.json");
readJson(".well-known/nsdeploy.json");
readJson(".well-known/agent-card.json");
readJson("data/opportunities.json");

if (manifest && network) {
  check(Boolean(manifest.name && manifest.front_man && manifest.hocon), "manifest.required_fields");
  check(manifest.peer_policy === "allowlist" && Array.isArray(manifest.allowed_peers) && manifest.allowed_peers.length > 0, "manifest.peer_policy");
  check(manifest.privacy?.sly_data_default === "deny", "privacy.sly_data_deny_default");
  check(manifest.privacy?.consent_required_before_peer_call === true, "privacy.consent_required");
  check(fs.existsSync(path.join(root, manifest.hocon)), "manifest.hocon_target_exists", manifest.hocon);
  check(Array.isArray(network.tools) && network.tools.some((t) => t.name === manifest.front_man), "network.front_man_exists", manifest.front_man);
  const frontAgent = network.tools.find((t) => t.name === manifest.front_man);
  for (const toolRef of frontAgent?.tools || []) {
    if (toolRef.startsWith("http")) {
      const origin = new URL(toolRef).origin;
      check(manifest.allowed_peers.includes(origin), `peer.allowlisted ${origin}`);
    } else {
      check(network.tools.some((t) => t.name === toolRef), `network.internal_agent_exists ${toolRef}`);
    }
  }
}

if (links && manifest) {
  for (const [k, peer] of Object.entries(links.peers || {})) {
    check(manifest.allowed_peers.includes(peer.origin), `links.origin_allowlisted ${k}`);
  }
}

// Required non-JSON files
for (const rel of ["index.html", "app.js", "site-actions.js", "runtime/agentic-runtime.js", "bridge/action-bridge.html", "bridge/bridge-actions.js", "_headers", ".nojekyll"]) {
  check(fs.existsSync(path.join(root, rel)), `file.exists ${rel}`);
}

// Basic secret scan
const secretPattern = /(sk-[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z\-_]{35})/;
for (const rel of ["agent-manifest.json", "global_opportunities_hub.network.json", "links.json", "app.js", "runtime/agentic-runtime.js", "bridge/bridge-actions.js"]) {
  const txt = fs.readFileSync(path.join(root, rel), "utf8");
  check(!secretPattern.test(txt), `security.no_hardcoded_key ${rel}`);
}

// Live CORS header check via serve_site.mjs
const port = 18991;
const server = spawn(process.execPath, [path.join(root, "serve_site.mjs"), String(port)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 400));

function httpGet(p) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}${p}`, (res) => {
      res.resume();
      resolve({ status: res.statusCode, cors: res.headers["access-control-allow-origin"], ct: res.headers["content-type"] });
    }).on("error", reject);
  });
}

try {
  for (const p of ["/agent-manifest.json", "/global_opportunities_hub.network.json", "/links.json", "/.well-known/agent-network.json"]) {
    const res = await httpGet(p);
    check(res.status === 200 && res.cors === "*", `http.cors ${p}`, `status=${res.status}, acao=${res.cors}`);
  }
} finally {
  server.kill();
}

console.log(passes.join("\n"));
if (errors.length > 0) {
  console.error("\n" + errors.join("\n"));
  process.exit(1);
}
console.log(`\nLOCAL SELF-CHECK RESULT: PASS (${passes.length} checks, 0 failures)`);
console.log("Note: Run the official Cognizant Stage 1 checker locally with Node 22+: node conformance/check_site.mjs https://your-deployed-url/");
