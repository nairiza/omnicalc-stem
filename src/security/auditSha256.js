async function sha256Hex(text) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Web Crypto API requiere localhost o HTTPS.");
  }
  const data = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function canonicalPayload(entry) {
  return JSON.stringify({
    module: entry.module,
    expression: entry.expression,
    result: entry.result,
    timestamp: entry.timestamp
  });
}

export async function generateAuditEntry(moduleName, expression, result) {
  const base = {
    module: String(moduleName),
    expression: String(expression),
    result: String(result),
    timestamp: new Date().toISOString()
  };
  const sha256 = await sha256Hex(canonicalPayload(base));
  return { ...base, sha256 };
}

export async function verifyAuditEntry(entry) {
  if (!entry || !entry.sha256) return false;
  const computed = await sha256Hex(canonicalPayload(entry));
  return computed === entry.sha256;
}

export function exportAuditJson(entries) {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "omnicalc-sha256-audit.json";
  a.click();
  URL.revokeObjectURL(url);
}